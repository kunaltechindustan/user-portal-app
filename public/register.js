const form = document.getElementById('registrationForm');
const statusMessage = document.getElementById('statusMessage');

form.addEventListener('submit', async (event) => {
  // 1. Stop the browser from reloading the page on submit
  event.preventDefault();

  // 2. Collect values from all HTML inputs into a plain JS object
  const selectedGender = document.querySelector('input[name="gender"]:checked');

  const payload = {
    full_name: document.getElementById('fullName').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    role: document.getElementById('role').value,
    gender: selectedGender ? selectedGender.value : '',
    newsletter: document.getElementById('newsletter').checked ? 1 : 0,
    notes: document.getElementById('notes').value,
  };

  try {
    // 3. Send HTTP POST request to your Express backend route
    const response = await fetch('/api/users/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    // 4. Handle success or error returned from users.ts
    if (response.ok) {
      statusMessage.textContent = `Success! Record saved with ID #${data.id}.`;
      statusMessage.className = 'status-msg success';
      form.reset();
    } else {
      statusMessage.textContent = data.error || 'Something went wrong.';
      statusMessage.className = 'status-msg error';
    }
  } catch (err) {
    statusMessage.textContent = 'Network error: could not reach the server.';
    statusMessage.className = 'status-msg error';
  }
});