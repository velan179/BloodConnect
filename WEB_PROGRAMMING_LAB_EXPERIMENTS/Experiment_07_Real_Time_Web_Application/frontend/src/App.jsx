import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5007';

export default function App() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [clientCount, setClientCount] = useState(0);
  const [username, setUsername] = useState('');
  const [joined, setJoined] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);

    newSocket.on('connect', () => setConnected(true));
    newSocket.on('disconnect', () => setConnected(false));
    newSocket.on('users:count', (count) => setClientCount(count));
    newSocket.on('chat:history', (history) => setMessages(history));
    newSocket.on('chat:message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    setSocket(newSocket);
    return () => {
      newSocket.disconnect();
    };
  }, []);

  const handleJoin = (e) => {
    e.preventDefault();
    if (!username.trim() || !socket) return;
    socket.emit('chat:join', username.trim());
    setJoined(true);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim() || !socket) return;
    socket.emit('chat:message', {
      sender: username.trim(),
      text: messageText.trim(),
    });
    setMessageText('');
  };

  return (
    <div className="chat-container">
      <div className="card">
        <div className="top-bar">
          <div>
            <span className="badge">Experiment 07 • Socket.IO Real-Time Chat</span>
            <h2>BloodConnect Live Coordination Chat</h2>
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600 }}>
            <span
              className="status-dot"
              style={{ backgroundColor: connected ? '#16a34a' : '#dc2626' }}
            />
            {connected ? 'Connected' : 'Disconnected'} • Active Clients: {clientCount}
          </div>
        </div>

        {!joined ? (
          <form onSubmit={handleJoin} className="row">
            <input
              className="input"
              type="text"
              placeholder="Enter your name (e.g., Donor Arjun or Apollo Desk)..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <button className="btn" type="submit">
              Join Chat Room
            </button>
          </form>
        ) : (
          <>
            <div className="messages-box">
              {messages.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '13px' }}>
                  No messages yet. Start typing below!
                </p>
              ) : (
                messages.map((msg) => {
                  if (msg.type === 'system') {
                    return (
                      <div key={msg.id} className="msg-system">
                        {msg.text}
                      </div>
                    );
                  }
                  const isSelf = msg.sender === username.trim();
                  return (
                    <div
                      key={msg.id}
                      className={`msg ${isSelf ? 'msg-self' : 'msg-other'}`}
                    >
                      <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: '2px' }}>
                        <strong>{msg.sender}</strong> •{' '}
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </div>
                      <div>{msg.text}</div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendMessage} className="row">
              <input
                className="input"
                type="text"
                placeholder="Type a real-time message (updates without page refresh)..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
              />
              <button className="btn" type="submit">
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
