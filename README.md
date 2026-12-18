# NEXUS — Simple AI Infrastructure Monitor

Bright React SaaS dashboard + **ultra-minimal 2-file Python backend** (`app.py` + `ml.py`).

## Run Frontend
```powershell
cd nexus/frontend
npm install
npm run dev
```
Open `http://localhost:5173` — Login: **`admin@nexus.local`** / **`admin123`**

## Run Backend 
```powershell
cd nexus/backend
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```
- Database & demo data are created 
- API docs: `http://localhost:8000/docs`
- Set `VITE_USE_MOCK=false` in `nexus/frontend/.env` and restart `npm run dev`.

## Run Live Agent
```powershell
cd nexus/agent
pip install -r requirements.txt
python agent.py
```

## Run With Docker
```powershell
cd nexus
docker compose up --build
```

## Backend Structure
```text
nexus/backend/
├── app.py             # Everything in one readable file: DB, auth, routes, seed, WebSocket
├── ml.py              # Isolation Forest + Linear Regression + disk risk
├── requirements.txt
├── .env / .env.example
└── Dockerfile
```
