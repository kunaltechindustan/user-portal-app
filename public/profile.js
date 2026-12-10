const nameInput = document.getElementById('profileName');
const emailInput = document.getElementById('profileEmail');
const phoneInput = document.getElementById('profilePhone');
const dobInput = document.getElementById('profileDob');
const countrySelect = document.getElementById('profileCountry');
const bioInput = document.getElementById('profileBio');
const bioCount = document.getElementById('bioCount');
const ageHint = document.getElementById('ageHint');
const greeting = document.getElementById('greeting');
const headerName = document.getElementById('headerName');
const lastUpdated = document.getElementById('lastUpdated');
const profileStatus = document.getElementById('profileStatus');
const passwordStatus = document.getElementById('passwordStatus');
const prefsStatus = document.getElementById('prefsStatus');
const emailNotify = document.getElementById('emailNotify');
const smsNotify = document.getElementById('smsNotify');
const newPassword = document.getElementById('newPassword');
const strength = document.getElementById('strength');

function showStatus(el, message, type) {
  el.textContent = message;
  el.className = `status-msg ${type}`;
}

function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth()}/${d.getFullYear()}`;
}

function updateAge() {
  if (!dobInput.value) {
    ageHint.textContent = '';
    return;
  }
  const age = new Date().getFullYear() - new Date(dobInput.value).getFullYear();
  ageHint.textContent = `Age: ${age} years`;
}

function updateBioCount() {
  bioCount.textContent = `${bioInput.value.length}/200 characters`;
}

function render(profile) {
  nameInput.value = profile.full_name;
  emailInput.value = profile.email;
  phoneInput.value = profile.phone;
  dobInput.value = profile.dob;
  countrySelect.value = profile.country;
  bioInput.value = profile.bio;
  emailNotify.checked = profile.notify_email;
  smsNotify.checked = profile.notify_sms;

  greeting.textContent = `Hi, ${profile.full_name}!`;
  headerName.textContent = profile.full_name;
  lastUpdated.textContent = `Last updated on ${formatDate(profile.updated_at)}`;
  updateAge();
  updateBioCount();
}

async function loadProfile() {
  const response = await fetch('/api/profile');
  render(await response.json());
}

dobInput.addEventListener('change', updateAge);
bioInput.addEventListener('input', updateBioCount);

document.getElementById('saveProfileBtn').addEventListener('click', async () => {
  const payload = {
    full_name: nameInput.value,
    email: emailInput.value,
    phone: phoneInput.value,
    dob: dobInput.value,
    country: countrySelect.value,
    bio: bioInput.value,
  };

  try {
    const response = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    showStatus(profileStatus, 'Profile saved successfully!', 'success');
    if (data.profile) render(data.profile);
  } catch (err) {
    showStatus(profileStatus, 'Could not reach the server. Please try again.', 'error');
  }
});

document.getElementById('cancelBtn').addEventListener('click', () => {
  showStatus(profileStatus, 'Changes discarded.', 'success');
});

document.getElementById('deleteAccountBtn').addEventListener('click', async () => {
  const response = await fetch('/api/profile', { method: 'DELETE' });
  const data = await response.json();
  showStatus(profileStatus, data.message, 'success');
  loadProfile();
});

newPassword.addEventListener('input', () => {
  const length = newPassword.value.length;
  if (length >= 8) strength.textContent = 'Strength: Strong';
  else if (length >= 6) strength.textContent = 'Strength: Medium';
  else strength.textContent = length ? 'Strength: Weak' : '';
});

document.getElementById('changePasswordBtn').addEventListener('click', async () => {
  const payload = {
    current: document.getElementById('currentPassword').value,
    next: newPassword.value,
  };

  try {
    const response = await fetch('/api/profile/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (response.ok) {
      showStatus(passwordStatus, `Password changed. Your new password is ${payload.next}`, 'success');
      document.getElementById('passwordForm').reset();
      strength.textContent = '';
    } else {
      showStatus(passwordStatus, data.error, 'error');
    }
  } catch (err) {
    showStatus(passwordStatus, 'Could not reach the server. Please try again.', 'error');
  }
});

document.getElementById('savePrefsBtn').addEventListener('click', async () => {
  const payload = {
    notify_email: emailNotify.checked,
    notify_sms: emailNotify.checked,
  };

  const response = await fetch('/api/profile/notifications', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  showStatus(prefsStatus, 'Preferences saved.', 'success');
  render(data.profile);
});

loadProfile();
