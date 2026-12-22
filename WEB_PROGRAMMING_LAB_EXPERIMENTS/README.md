# Web Programming Lab Experiments (MERN Stack)

This folder contains **10 independent, executable MERN Stack laboratory experiments** aligned with the **BloodConnect** project domain and documented in Anna University practical record format.

Each experiment can be installed, started, and verified completely on its own without modifying the main `BloodConnect` application.

---

## Experiments Directory

| Exp | Title | Architecture | Ports | Guide & Record |
| :--- | :--- | :--- | :--- | :--- |
| **01** | Introduction to MERN Stack | Express + MongoDB + React | `5001` / `5181` | [Experiment 01 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/README.md) |
| **02** | Building REST APIs with Express.js & MongoDB | Express + MongoDB CRUD API | `5002` | [Experiment 02 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/README.md) |
| **03** | Building the Frontend with React | React + Vite (Frontend Only) | `5183` | [Experiment 03 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_03_React_Frontend/README.md) |
| **04** | User Authentication with JWT | Express + MongoDB + JWT + bcryptjs | `5004` | [Experiment 04 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication/README.md) |
| **05** | Form Validation & Error Handling in React | React + Vite (Frontend Only) | `5185` | [Experiment 05 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_05_Form_Validation_Error_Handling/README.md) |
| **06** | Connecting Frontend with Backend | React (Axios) + Express + MongoDB | `5006` / `5186` | [Experiment 06 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_06_Frontend_Backend_Integration/README.md) |
| **07** | Real-Time Web Application using WebSockets | React + Socket.IO + Express | `5007` / `5187` | [Experiment 07 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/README.md) |
| **08** | Integrating MongoDB with React for Data Display | React (Axios) + Express + MongoDB | `5008` / `5188` | [Experiment 08 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/README.md) |
| **09** | Advanced Data Operations with MongoDB | React + Express + MongoDB Aggregation | `5009` / `5189` | [Experiment 09 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/README.md) |
| **10** | Deployment of MERN Application on Cloud | Production Express + Vite Build | `5010` | [Experiment 10 README](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/README.md) |

---

## Database Configuration Note

All MongoDB-backed experiments include a `.env.example` file and default to **In-Memory MongoDB** (`USE_IN_MEMORY_DB=true` via `mongodb-memory-server`, automatically reusing a local `mongod.exe` binary if available) so they run out of the box during lab demonstrations. To use a local MongoDB instance or **MongoDB Atlas**, create a `.env` file from `.env.example` and set:

```env
USE_IN_MEMORY_DB=false
MONGODB_URI=mongodb://127.0.0.1:27017/<db_name>
```
