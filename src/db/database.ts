import Database from 'better-sqlite3';
import path from 'path';

// Create or open the SQLite database file in the project root
const dbPath = path.resolve(__dirname, '../../portal.db');
const db = new Database(dbPath);

// Enable Write-Ahead Logging for better performance and reliability
db.pragma('journal_mode = WAL');

// Initialize the users table if it doesn't already exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    role TEXT NOT NULL,
    gender TEXT NOT NULL,
    newsletter INTEGER DEFAULT 0,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export interface UserRecord {
  id?: number;
  full_name: string;
  email: string;
  phone?: string;
  role: string;
  gender: string;
  newsletter: number;
  notes?: string;
  created_at?: string;
}

export default db;