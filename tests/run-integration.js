import { spawn } from 'child_process';
import path from 'path';
import axios from 'axios';

const AUTH_URL = 'http://localhost:5001/auth';
const USER_URL = 'http://localhost:5002/users';
const BOOK_URL = 'http://localhost:5003/books';
const BORROW_URL = 'http://localhost:5004/borrows';
const NOTIFICATION_URL = 'http://localhost:5005/notifications';
const INTERNAL_KEY = 'secret_internal_microservice_key_123';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const servicesList = [
  { name: 'user-service', dir: 'user-service', port: 5002 },
  { name: 'auth-service', dir: 'auth-service', port: 5001 },
  { name: 'book-service', dir: 'book-service', port: 5003 },
  { name: 'borrow-service', dir: 'borrow-service', port: 5004 },
  { name: 'notification-service', dir: 'notification-service', port: 5005 }
];

const spawnedProcesses = [];

const cleanup = () => {
  console.log('\n🛑 Stopping all microservices...');
  for (const p of spawnedProcesses) {
    try {
      p.kill();
    } catch (e) {
      // Process might already be dead
    }
  }
};

// Handle termination signals
process.on('SIGINT', () => {
  cleanup();
  process.exit(1);
});

process.on('SIGTERM', () => {
  cleanup();
  process.exit(1);
});

async function runTests() {
  console.log('🤖 Launching microservices locally...');
  for (const s of servicesList) {
    const p = spawn('node', ['server.js'], {
      cwd: path.resolve(s.dir),
      stdio: 'inherit', // Let logs display to check operations
      env: { ...process.env, PORT: s.port, NODE_ENV: 'development' }
    });
    spawnedProcesses.push(p);
    console.log(`➡️ Started ${s.name} on port ${s.port} (PID: ${p.pid})`);
  }

  // Poll health checks (up to 15 seconds)
  console.log('\n🔍 Waiting for services to become healthy...');
  const healthChecks = [
    { name: 'User Service', url: 'http://localhost:5002/health' },
    { name: 'Auth Service', url: 'http://localhost:5001/health' },
    { name: 'Book Service', url: 'http://localhost:5003/health' },
    { name: 'Borrow Service', url: 'http://localhost:5004/health' },
    { name: 'Notification Service', url: 'http://localhost:5005/health' }
  ];

  let allHealthy = false;
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    try {
      const results = await Promise.all(
        healthChecks.map(h => axios.get(h.url).then(res => res.data.success).catch(() => false))
      );
      if (results.every(val => val === true)) {
        allHealthy = true;
        break;
      }
    } catch (err) {
      // Try again
    }
  }

  if (!allHealthy) {
    console.error('❌ Timeout: One or more microservices failed to start or report healthy.');
    cleanup();
    process.exit(1);
  }

  console.log('✅ All microservices are healthy! Proceeding to tests...');

  const suffix = Math.floor(Math.random() * 10000);
  const librarianEmail = `librarian_${suffix}@test.com`;
  const memberEmail = `member_${suffix}@test.com`;
  const testPassword = 'Password123!';

  try {
    console.log('\n👤 Seeding test users...');
    
    // 2. Seed a Librarian user (via user-service internal route)
    let librarianId;
    const resLibrarian = await axios.post(`${USER_URL}/internal`, {
      name: 'Librarian Test User',
      email: librarianEmail,
      password: testPassword,
      role: 'librarian',
      phone: '123-456-7890'
    }, {
      headers: { 'x-internal-key': INTERNAL_KEY }
    });
    librarianId = resLibrarian.data.data._id;
    console.log(`✅ Seeded Librarian: ${librarianEmail} (ID: ${librarianId})`);

    // 3. Seed a Member user (via auth register route)
    let memberId;
    const resMember = await axios.post(`${AUTH_URL}/register`, {
      name: 'Member Test User',
      email: memberEmail,
      password: testPassword,
      phone: '098-765-4321',
      address: '123 Library St'
    });
    memberId = resMember.data.data._id;
    console.log(`✅ Registered Member: ${memberEmail} (ID: ${memberId})`);

    // 4. Log in users to get tokens
    console.log('\n🔑 Authenticating users...');
    let librarianToken, memberToken;
    
    const libLogin = await axios.post(`${AUTH_URL}/login`, {
      email: librarianEmail,
      password: testPassword
    });
    librarianToken = libLogin.data.data.accessToken;
    console.log('✅ Librarian logged in successfully.');

    const memLogin = await axios.post(`${AUTH_URL}/login`, {
      email: memberEmail,
      password: testPassword
    });
    memberToken = memLogin.data.data.accessToken;
    console.log('✅ Member logged in successfully.');

    // 5. Create a Book (using Librarian token)
    console.log('\n📚 Creating a new book...');
    const isbn = `ISBN-${suffix}`;
    let bookId;
    const resBook = await axios.post(BOOK_URL, {
      title: 'The Great Microservices Handbook',
      author: 'Architect John',
      ISBN: isbn,
      category: 'Software Architecture',
      description: 'A complete guide to backend engineering.',
      quantity: 5
    }, {
      headers: { Authorization: `Bearer ${librarianToken}` }
    });
    bookId = resBook.data.data._id;
    console.log(`✅ Created Book: "${resBook.data.data.title}" (ID: ${bookId}, ISBN: ${isbn})`);

    // 6. Read Book and Verify Initial Stock
    console.log('\n📖 Verifying book stock...');
    const resBookVerify = await axios.get(`${BOOK_URL}/${bookId}`);
    const book = resBookVerify.data.data;
    console.log(`🔍 Current inventory -> Total: ${book.quantity}, Available: ${book.availableCopies}`);
    if (book.availableCopies !== 5) {
      throw new Error(`Expected available copies to be 5, got ${book.availableCopies}`);
    }

    // 7. Borrow the Book (using Member token)
    console.log('\n📥 Borrowing the book...');
    let borrowId;
    const resBorrow = await axios.post(BORROW_URL, {
      bookId: bookId
    }, {
      headers: { Authorization: `Bearer ${memberToken}` }
    });
    borrowId = resBorrow.data.data._id;
    console.log(`✅ Borrow record created (ID: ${borrowId}, Status: ${resBorrow.data.data.status})`);

    // 8. Verify Stock Decremented
    console.log('\n📉 Verifying book stock after borrowing...');
    const resBookVerify2 = await axios.get(`${BOOK_URL}/${bookId}`);
    const bookAfterBorrow = resBookVerify2.data.data;
    console.log(`🔍 Current inventory -> Total: ${bookAfterBorrow.quantity}, Available: ${bookAfterBorrow.availableCopies}`);
    if (bookAfterBorrow.availableCopies !== 4) {
      throw new Error(`Expected available copies to be 4, got ${bookAfterBorrow.availableCopies}`);
    }
    console.log('✅ Stock successfully decremented.');

    // 9. Return the Book (using Member token)
    console.log('\n📤 Returning the book...');
    const resReturn = await axios.patch(`${BORROW_URL}/${borrowId}/return`, {}, {
      headers: { Authorization: `Bearer ${memberToken}` }
    });
    console.log(`✅ Book returned (Status: ${resReturn.data.data.status}, Fine: $${resReturn.data.data.fineAmount})`);

    // 10. Verify Stock Incremented Back
    console.log('\n📈 Verifying book stock after returning...');
    const resBookVerify3 = await axios.get(`${BOOK_URL}/${bookId}`);
    const bookAfterReturn = resBookVerify3.data.data;
    console.log(`🔍 Current inventory -> Total: ${bookAfterReturn.quantity}, Available: ${bookAfterReturn.availableCopies}`);
    if (bookAfterReturn.availableCopies !== 5) {
      throw new Error(`Expected available copies to be 5, got ${bookAfterReturn.availableCopies}`);
    }
    console.log('✅ Stock successfully incremented.');

    // 11. Check Notifications
    console.log('\n🔔 Checking member notifications history...');
    await sleep(1500); // Give notification async save a brief moment
    const resNotifications = await axios.get(NOTIFICATION_URL, {
      headers: { Authorization: `Bearer ${memberToken}` }
    });
    const notifications = resNotifications.data.data.notifications;
    console.log(`🔍 Found ${notifications.length} notifications:`);
    notifications.forEach((n) => {
      console.log(`  - [${n.type.toUpperCase()}] ${n.title}: "${n.message}" (Read: ${n.isRead})`);
    });
    
    const types = notifications.map(n => n.type);
    if (!types.includes('borrow_created') || !types.includes('book_returned')) {
      throw new Error('Missing expected notification types (borrow_created or book_returned)');
    }
    console.log('✅ Notifications checked successfully.');

    console.log('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉');
    cleanup();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ INTEGRATION TEST FAILED:', error.response?.data || error.message);
    cleanup();
    process.exit(1);
  }
}

runTests();
