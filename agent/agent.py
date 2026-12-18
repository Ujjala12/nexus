"""
NEXUS Monitoring Agent — simple script using psutil.
Collects CPU, RAM, Disk, Network, and Uptime every 5 seconds
and sends them to the FastAPI backend via POST /api/metrics.
"""
import os
import platform
import socket
import time
import psutil
import requests

API_URL = os.getenv("NEXUS_API_URL", "http://localhost:8000/api/metrics")
SERVER_NAME = os.getenv("NEXUS_SERVER_NAME", socket.gethostname())
INTERVAL_SEC = int(os.getenv("NEXUS_INTERVAL", "5"))


def get_local_ip() -> str:
    try:
        return socket.gethostbyname(socket.gethostname())
    except Exception:
        return "127.0.0.1"


def collect_metrics() -> dict:
    net = psutil.net_io_counters()
    disk = psutil.disk_usage("/")
    uptime = int(time.time() - psutil.boot_time())

    return {
        "server_name": SERVER_NAME,
        "ip": get_local_ip(),
        "os": f"{platform.system()} {platform.release()}",
        "cpu": psutil.cpu_percent(interval=1),
        "ram": psutil.virtual_memory().percent,
        "disk": disk.percent,
        "network_in": round(net.bytes_recv / (1024 * 1024), 2),
        "network_out": round(net.bytes_sent / (1024 * 1024), 2),
        "uptime_seconds": uptime,
    }


def main():
    print(f"NEXUS Agent started for '{SERVER_NAME}' -> {API_URL}")
    while True:
        payload = collect_metrics()
        try:
            res = requests.post(API_URL, json=payload, timeout=5)
            print(f"[{res.status_code}] CPU={payload['cpu']}% RAM={payload['ram']}% Disk={payload['disk']}%")
        except Exception as exc:
            print(f"Failed to send metrics: {exc}")
        time.sleep(INTERVAL_SEC)


if __name__ == "__main__":
    main()
