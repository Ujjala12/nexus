"""
NEXUS ML Helpers (tiny & beginner-friendly):
- detect_anomalies(): Isolation Forest finds unusual CPU/RAM spikes
- forecast_1h(): Linear Regression predicts next 6 points (+10 min each)
- disk_risk(): simple Low / Medium / High rule
"""
from datetime import timedelta
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import LinearRegression


def disk_risk(disk_pct: float) -> str:
    if disk_pct >= 85:
        return "High"
    if disk_pct >= 70:
        return "Medium"
    return "Low"


def detect_anomalies(rows):
    if len(rows) < 10:
        return [(False, 0.0) for _ in rows]
    X = np.array([[r.cpu, r.ram] for r in rows])
    model = IsolationForest(contamination=0.08, random_state=42)
    preds = model.fit_predict(X)
    scores = model.decision_function(X)
    return [(bool(p == -1), round(float(s), 2)) for p, s in zip(preds, scores)]


def forecast_1h(rows, steps: int = 6):
    if not rows:
        return []
    recent = rows[-25:]
    X = np.arange(len(recent)).reshape(-1, 1)
    future_X = np.arange(len(recent), len(recent) + steps).reshape(-1, 1)

    def predict(vals):
        if len(vals) < 2:
            return [round(float(vals[-1]), 1)] * steps
        reg = LinearRegression().fit(X, vals)
        return [round(float(max(0, min(100, v))), 1) for v in reg.predict(future_X)]

    cpu_f = predict([r.cpu for r in recent])
    ram_f = predict([r.ram for r in recent])
    disk_f = predict([r.disk for r in recent])
    last_ts = recent[-1].timestamp
    return [
        {
            "timestamp": (last_ts + timedelta(minutes=10 * (i + 1))).isoformat(),
            "cpuForecast": cpu_f[i],
            "ramForecast": ram_f[i],
            "diskForecast": disk_f[i],
            "isForecast": True,
        }
        for i in range(steps)
    ]
