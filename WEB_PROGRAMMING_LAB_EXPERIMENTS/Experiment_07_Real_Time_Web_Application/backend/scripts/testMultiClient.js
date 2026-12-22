import { io } from 'socket.io-client';

const SERVER_URL = process.env.SOCKET_URL || 'http://localhost:5007';

async function testMultiClientChat() {
  console.log('=== Experiment 07: Multi-Client Socket.IO Verification ===\n');

  const clientA = io(SERVER_URL);
  const clientB = io(SERVER_URL);

  const receivedByA = [];
  const receivedByB = [];

  clientA.on('chat:message', (msg) => receivedByA.push(msg));
  clientB.on('chat:message', (msg) => receivedByB.push(msg));

  await Promise.all([
    new Promise((res) => clientA.on('connect', res)),
    new Promise((res) => clientB.on('connect', res)),
  ]);

  console.log(`Client A connected (id: ${clientA.id})`);
  console.log(`Client B connected (id: ${clientB.id})`);

  clientA.emit('chat:join', 'Donor_Arjun');
  clientB.emit('chat:join', 'Hospital_Apollo');

  await new Promise((r) => setTimeout(r, 250));

  clientB.emit('chat:message', {
    sender: 'Hospital_Apollo',
    text: 'Urgent O+ blood needed at Apollo Ward 3.',
  });
  await new Promise((r) => setTimeout(r, 250));

  clientA.emit('chat:message', {
    sender: 'Donor_Arjun',
    text: 'I am O+ and 3 km away. Coming now!',
  });
  await new Promise((r) => setTimeout(r, 350));

  console.log('\nMessages received in real time by Client A:', receivedByA.length);
  receivedByA.forEach((m) => console.log(`  [A] ${m.sender}: ${m.text}`));

  console.log('\nMessages received in real time by Client B:', receivedByB.length);
  receivedByB.forEach((m) => console.log(`  [B] ${m.sender}: ${m.text}`));

  clientA.disconnect();
  clientB.disconnect();
  process.exit(0);
}

testMultiClientChat().catch((err) => {
  console.error('Socket test failed:', err.message);
  process.exit(1);
});
