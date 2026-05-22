# RKU ERP (Full Themed)

RK University ERP system — React (Vite) frontend and Node.js/Express backend with SQLite.

## Project structure

```
rku-erp-full/rku-erp/
├── backend/    # Express API, SQLite database
└── frontend/   # React + Vite + Tailwind UI
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- npm

## Setup

### Backend

```bash
cd rku-erp-full/rku-erp/backend
cp .env.example .env
# Edit .env — set JWT_SECRET and DB settings if using PostgreSQL
npm install
node setup-sqlite.js
npm run dev
```

API: `http://localhost:5000`

### Frontend

```bash
cd rku-erp-full/rku-erp/frontend
npm install
npm run dev
```

App: `http://localhost:5173`

## Default stack

- **Backend:** Express, SQLite (`database.sqlite`), JWT auth
- **Frontend:** React, Vite, Tailwind CSS, Zustand, Axios

## License

Educational / internship project — RK University ERP.
