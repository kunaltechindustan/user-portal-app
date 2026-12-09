import { Router, Request, Response } from 'express';
import db, { UserRecord } from '../db/database';

const router = Router();

// 1. GET all users -> /api/users/all
router.get('/all', (_req: Request, res: Response) => {
  try {
    const users = db.prepare('SELECT * FROM users ORDER BY id DESC').all();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// 2. GET single user by ID -> /api/users/get/:id
router.get('/get/:id', (req: Request, res: Response) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// 3. POST create a new user -> /api/users/add
router.post('/add', (req: Request, res: Response) => {
  const { full_name, email, phone, role, gender, newsletter, notes } = req.body as UserRecord;

  if (!full_name || !email || !role || !gender) {
    res.status(400).json({ error: 'Full name, email, role, and gender are required.' });
    return;
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO users (full_name, email, phone, role, gender, newsletter, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      full_name.trim(),
      email.trim(),
      phone?.trim() || '',
      role,
      gender,
      newsletter ? 1 : 0,
      notes?.trim() || ''
    );

    res.status(201).json({
      message: 'User created successfully',
      id: result.lastInsertRowid,
    });
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(409).json({ error: 'A user with this email already exists.' });
      return;
    }
    res.status(500).json({ error: 'Failed to save user' });
  }
});

// 4. PUT update an existing user -> /api/users/edit/:id
router.put('/edit/:id', (req: Request, res: Response) => {
  const { full_name, email, phone, role, gender, newsletter, notes } = req.body as UserRecord;

  if (!full_name || !email || !role || !gender) {
    res.status(400).json({ error: 'Full name, email, role, and gender are required.' });
    return;
  }

  try {
    const stmt = db.prepare(`
      UPDATE users
      SET full_name = ?, email = ?, phone = ?, role = ?, gender = ?, newsletter = ?, notes = ?
      WHERE id = ?
    `);
    const result = stmt.run(
      full_name.trim(),
      email.trim(),
      phone?.trim() || '',
      role,
      gender,
      newsletter ? 1 : 0,
      notes?.trim() || '',
      req.params.id
    );

    if (result.changes === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ message: 'User updated successfully' });
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(409).json({ error: 'Another user with this email already exists.' });
      return;
    }
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// 5. DELETE a user by ID -> /api/users/delete/:id
router.delete('/delete/:id', (req: Request, res: Response) => {
  try {
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

export default router;