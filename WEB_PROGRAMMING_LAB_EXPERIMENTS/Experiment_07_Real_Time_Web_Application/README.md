# Experiment 07: Real-Time Web Application using WebSockets

## 1. Experiment Number and Title
**Experiment 07:** Real-Time Web Application using WebSockets

## 2. Aim
To build a real-time multi-client chat application using Socket.IO (`socket.io` and `socket.io-client`), Express.js, and React where messages and active client counts update instantaneously without refreshing the page.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- Backend: Express.js (`^4.21.2`), Socket.IO (`^4.8.1`), CORS (`^2.8.5`)
- Frontend: React (`^18.3.1`), `socket.io-client` (`^4.8.1`), Vite (`^6.2.0`)

## 4. Algorithm
1. Create an HTTP server wrapping the Express app and attach a Socket.IO server (`new Server(server)`).
2. Listen for `connection` events and broadcast the live client count (`users:count`).
3. Handle `chat:join` to register the user's display name and emit a system notification to all clients.
4. Handle `chat:message` to attach a timestamp and broadcast the message to every connected client via `io.emit('chat:message', msg)`.
5. In React (`frontend/src/App.jsx`), connect via `io(SOCKET_URL)` inside `useEffect`, subscribe to `chat:message` and `users:count`, and append incoming messages to state without refreshing.
6. Verify multi-client communication using both the React browser UI and `backend/scripts/testMultiClient.js`.

## 5. Program
- Socket.IO server: [backend/server.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/backend/server.js)
- Multi-client test script: [backend/scripts/testMultiClient.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/backend/scripts/testMultiClient.js)
- React chat client: [frontend/src/App.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/frontend/src/App.jsx)

### Independent Execution Steps
Terminal 1 (Socket.IO Backend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/backend
npm install
npm run dev
```
Terminal 2 (React Frontend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/frontend
npm install
npm run dev
```
Optional Terminal 3 (Automated 2-Client Verification):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/backend
npm run test:socket
```
Open `http://localhost:5187` in two browser tabs to chat in real time.

## 6. Sample Input
- Client 1 (`Hospital_Coordinator`) sends: `"Need 1 unit A+ blood at Apollo ICU."`
- Client 2 (`Donor_Priya`) replies from browser: `"I am A+ and arriving in 15 mins!"`

## 7. Sample Output
- Both connected clients receive join notifications and chat messages instantaneously without page reload, while `Active Clients: 2` updates live.
- Automated 2-client test (`npm run test:socket`) confirms both Client A and Client B receive 4 real-time messages each.
- Live chat screenshot: [output/realtime_chat.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/output/realtime_chat.png)
- Terminal log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_07_Real_Time_Web_Application/output/terminal_output.txt)

## 8. Result
Real-time bidirectional communication between multiple connected clients using Socket.IO, Express, and React was implemented and verified successfully without page refresh.
