# Experiment 03: Building the Frontend with React

## 1. Experiment Number and Title
**Experiment 03:** Building the Frontend with React

## 2. Aim
To build an interactive React frontend application demonstrating functional components, props, component state (`useState`), side effects (`useEffect`), and memoized filtering (`useMemo`).

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- React (`^18.3.1`), React DOM (`^18.3.1`)
- Vite (`^6.2.0`), `@vitejs/plugin-react` (`^4.3.4`)

## 4. Algorithm
1. Initialize a standalone React + Vite project without any backend dependency.
2. Create reusable child functional components:
   - `StatsSummary` (`src/components/StatsSummary.jsx`) receiving `totalDonors`, `availableDonors`, and `filteredCount` via props.
   - `DonorCard` (`src/components/DonorCard.jsx`) receiving `donor` and `onToggleAvailability` callback via props.
3. Manage donor list, search term, blood group filter, and new-donor form inputs in `App.jsx` using `useState`.
4. Use `useEffect` to dynamically update `document.title` whenever the available donor count changes.
5. Use `useMemo` to filter donors efficiently by blood group and search text.
6. Allow users to add a new donor and toggle availability status interactively.

## 5. Program
- Main component: [src/App.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_03_React_Frontend/src/App.jsx)
- Stats component: [src/components/StatsSummary.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_03_React_Frontend/src/components/StatsSummary.jsx)
- Donor card component: [src/components/DonorCard.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_03_React_Frontend/src/components/DonorCard.jsx)

### Independent Execution Steps
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_03_React_Frontend
npm install
npm run dev
```
Open `http://localhost:5183` in the browser.

## 6. Sample Input
- Add a new donor via the interactive form:
  - Donor Name: `Surya Prakash`
  - City: `Salem`
  - Blood Group: `O+`
- Click **Add Donor** or **Toggle Status** on any card, or filter by Blood Group.

## 7. Sample Output
- Initial render shows 4 donors (3 available).
- After adding `Surya Prakash` (`Salem`, `O+`), Total Registered Donors updates from `4` to `5` and Currently Available updates to `4`, with the new `DonorCard` rendered immediately.
- Production build (`vite build`) succeeds cleanly.
- Initial screenshot: [output/browser_initial.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_03_React_Frontend/output/browser_initial.png)
- Interactive update screenshot: [output/browser_after_add.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_03_React_Frontend/output/browser_after_add.png)
- Build & output log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_03_React_Frontend/output/terminal_output.txt)

## 8. Result
An interactive React frontend using functional components, props, state, and hooks (`useState`, `useEffect`, `useMemo`) was developed and tested successfully.
