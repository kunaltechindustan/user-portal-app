const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('loginEmail');
const passwordInput = document.getElementById('loginPassword');
const togglePasswordBtn = document.getElementById('togglePassword');
const rememberMe = document.getElementById('rememberMe');
const loginBtn = document.getElementById('loginBtn');
const loginStatus = document.getElementById('loginStatus');

// Prefill the remembered email, if any
const savedEmail = localStorage.getItem('portalEmail');
if (savedEmail) {
  emailInput.value = savedEmail;
  rememberMe.checked = true;
}

togglePasswordBtn.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  togglePasswordBtn.textContent = isHidden ? 'Show' : 'Hide';
});

loginBtn.addEventListener('click', async () => {
  loginBtn.disabled = true;
  loginStatus.className = 'status-msg';

  const payload = {
    email: emailInput.value,
    password: passwordInput.value,
  };

  localStorage.setItem('portalEmail', payload.email);

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (response.ok) {
      sessionStorage.setItem('portalUser', JSON.stringify(data.user));
      loginStatus.textContent = `Welcome back, ${data.user.name}! Redirecting...`;
      loginStatus.className = 'status-msg success';
      setTimeout(() => {
        window.location.href = 'records.html';
      }, 1500);
    } else {
      alert('Incorrect password. Please try again.');
    }
  } catch (err) {
    loginStatus.textContent = 'Could not reach the server. Please try again.';
    loginStatus.className = 'status-msg error';
  }
});
