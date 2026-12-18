"""
NEXUS Ultra-Simple Backend (ONE main file: app.py).
Includes: SQLAlchemy DB models, auto-seeded demo data, simple JWT login,
REST API, LAN ping sweep, and 1 WebSocket (/ws/live).
"""
import asyncio
import csv
import io
import math
import os
import platform
import random
import subprocess
import time
from datetime import datetime, timedelta, timezone

import bcrypt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from pydantic import BaseModel
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, create_engine
from sqlalchemy.orm import Session, declarative_base, sessionmaker

from ml import detect_anomalies, disk_risk, forecast_1h

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./nexus.db")
SECRET_KEY = os.getenv("SECRET_KEY", "nexus-simple-secret")
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
Base = declarative_base()


# ---- Simple DB Tables ----
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String(80))
    email = Column(String(120), unique=True)
    password_hash = Column(String(255))
    role = Column(String(40), default="Administrator")


class Server(Base):
    __tablename__ = "servers"
    id = Column(Integer, primary_key=True)
    name = Column(String(100), unique=True)
    ip = Column(String(50))
    os = Column(String(80), default="Linux")
    location = Column(String(80), default="Rack A")
    status = Column(String(20), default="online")
    cpu = Column(Float, default=0)
    ram = Column(Float, default=0)
    disk = Column(Float, default=0)
    network_in = Column(Float, default=0)
    network_out = Column(Float, default=0)
    uptime_seconds = Column(Integer, default=0)
    last_seen = Column(DateTime, default=datetime.utcnow)


class Metric(Base):
    __tablename__ = "metrics"
    id = Column(Integer, primary_key=True)
    server_id = Column(Integer, ForeignKey("servers.id"), index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    cpu = Column(Float)
    ram = Column(Float)
    disk = Column(Float)
    is_anomaly = Column(Boolean, default=False)
    anomaly_score = Column(Float, default=0)


class LanDevice(Base):
    __tablename__ = "lan_devices"
    id = Column(Integer, primary_key=True)
    ip = Column(String(50), unique=True)
    hostname = Column(String(120))
    status = Column(String(20), default="offline")
    latency_ms = Column(Float, nullable=True)
    last_seen = Column(DateTime, default=datetime.utcnow)


class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True)
    server_id = Column(Integer, ForeignKey("servers.id"), nullable=True)
    server_name = Column(String(100))
    severity = Column(String(20), default="warning")
    alert_type = Column(String(50), default="Threshold")
    message = Column(String(255))
    details = Column(String(255), default="")
    resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Setting(Base):
    __tablename__ = "settings"
    id = Column(Integer, primary_key=True, default=1)
    cpu_warn = Column(Integer, default=70)
    cpu_crit = Column(Integer, default=85)
    ram_warn = Column(Integer, default=75)
    ram_crit = Column(Integer, default=90)
    disk_warn = Column(Integer, default=75)
    disk_crit = Column(Integer, default=90)
    interval_sec = Column(Integer, default=5)
    theme = Column(String(20), default="light")


# ---- Pydantic Input Shapes ----
class LoginIn(BaseModel):
    email: str
    password: str


class MetricIn(BaseModel):
    server_name: str
    ip: str = "127.0.0.1"
    os: str = "Linux"
    cpu: float
    ram: float
    disk: float
    network_in: float = 0
    network_out: float = 0
    uptime_seconds: int = 0


class SettingsIn(BaseModel):
    cpuWarnThreshold: int = 70
    cpuCritThreshold: int = 85
    ramWarnThreshold: int = 75
    ramCritThreshold: int = 90
    diskWarnThreshold: int = 75
    diskCritThreshold: int = 90
    monitoringIntervalSec: int = 5
    theme: str = "light"


# ---- FastAPI App ----
app = FastAPI(title="NEXUS Simple API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
bearer = HTTPBearer(auto_error=False)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_token(creds: HTTPAuthorizationCredentials = Depends(bearer)):
    if not creds:
        raise HTTPException(status_code=401, detail="Missing token")
    try:
        return jwt.decode(creds.credentials, SECRET_KEY, algorithms=["HS256"])["sub"]
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ---- JSON helpers (matching frontend names) ----
def s_server(s: Server):
    return {
        "id": s.id, "name": s.name, "ip": s.ip, "os": s.os, "location": s.location,
        "status": s.status, "cpu": round(s.cpu, 1), "ram": round(s.ram, 1),
        "disk": round(s.disk, 1), "networkIn": round(s.network_in, 1),
        "networkOut": round(s.network_out, 1), "uptimeSeconds": s.uptime_seconds,
        "diskHealth": disk_risk(s.disk),
        "lastSeen": s.last_seen.isoformat() if s.last_seen else None,
    }


def s_alert(a: Alert):
    return {
        "id": a.id, "serverId": a.server_id, "serverName": a.server_name,
        "severity": a.severity, "type": a.alert_type, "message": a.message,
        "details": a.details, "resolved": bool(a.resolved),
        "createdAt": a.created_at.isoformat(),
    }


def s_lan(d: LanDevice):
    return {
        "id": d.id, "ip": d.ip, "hostname": d.hostname, "status": d.status,
        "latencyMs": d.latency_ms,
        "lastSeen": d.last_seen.isoformat() if d.last_seen else None,
    }


# ---- Auto-seed demo data on startup ----
@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if not db.query(User).filter(User.email == "admin@nexus.local").first():
            hashed = bcrypt.hashpw(b"admin123", bcrypt.gensalt()).decode()
            db.add(User(name="Admin User", email="admin@nexus.local", password_hash=hashed))
        if not db.query(Setting).first():
            db.add(Setting(id=1))
        db.commit()

        if db.query(Server).count() == 0:
            now = datetime.utcnow()
            rows = [
                Server(name="prod-web-01", ip="192.168.1.10", os="Ubuntu 22.04", status="online", cpu=42, ram=61, disk=54, uptime_seconds=842000),
                Server(name="prod-db-01", ip="192.168.1.12", os="Ubuntu 22.04", status="warning", cpu=74, ram=82, disk=86, uptime_seconds=1294000),
                Server(name="ml-worker-01", ip="192.168.1.20", os="Ubuntu 24.04", status="critical", cpu=91, ram=88, disk=72, uptime_seconds=412000),
                Server(name="staging-app-01", ip="192.168.1.40", os="Debian 12", status="offline", cpu=0, ram=0, disk=46, uptime_seconds=0),
            ]
            db.add_all(rows)
            db.commit()

            for srv in rows:
                if srv.status == "offline":
                    continue
                for i in range(30, 0, -1):
                    ts = now - timedelta(hours=i)
                    anom = i in (8, 20)
                    db.add(Metric(
                        server_id=srv.id, timestamp=ts,
                        cpu=min(99, max(5, round(srv.cpu + math.sin(i) * 8 + (18 if anom else 0), 1))),
                        ram=min(98, max(10, round(srv.ram + random.uniform(-4, 4), 1))),
                        disk=min(99, max(5, round(srv.disk - i * 0.1, 1))),
                        is_anomaly=anom, anomaly_score=-0.7 if anom else 0.1,
                    ))

            db.add_all([
                Alert(server_id=rows[2].id, server_name=rows[2].name, severity="critical", alert_type="CPU", message="CPU exceeded 85% (91%)"),
                Alert(server_id=rows[1].id, server_name=rows[1].name, severity="warning", alert_type="Disk", message="Disk usage at 86%"),
                Alert(server_id=rows[3].id, server_name=rows[3].name, severity="critical", alert_type="Offline", message="Server heartbeat lost"),
            ])
            db.add_all([
                LanDevice(ip="127.0.0.1", hostname="localhost", status="online", latency_ms=0.4),
                LanDevice(ip="192.168.1.1", hostname="router.local", status="online", latency_ms=1.2),
                LanDevice(ip="192.168.1.40", hostname="staging-app-01", status="offline", latency_ms=None),
            ])
            db.commit()
    finally:
        db.close()


# ---- Endpoints ----
@app.get("/")
def root():
    return {"status": "ok", "app": "NEXUS Simple API"}


@app.post("/api/auth/login")
def login(body: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not bcrypt.checkpw(body.password.encode(), user.password_hash.encode()):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    exp = datetime.now(timezone.utc) + timedelta(hours=24)
    token = jwt.encode({"sub": user.email, "exp": exp}, SECRET_KEY, algorithm="HS256")
    return {
        "access_token": token, "token_type": "bearer",
        "user": {"id": user.id, "name": user.name, "email": user.email, "role": user.role},
    }


@app.post("/api/metrics")
def ingest_metric(m: MetricIn, db: Session = Depends(get_db)):
    srv = db.query(Server).filter(Server.name == m.server_name).first()
    if not srv:
        srv = Server(name=m.server_name, ip=m.ip, os=m.os)
        db.add(srv)
        db.commit()
        db.refresh(srv)

    st = db.query(Setting).first() or Setting()
    srv.ip, srv.os, srv.cpu, srv.ram, srv.disk = m.ip, m.os, m.cpu, m.ram, m.disk
    srv.network_in, srv.network_out, srv.uptime_seconds = m.network_in, m.network_out, m.uptime_seconds
    srv.last_seen = datetime.utcnow()
    srv.status = "critical" if m.cpu >= st.cpu_crit else "warning" if m.cpu >= st.cpu_warn else "online"

    db.add(Metric(server_id=srv.id, cpu=m.cpu, ram=m.ram, disk=m.disk))
    if srv.status in ("warning", "critical"):
        db.add(Alert(server_id=srv.id, server_name=srv.name, severity=srv.status, alert_type="Threshold", message=f"CPU at {m.cpu:.0f}%"))
    db.commit()
    return {"ok": True}


@app.get("/api/servers")
def get_servers(db: Session = Depends(get_db), _=Depends(check_token)):
    return [s_server(s) for s in db.query(Server).order_by(Server.id).all()]


@app.get("/api/servers/{server_id}")
def get_server(server_id: int, db: Session = Depends(get_db), _=Depends(check_token)):
    srv = db.query(Server).filter(Server.id == server_id).first()
    if not srv:
        raise HTTPException(status_code=404, detail="Not found")
    return s_server(srv)


@app.get("/api/servers/{server_id}/metrics")
def get_metrics(server_id: int, range: str = "1h", db: Session = Depends(get_db), _=Depends(check_token)):
    rows = db.query(Metric).filter(Metric.server_id == server_id).order_by(Metric.timestamp.asc()).all()
    rows = rows[-15:] if range == "1h" else rows[-30:]
    return [
        {"timestamp": r.timestamp.isoformat(), "cpu": r.cpu, "ram": r.ram, "disk": r.disk,
         "isAnomaly": r.is_anomaly, "anomalyScore": r.anomaly_score}
        for r in rows
    ]


@app.get("/api/analytics/{server_id}")
def get_analytics(server_id: int, db: Session = Depends(get_db), _=Depends(check_token)):
    srv = db.query(Server).filter(Server.id == server_id).first()
    if not srv:
        raise HTTPException(status_code=404, detail="Not found")
    rows = db.query(Metric).filter(Metric.server_id == server_id).order_by(Metric.timestamp.asc()).all()
    flags = detect_anomalies(rows)
    history = [
        {"timestamp": r.timestamp.isoformat(), "cpu": r.cpu, "ram": r.ram, "disk": r.disk,
         "isAnomaly": is_a, "anomalyScore": sc}
        for r, (is_a, sc) in zip(rows, flags)
    ]
    return {
        "server": s_server(srv),
        "history": history,
        "forecast": forecast_1h(rows),
        "anomalies": [h for h in history if h["isAnomaly"]],
        "diskHealth": disk_risk(srv.disk),
        "insights": [{
            "id": f"i-{srv.id}",
            "severity": "critical" if srv.disk >= 85 or srv.cpu >= 85 else "healthy",
            "serverName": srv.name,
            "title": f"{srv.name}: Disk {srv.disk:.0f}% · CPU {srv.cpu:.0f}%",
            "text": "Risk level is " + disk_risk(srv.disk) + ".",
        }],
    }


@app.get("/api/lan/devices")
def get_lan(db: Session = Depends(get_db), _=Depends(check_token)):
    return [s_lan(d) for d in db.query(LanDevice).order_by(LanDevice.ip).all()]


@app.post("/api/lan/scan")
def scan_lan(db: Session = Depends(get_db), _=Depends(check_token)):
    is_win = platform.system().lower() == "windows"
    for d in db.query(LanDevice).all():
        cmd = ["ping", "-n", "1", "-w", "400", d.ip] if is_win else ["ping", "-c", "1", "-W", "1", d.ip]
        t0 = time.perf_counter()
        try:
            ok = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=2).returncode == 0
        except Exception:
            ok = False
        d.status = "online" if ok else "offline"
        d.latency_ms = round((time.perf_counter() - t0) * 1000, 1) if ok else None
        if ok:
            d.last_seen = datetime.utcnow()
    db.commit()
    return [s_lan(d) for d in db.query(LanDevice).order_by(LanDevice.ip).all()]


@app.get("/api/alerts")
def get_alerts(db: Session = Depends(get_db), _=Depends(check_token)):
    return [s_alert(a) for a in db.query(Alert).order_by(Alert.created_at.desc()).all()]


@app.patch("/api/alerts/{alert_id}/resolve")
def resolve_alert(alert_id: int, db: Session = Depends(get_db), _=Depends(check_token)):
    a = db.query(Alert).filter(Alert.id == alert_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Not found")
    a.resolved = True
    db.commit()
    return s_alert(a)


@app.get("/api/reports/export", response_class=PlainTextResponse)
def export_csv(db: Session = Depends(get_db), _=Depends(check_token)):
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Server", "IP", "CPU (%)", "RAM (%)", "Disk (%)", "Status"])
    for s in db.query(Server).all():
        w.writerow([s.name, s.ip, round(s.cpu, 1), round(s.ram, 1), round(s.disk, 1), s.status])
    return buf.getvalue()


@app.get("/api/settings")
def read_settings(db: Session = Depends(get_db), _=Depends(check_token)):
    st = db.query(Setting).first() or Setting(id=1)
    return {
        "cpuWarnThreshold": st.cpu_warn, "cpuCritThreshold": st.cpu_crit,
        "ramWarnThreshold": st.ram_warn, "ramCritThreshold": st.ram_crit,
        "diskWarnThreshold": st.disk_warn, "diskCritThreshold": st.disk_crit,
        "monitoringIntervalSec": st.interval_sec, "theme": st.theme,
    }


@app.put("/api/settings")
def save_settings(body: SettingsIn, db: Session = Depends(get_db), _=Depends(check_token)):
    st = db.query(Setting).first()
    st.cpu_warn, st.cpu_crit = body.cpuWarnThreshold, body.cpuCritThreshold
    st.ram_warn, st.ram_crit = body.ramWarnThreshold, body.ramCritThreshold
    st.disk_warn, st.disk_crit = body.diskWarnThreshold, body.diskCritThreshold
    st.interval_sec, st.theme = body.monitoringIntervalSec, body.theme
    db.commit()
    return body.model_dump()


@app.websocket("/ws/live")
async def ws_live(ws: WebSocket):
    await ws.accept()
    try:
        while True:
            db = SessionLocal()
            try:
                data = {
                    "servers": [s_server(s) for s in db.query(Server).order_by(Server.id).all()],
                    "alerts": [s_alert(a) for a in db.query(Alert).order_by(Alert.created_at.desc()).limit(20).all()],
                }
            finally:
                db.close()
            await ws.send_json(data)
            await asyncio.sleep(5)
    except WebSocketDisconnect:
        return
