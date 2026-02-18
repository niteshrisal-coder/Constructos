# ConstructOS — Engineering Suite

A construction project management app for managing Norms, Rates, Rate Analysis, and Projects (BOQ & Estimates).

---

## Requirements

- **Node.js** v18 or higher → https://nodejs.org
- **npm** (comes with Node.js)

---

## Setup & Run

1. **Extract** this zip folder somewhere on your PC

2. **Open a terminal** (Command Prompt or PowerShell on Windows, Terminal on Mac/Linux)

3. **Navigate** into the project folder:
   ```
   cd constructos
   ```

4. **Install dependencies** (only needed once):
   ```
   npm install
   ```

5. **Start the app**:
   ```
   npm run dev
   ```

6. **Open your browser** and go to:
   ```
   http://localhost:5173
   ```

---

## Build for Production (optional)

To create a production-ready build:
```
npm run build
npm run preview
```

---

## Features

- **Dashboard** — Overview stats and recent rate analysis
- **Norms** — DOR / DUDBC norms table; anyone can submit, admin must approve
- **Rate** — Set rates for all resources from norms
- **Rate Analysis** — Auto-calculated total rates (quantity × rate), expandable per norm
- **My Projects** — Private projects with Estimate and BOQ views
- **BOQ** — Work items pulled from Norms section, rates auto-filled
- **Admin Panel** — Approve or reject pending norm submissions

## Data Storage

All data is saved in your browser's **localStorage** — it persists between sessions on the same browser/PC.

---

## Role Switching

Click the **user badge** in the bottom-left of the sidebar to toggle between Admin and User roles.
