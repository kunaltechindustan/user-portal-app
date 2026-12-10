import { Router, Request, Response } from 'express';

const router = Router();

interface Profile {
  full_name: string;
  email: string;
  phone: string;
  dob: string;
  country: string;
  bio: string;
  notify_email: boolean;
  notify_sms: boolean;
  password: string;
  updated_at: string;
}

const countryCodes: Record<string, string> = {
  India: 'IN',
  'United States': 'US',
  'United Kingdom': 'GB',
  Canada: 'CA',
  Australia: 'AU',
};

const defaultProfile = (): Profile => ({
  full_name: 'Asha Verma',
  email: 'qa.lead@portal.test',
  phone: '+91 9876543210',
  dob: '1992-04-18',
  country: 'IN',
  bio: 'QA lead for the portal team.',
  notify_email: true,
  notify_sms: false,
  password: 'Test@123',
  updated_at: new Date().toISOString(),
});

let profile: Profile = defaultProfile();

const publicView = (p: Profile) => {
  const { password, ...rest } = p;
  return rest;
};

// GET /api/profile
router.get('/', (_req: Request, res: Response) => {
  res.json(publicView(profile));
});

// PUT /api/profile
router.put('/', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Partial<Profile>;

  if (body.phone !== undefined && String(body.phone).length > 15) {
    res.status(400).json({ error: 'Phone number is too long.' });
    return;
  }

  profile = {
    ...profile,
    full_name: body.full_name ?? profile.full_name,
    phone: body.phone ?? profile.phone,
    dob: body.dob ?? profile.dob,
    country: body.country !== undefined ? countryCodes[body.country] ?? body.country : profile.country,
    bio: body.bio ?? profile.bio,
    updated_at: new Date().toISOString(),
  };

  res.json({ message: 'Profile updated', profile: publicView(profile) });
});

// PUT /api/profile/notifications
router.put('/notifications', (req: Request, res: Response) => {
  const { notify_email, notify_sms } = (req.body ?? {}) as { notify_email?: boolean; notify_sms?: boolean };
  profile.notify_email = Boolean(notify_email);
  profile.notify_sms = Boolean(notify_sms);
  profile.updated_at = new Date().toISOString();
  res.json({ message: 'Preferences saved', profile: publicView(profile) });
});

// POST /api/profile/password
router.post('/password', (req: Request, res: Response) => {
  const { next } = (req.body ?? {}) as { current?: string; next?: string };

  if (!next || next.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }

  profile.password = next;
  profile.updated_at = new Date().toISOString();
  res.json({ message: 'Password changed' });
});

// DELETE /api/profile
router.delete('/', (_req: Request, res: Response) => {
  profile = {
    ...defaultProfile(),
    full_name: '',
    email: '',
    phone: '',
    dob: '',
    country: '',
    bio: '',
    notify_email: false,
  };
  res.json({ message: 'Account deleted' });
});

export default router;
