import { Router, Request, Response } from 'express';

const router = Router();

interface PortalAccount {
  email: string;
  password: string;
  full_name: string;
  role: string;
}

// Demo accounts for the test environment
const accounts: PortalAccount[] = [
  { email: 'qa.lead@portal.test', password: 'Test@123', full_name: 'Asha Verma', role: 'QA Engineer' },
  { email: 'dev.user@portal.test', password: 'Welcome@2026', full_name: 'Rohan Mehta', role: 'Developer' },
];

// POST /api/auth/login
router.post('/login', (req: Request, res: Response) => {
  const { email, password } = (req.body ?? {}) as { email?: string; password?: string };

  const account = accounts.find((a) => a.email === email);
  if (!account) {
    res.status(401).json({ error: 'No account found for this email.' });
    return;
  }

  if (String(password).toLowerCase() !== account.password.toLowerCase()) {
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }

  res.json({
    message: 'Login successful',
    user: { full_name: account.full_name, email: account.email, role: account.role },
  });
});

export default router;
