
/* //previous Learn 1.

const appName: string = "User Portal App";
console.log(`${appName} - Phase 1 TypeScript setup is working!`);

*/
/* //previous Learn 2.

import db from './db/database';
const row = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();
console.log('Database initialized! Found table:', row);

*/

import express from 'express';
import path from 'path';
import userRoutes from './routes/users';
import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';

const app = express();
const PORT = 3000;

// Parse incoming JSON payloads
app.use(express.json());

// Serve static HTML, CSS, and JS files from the public/ folder
app.use(express.static(path.join(__dirname, '../public')));

// Mount API routes under /api/users
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API endpoint ready at http://localhost:${PORT}/api/users`);
});