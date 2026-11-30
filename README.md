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
├── api/
│   ├── _workoutStore.ts           # Shared storage, seeding & input validation
│   └── workouts/
│       ├── index.ts               # Vercel Serverless Function (GET, POST /api/workouts)
│       └── [id].ts                # Vercel Serverless Function (PUT, DELETE /api/workouts/:id)
├── data/
│   └── workouts.json              # Local JSON file storing all workout records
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
├── server.ts                      # Local Express.js backend API & Vite middleware
├── tsconfig.json                  # TypeScript configuration
├── vercel.json                    # Vercel build, outputDirectory & SPA routing config
└── vite.config.ts                 # Vite bundler configuration
```

---

## Backend REST API Endpoints

Locally served by `server.ts` and on Vercel served by serverless functions in `api/workouts/`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/workouts` | Fetch all saved workouts (sorted newest first) |
| `POST` | `/api/workouts` | Validate and save a new workout |
| `PUT` | `/api/workouts/:id` | Validate and update an existing workout by ID |
| `DELETE` | `/api/workouts/:id` | Delete a workout by ID |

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

## Deploying to Vercel

This project includes `vercel.json` and Vercel Node.js serverless handlers in `api/workouts/`:
- `npm run build` outputs the static frontend to `dist/`.
- Requests to `/api/workouts` and `/api/workouts/:id` are routed directly to `api/workouts/index.ts` and `api/workouts/[id].ts`.
- Non-API routes rewrite to `/index.html` for client-side SPA navigation.

---

## How Data Persistence & Validation Work

- Locally, workouts are saved atomically in `data/workouts.json`. On Vercel serverless functions, `api/_workoutStore.ts` seeds from `data/workouts.json` into the writable `/tmp/fitpulse-data/workouts.json` directory.
- Every `POST` and `PUT` request validates:
  - **Workout Name**: 2–80 characters
  - **Exercise Name**: 2–80 characters
  - **Duration**: Whole number between `1` and `600` minutes
  - **Calories**: Whole number between `1` and `10,000` kcal
  - **Date**: Valid calendar date in `YYYY-MM-DD` format
