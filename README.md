# Physics Playground AI

Monorepo scaffold: frontend (Vite + React + TypeScript) and backend (Node + Express).

Quick start:

1. Backend

```bash
cd backend
npm install
npm start
```

2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server runs at `http://localhost:5173` and the backend at `http://localhost:4000` by default.

Next steps:
- Replace the `Simulation` placeholder with a React Three Fiber scene.
- Add AI integration endpoints (Mistral / Coqui) behind `/api/ai`.
- Implement the Dynamic Quiz generator calling `/api/quiz`.
