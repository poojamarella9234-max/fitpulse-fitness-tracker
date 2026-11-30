# FitPulse — Fitness & Workout Tracker

A clean, full-stack **Fitness & Workout Tracker** web application built with **React, TypeScript, Tailwind CSS, Node.js, and Express.js**, using a local JSON file (`data/workouts.json`) for persistent storage.

---

## Features

1. **Dashboard**
   - Displays **Total Workouts**, **Total Workout Duration**, **Estimated Calories Burned**, and **Weekly Fitness Goal** progress.
   - Includes a live **Weekly Progress Bar Chart** and a **Recent Workouts** feed with quick edit and delete controls.
2. **Add & Edit Workout**
   - Form to enter **Workout Name**, **Exercise Name**, **Duration (minutes)**, **Estimated Calories Burned**, and **Workout Date**.
   - Includes quick-fill workout templates and both client-side and server-side input validation.
3. **View Workouts**
   - Displays all saved workouts in a responsive table (desktop) and card list (mobile).
   - Supports live **search** by workout or exercise name, **sorting** (date, calories, duration), **editing**, and **two-step delete confirmation**.
4. **Weekly Progress**
   - Displays weekly workout count, total duration, estimated calories burned, average session length, and active days.
   - Switch between **This Week** and **Last Week**, adjust your **Weekly Duration Goal**, toggle the chart between **Duration (min)** and **Calories (kcal)**, and review the day-by-day summary table.

---

## Project Folder Structure

```text
fitpulse-workout-tracker/
├── data/
│   └── workouts.json              # Auto-created JSON file storing all workout records
├── src/
│   ├── components/
│   │   ├── DashboardView.tsx      # Dashboard KPIs, chart overview, and recent workouts
│   │   ├── Navbar.tsx             # Responsive navigation bar (Green, Black, White theme)
│   │   ├── WeeklyBarChart.tsx     # Interactive Mon–Sun bar chart (Duration / Calories)
│   │   ├── WeeklyProgressView.tsx # Weekly statistics, goal selector, and daily table
│   │   ├── WorkoutForm.tsx        # Add & Edit workout form with input validation
│   │   └── WorkoutListView.tsx    # Searchable & sortable workouts table with edit/delete
│   ├── services/
│   │   └── workoutApi.ts          # Frontend fetch helpers for /api/workouts endpoints
│   ├── types/
│   │   └── workout.ts             # TypeScript interfaces for Workout & UI navigation
│   ├── utils/
│   │   └── dateStats.ts           # Date formatting and weekly aggregation functions
│   ├── App.tsx                    # Root component managing state and tab navigation
│   ├── index.css                  # Tailwind CSS v4 setup & typography variables
│   └── main.tsx                   # React application entry point
├── index.html                     # HTML entry page & Google Fonts
├── metadata.json                  # App metadata
├── package.json                   # Dependencies and npm scripts
├── README.md                      # Project documentation
├── server.ts                      # Express.js backend API & JSON file persistence
├── tsconfig.json                  # TypeScript configuration
└── vite.config.ts                 # Vite bundler configuration
```

---

## Backend REST API Endpoints

All endpoints are served from `server.ts`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/workouts` | Fetch all saved workouts (sorted newest first) |
| `POST` | `/api/workouts` | Validate and save a new workout to `data/workouts.json` |
| `PUT` | `/api/workouts/:id` | Validate and update an existing workout by ID |
| `DELETE` | `/api/workouts/:id` | Delete a workout by ID from `data/workouts.json` |

---

## How to Run the Project Locally

### Prerequisites
- **Node.js** (v20 or higher recommended)
- **npm** (comes bundled with Node.js)

### Step-by-Step Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server (Express backend + Vite frontend):**
   ```bash
   npm run dev
   ```
   Open your browser and visit:
   ```text
   http://localhost:3000
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

4. **Run the production server:**
   ```bash
   NODE_ENV=production npm start
   ```

---

## How Data Persistence & Validation Work

- On first startup, `server.ts` checks if `data/workouts.json` exists. If not, it creates the `data/` directory and seeds 6 sample workouts for the current week so the dashboard and chart work immediately.
- Every `POST` and `PUT` request validates:
  - **Workout Name**: 2–80 characters
  - **Exercise Name**: 2–80 characters
  - **Duration**: Whole number between `1` and `600` minutes
  - **Calories**: Whole number between `1` and `10,000` kcal
  - **Date**: Valid calendar date in `YYYY-MM-DD` format
- Updates are written atomically to `data/workouts.json` so data is preserved across server restarts.
