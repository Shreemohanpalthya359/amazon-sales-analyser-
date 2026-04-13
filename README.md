<div align="center">

# 🌟 HackNova: Enterprise Sales Analytics

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)
[![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

*A premium, high-density dashboard transforming raw sales data into actionable, visual business intelligence.*

</div>

---

## 🎨 Design & Experience (The Canva Aesthetic)
HackNova is designed with an uncompromising focus on UI/UX aesthetics.
*   **Glassmorphism Engine**: Translucent surfaces, dynamic shadow layering, and deep gradients create a modern "frosted glass" interface.
*   **Bento Grid Layout**: A highly scannable, dense layout style that delivers maximum context at a glance.
*   **Fluid Micro-Animations**: Deliberate, smooth transitions guide user attention naturally—from floating data cards to pulsing anomalies.
*   **Adaptive Dark Theme**: A meticulously calibrated dark slate palette optimized to reduce eye strain while preserving color hierarchy.

---

## 🛠️ Technology Stack

Designed for both performance and rapid iteration using a modern decoupled architecture.

| Layer | Technologies | Description |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, TailwindCSS | Blazing fast client-side rendering with utility-first CSS styling and custom design tokens. |
| **Visualizations** | Chart.js, React-ChartJS-2 | Robust, responsive, and animated data charting (Line, Bar, Doughnut, Heatmaps). |
| **Backend** | Python 3, Flask, Pandas | REST API processing complex statistical aggregations and time-series data seamlessly. |
| **Database** | SQLite3 | A lightweight disk-based database requiring no separate server process. |
| **DevOps** | Docker, Docker Compose, Nginx | Containerized environments ensuring absolute parity between development and production. |

---

## 📂 Project Structure

This repository is strictly organized into decoupled layers to ensure horizontal scalability and team collaboration.

```text
amazon-sales-analyser/
├── frontend/                   # 🖥️ Client-side Application (React + Vite)
│   ├── public/                 # Static assets, icons, map geometries
│   ├── src/                    # Source Code
│   │   ├── components/         # Reusable UI primitives (Cards, Modals, Navbar)
│   │   ├── context/            # React Context Providers (Auth, Filters)
│   │   ├── pages/              # Primary Route Views (Dashboard, Analytics, etc.)
│   │   ├── services/           # Axios API integrators
│   │   └── index.css           # Global CSS variables, fonts, and animation tokens
│   ├── Dockerfile.frontend     # Nginx-based multi-stage production build script
│   └── package.json            # Node.js dependencies
│
├── backend/                    # ⚙️ API & Data Engine (Python + Flask)
│   ├── db/                     # SQLite database volumes
│   ├── routes/                 # Flask route blueprints (Endpoints)
│   ├── services/               # Core business logic (Pandas aggregation, Forecasting, Anomalies)
│   ├── app.py                  # Server entry point
│   ├── Dockerfile.backend      # Environment setup script
│   └── requirements.txt        # Python dependency manifest
│
└── docker-compose.yml          # 🐳 Orchestration blueprint
```

---

## ✨ Core Features

*   **⚡ Real-Time Data Pipeline**: Watch your metrics update as the underlying data evolves.
*   **🧠 AI Insights & Forecasting**: Built on top of Linear Regression models to predict upcoming quarterly sales trends.
*   **🚨 Anomaly Detection**: Automatically calculates standard deviations (σ) to proactively flag unnatural revenue spikes or drops.
*   **🌍 Geospatial Analysis**: Interact with mapped regions to dissect cross-state performance ratios.
*   **📊 Cross-Filtering Engine**: Filter the entire application strictly by category, region, or custom date limits.

---

## 🚀 Execution Guide

### Option A: The Easy Way (Docker)
Ensure [Docker Desktop](https://www.docker.com/products/docker-desktop/) is running, then orchestrate both servers simultaneously:

```bash
# Process the orchestrator blueprint
docker-compose up --build
```
*   **Frontend**: `http://localhost`
*   **Backend API**: `http://localhost:5000`

### Option B: The Developer Way (Local Environment)
If you want to modify code and see Hot Module Reloading (HMR) instantly.

#### 1. Start the Backend API
Requires Python 3.9+ installed.
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # (On Windows use `venv\Scripts\activate`)
pip install -r requirements.txt
python3 app.py
```
*Backend will run locally on `http://127.0.0.1:5050`*

#### 2. Start the Frontend Application
Requires Node.js 18+ installed.
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
*Frontend will run locally on `http://localhost:5173`. Open this URL in your browser.*

---

<div align="center">
  <b>Built with ❤️ for Data Mavericks</b>
</div>
