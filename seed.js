/**
 * Seed Script — Library Management System
 * Run: node seed.js
 *
 * Populates:
 *  - user_db  → users (admin, librarian, members)
 *  - book_db  → books (classic & modern titles)
 *  - borrow_db → borrow records
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// ─── Connection strings ────────────────────────────────────────────────────────
const USER_DB_URI   = 'mongodb://localhost:27017/user_db';
const BOOK_DB_URI   = 'mongodb://localhost:27017/book_db';
const BORROW_DB_URI = 'mongodb://localhost:27017/borrow_db';

// ─── Inline schemas (mirrors each service's model) ───────────────────────────

const userSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role:         { type: String, enum: ['admin', 'librarian', 'member'], default: 'member' },
    phone:        { type: String, trim: true },
    address:      { type: String, trim: true },
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

const bookSchema = new mongoose.Schema(
  {
    title:          { type: String, required: true, trim: true },
    author:         { type: String, required: true, trim: true },
    ISBN:           { type: String, required: true, unique: true, trim: true },
    category:       { type: String, required: true, trim: true },
    description:    { type: String, trim: true },
    quantity:       { type: Number, required: true, default: 0 },
    availableCopies:{ type: Number, required: true, default: 0 },
    publishedYear:  { type: Number },
    language:       { type: String, default: 'English', trim: true },
    coverImageUrl:  { type: String, trim: true },
  },
  { timestamps: true }
);

const borrowSchema = new mongoose.Schema(
  {
    userId:       { type: mongoose.Schema.Types.ObjectId, required: true },
    bookId:       { type: mongoose.Schema.Types.ObjectId, required: true },
    borrowedAt:   { type: Date, default: Date.now },
    dueDate:      { type: Date, required: true },
    returnedAt:   { type: Date, default: null },
    status:       { type: String, enum: ['active', 'returned', 'overdue'], default: 'active' },
    renewalCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const hash = (pw) => bcrypt.hashSync(pw, 10);
const daysFromNow = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

// ─── Seed data ────────────────────────────────────────────────────────────────

const USERS = [
  {
    name: 'Admin Karim',
    email: 'admin@library.dz',
    passwordHash: hash('Admin@123'),
    role: 'admin',
    phone: '+213 555 000 001',
    address: '12 Rue Didouche Mourad, Alger',
    isActive: true,
  },
  {
    name: 'Librarian Amina',
    email: 'librarian@library.dz',
    passwordHash: hash('Librarian@123'),
    role: 'librarian',
    phone: '+213 555 000 002',
    address: '7 Boulevard Zighout Youcef, Oran',
    isActive: true,
  },
  {
    name: 'Yacine Benali',
    email: 'yacine@example.com',
    passwordHash: hash('Member@123'),
    role: 'member',
    phone: '+213 661 234 567',
    address: '3 Cité les Orangers, Constantine',
    isActive: true,
  },
  {
    name: 'Sara Hadjadj',
    email: 'sara@example.com',
    passwordHash: hash('Member@123'),
    role: 'member',
    phone: '+213 770 987 654',
    address: '18 Rue Ibn Khaldoun, Annaba',
    isActive: true,
  },
  {
    name: 'Mohamed Amine Cherif',
    email: 'amine@example.com',
    passwordHash: hash('Member@123'),
    role: 'member',
    phone: '+213 561 111 222',
    address: "5 Avenue de l'ALN, Sétif",
    isActive: true,
  },
  {
    name: 'Fatima Zohra Kaci',
    email: 'fatima@example.com',
    passwordHash: hash('Member@123'),
    role: 'member',
    phone: '+213 699 333 444',
    address: '22 Rue Hassiba Ben Bouali, Tizi Ouzou',
    isActive: true,
  },
  {
    name: 'Riadh Mansouri',
    email: 'riadh@example.com',
    passwordHash: hash('Member@123'),
    role: 'member',
    phone: '+213 555 777 888',
    address: '8 Cité Mokhtar, Blida',
    isActive: false,
  },
];

const BOOKS = [
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    ISBN: '978-0-13-235088-4',
    category: 'Technology',
    description: 'A handbook of agile software craftsmanship, covering best practices for writing clean, readable, and maintainable code.',
    quantity: 5,
    availableCopies: 3,
    publishedYear: 2008,
    language: 'English',
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt, David Thomas',
    ISBN: '978-0-13-595705-9',
    category: 'Technology',
    description: 'Your journey to mastery — tips, techniques, and philosophies for modern software development.',
    quantity: 4,
    availableCopies: 4,
    publishedYear: 2019,
    language: 'English',
  },
  {
    title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
    author: 'Gang of Four',
    ISBN: '978-0-20-163361-5',
    category: 'Technology',
    description: 'The classic catalogue of 23 software design patterns that every developer should know.',
    quantity: 3,
    availableCopies: 2,
    publishedYear: 1994,
    language: 'English',
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    ISBN: '978-0-44-101267-7',
    category: 'Science Fiction',
    description: 'A sweeping tale of interstellar politics, ecology, and religion set on the desert planet Arrakis.',
    quantity: 6,
    availableCopies: 5,
    publishedYear: 1965,
    language: 'English',
  },
  {
    title: 'Le Petit Prince',
    author: 'Antoine de Saint-Exupéry',
    ISBN: '978-2-07-040850-4',
    category: 'Literature',
    description: 'Un conte poétique et philosophique qui explore l\'amitié, l\'amour et le sens de la vie.',
    quantity: 8,
    availableCopies: 6,
    publishedYear: 1943,
    language: 'French',
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    ISBN: '978-0-06-231609-7',
    category: 'History',
    description: "A sweeping narrative of humanity's creation and evolution, tracing the journey from primitive humans to modern civilization.",
    quantity: 5,
    availableCopies: 3,
    publishedYear: 2011,
    language: 'English',
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    ISBN: '978-0-73-521129-2',
    category: 'Self-Help',
    description: 'An easy and proven way to build good habits and break bad ones through tiny changes.',
    quantity: 7,
    availableCopies: 5,
    publishedYear: 2018,
    language: 'English',
  },
  {
    title: '1984',
    author: 'George Orwell',
    ISBN: '978-0-45-228423-4',
    category: 'Dystopian Fiction',
    description: 'A chilling dystopia where Big Brother watches every move in a totalitarian surveillance state.',
    quantity: 6,
    availableCopies: 4,
    publishedYear: 1949,
    language: 'English',
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen et al.',
    ISBN: '978-0-26-204630-5',
    category: 'Technology',
    description: 'The definitive reference for algorithms — comprehensive coverage of data structures, algorithms, and complexity analysis.',
    quantity: 4,
    availableCopies: 2,
    publishedYear: 2009,
    language: 'English',
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    ISBN: '978-0-06-231500-7',
    category: 'Fiction',
    description: 'A mystical story of Santiago, an Andalusian shepherd boy who yearns to travel in search of worldly treasure.',
    quantity: 5,
    availableCopies: 5,
    publishedYear: 1988,
    language: 'English',
  },
  {
    title: 'الجريمة والعقاب',
    author: 'فيودور دوستويفسكي',
    ISBN: '978-9-77-327148-6',
    category: 'Classic Literature',
    description: 'رواية كلاسيكية تتناول صراع الطالب راسكولنيكوف الداخلي بعد ارتكابه جريمة القتل.',
    quantity: 3,
    availableCopies: 3,
    publishedYear: 1866,
    language: 'Arabic',
  },
  {
    title: 'JavaScript: The Good Parts',
    author: 'Douglas Crockford',
    ISBN: '978-0-59-651774-8',
    category: 'Technology',
    description: 'A focused guide highlighting the elegant, reliable, and maintainable parts of JavaScript.',
    quantity: 4,
    availableCopies: 4,
    publishedYear: 2008,
    language: 'English',
  },
  {
    title: 'Think and Grow Rich',
    author: 'Napoleon Hill',
    ISBN: '978-1-58-542433-7',
    category: 'Self-Help',
    description: 'The timeless classic on mindset, persistence, and the philosophy of personal achievement.',
    quantity: 4,
    availableCopies: 2,
    publishedYear: 1937,
    language: 'English',
  },
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    ISBN: '978-0-74-328285-6',
    category: 'Classic Literature',
    description: 'A tragic story of the American Dream, wealth, obsession, and social class in the 1920s.',
    quantity: 5,
    availableCopies: 5,
    publishedYear: 1925,
    language: 'English',
  },
  {
    title: 'الأمير الصغير',
    author: 'أنطوان دو سانت إكزوبيري',
    ISBN: '978-9-77-419063-3',
    category: 'Literature',
    description: 'قصة شعرية وفلسفية عن الصداقة والحب ومعنى الحياة من وجهة نظر طفل صغير.',
    quantity: 5,
    availableCopies: 4,
    publishedYear: 1943,
    language: 'Arabic',
  },
];

// ─── Main seeder ──────────────────────────────────────────────────────────────

async function seedUsers() {
  console.log('\n📦 Connecting to user_db…');
  const conn = await mongoose.createConnection(USER_DB_URI).asPromise();
  const User = conn.model('User', userSchema);

  await User.deleteMany({});
  console.log('   ✓ Cleared users collection');

  const inserted = await User.insertMany(USERS);
  console.log(`   ✓ Inserted ${inserted.length} users`);

  console.log('\n   👤 Accounts created:');
  console.log('   ┌─────────────────────────────────┬───────────────────┬───────────┐');
  console.log('   │ Name                            │ Email             │ Role      │');
  console.log('   ├─────────────────────────────────┼───────────────────┼───────────┤');
  inserted.forEach(u => {
    const name  = u.name.padEnd(31);
    const email = u.email.padEnd(17);
    const role  = u.role.padEnd(9);
    console.log(`   │ ${name} │ ${email} │ ${role} │`);
  });
  console.log('   └─────────────────────────────────┴───────────────────┴───────────┘');

  await conn.close();
  return inserted;
}

async function seedBooks() {
  console.log('\n📦 Connecting to book_db…');
  const conn = await mongoose.createConnection(BOOK_DB_URI).asPromise();
  const Book = conn.model('Book', bookSchema);

  await Book.deleteMany({});
  console.log('   ✓ Cleared books collection');

  const inserted = await Book.insertMany(BOOKS);
  console.log(`   ✓ Inserted ${inserted.length} books`);

  await conn.close();
  return inserted;
}

async function seedBorrows(users, books) {
  console.log('\n📦 Connecting to borrow_db…');
  const conn = await mongoose.createConnection(BORROW_DB_URI).asPromise();
  const Borrow = conn.model('Borrow', borrowSchema);

  await Borrow.deleteMany({});
  console.log('   ✓ Cleared borrows collection');

  // Build realistic borrow records
  const members = users.filter(u => u.role === 'member');
  const [yacine, sara, amine, fatima] = members;

  const BORROWS = [
    // Yacine: 2 active, 1 returned
    {
      userId: yacine._id,
      bookId: books[0]._id, // Clean Code
      borrowedAt: daysAgo(10),
      dueDate: daysFromNow(4),
      status: 'active',
      renewalCount: 0,
    },
    {
      userId: yacine._id,
      bookId: books[3]._id, // Dune
      borrowedAt: daysAgo(20),
      dueDate: daysFromNow(1),
      status: 'active',
      renewalCount: 1,
    },
    {
      userId: yacine._id,
      bookId: books[7]._id, // 1984
      borrowedAt: daysAgo(35),
      dueDate: daysAgo(7),
      returnedAt: daysAgo(5),
      status: 'returned',
      renewalCount: 0,
    },
    // Sara: 1 active overdue, 1 returned
    {
      userId: sara._id,
      bookId: books[5]._id, // Sapiens
      borrowedAt: daysAgo(25),
      dueDate: daysAgo(4),
      status: 'overdue',
      renewalCount: 0,
    },
    {
      userId: sara._id,
      bookId: books[6]._id, // Atomic Habits
      borrowedAt: daysAgo(30),
      dueDate: daysAgo(16),
      returnedAt: daysAgo(14),
      status: 'returned',
      renewalCount: 0,
    },
    // Amine: 1 active
    {
      userId: amine._id,
      bookId: books[8]._id, // Intro to Algorithms
      borrowedAt: daysAgo(5),
      dueDate: daysFromNow(9),
      status: 'active',
      renewalCount: 0,
    },
    // Fatima: 2 returned
    {
      userId: fatima._id,
      bookId: books[4]._id, // Le Petit Prince
      borrowedAt: daysAgo(40),
      dueDate: daysAgo(26),
      returnedAt: daysAgo(24),
      status: 'returned',
      renewalCount: 0,
    },
    {
      userId: fatima._id,
      bookId: books[2]._id, // Design Patterns
      borrowedAt: daysAgo(15),
      dueDate: daysFromNow(6),
      status: 'active',
      renewalCount: 0,
    },
  ];

  const inserted = await Borrow.insertMany(BORROWS);
  console.log(`   ✓ Inserted ${inserted.length} borrow records`);
  console.log(`      Active:   ${inserted.filter(b => b.status === 'active').length}`);
  console.log(`      Overdue:  ${inserted.filter(b => b.status === 'overdue').length}`);
  console.log(`      Returned: ${inserted.filter(b => b.status === 'returned').length}`);

  await conn.close();
}

// ─── Run ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('═══════════════════════════════════════════════');
  console.log('       Library Management System — Seeder      ');
  console.log('═══════════════════════════════════════════════');

  try {
    const users = await seedUsers();
    const books = await seedBooks();
    await seedBorrows(users, books);

    console.log('\n✅  Seeding completed successfully!\n');
    console.log('   Login credentials:');
    console.log('   ● Admin      → admin@library.dz       / Admin@123');
    console.log('   ● Librarian  → librarian@library.dz   / Librarian@123');
    console.log('   ● Member     → yacine@example.com     / Member@123');
    console.log('   ● Member     → sara@example.com       / Member@123');
    console.log('   ● Member     → amine@example.com      / Member@123');
    console.log('   ● Member     → fatima@example.com     / Member@123');
    console.log('═══════════════════════════════════════════════\n');
  } catch (err) {
    console.error('\n❌  Seeding failed:', err.message);
    process.exit(1);
  }
}

main();
