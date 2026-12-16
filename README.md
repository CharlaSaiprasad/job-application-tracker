# Job Application & Interview Tracker

 Live Demo: https://charlasaiprasad.github.io/job-application-tracker/

A full-stack CRUD web application built with **React JS**, **Node.js (Express)**, and **SQLite (SQL)** to track job applications, interview stages, and application statistics.

## Tech Stack
- **Frontend:** React JS, HTML5, CSS3, Fetch API
- **Backend:** Node.js, Express.js, CORS
- **Database:** SQLite3 (Relational SQL database, zero external setup required)

## Project Structure
```
job-application-tracker/
├── backend/
│   ├── package.json
│   ├── schema.sql        # SQL table schema & sample seed data
│   └── server.js         # Express REST API + SQLite queries
├── frontend/
│   ├── package.json
│   ├── public/index.html
│   └── src/
│       ├── App.js        # React UI & state management
│       ├── App.css
│       └── index.js
└── README.md
```

## How to Run Locally

### 1. Start the Backend Server
```bash
cd backend
npm install
npm start
```
The backend API will run on `http://localhost:5000` and automatically create `database.db` with sample records.

### 2. Start the Frontend App
Open a new terminal:
```bash
cd frontend
npm install
npm start
```
The React app will open in your browser at `http://localhost:3000`.

## API Endpoints
- `GET /api/applications` — Fetch all applications (supports `?status=` and `?search=` filters)
- `GET /api/stats` — Fetch aggregated counts by status using SQL `SUM(CASE WHEN ...)`
- `POST /api/applications` — Add a new job application
- `PUT /api/applications/:id` — Update an existing application
- `DELETE /api/applications/:id` — Delete an application

### Dashboard Overview
<img src="screenshots/dashboard-overview.png" alt="Dashboard Overview" width="100%" />

### Status Filter View
<img src="screenshots/status-filter-view.png" alt="Status Filter View" width="100%" />
