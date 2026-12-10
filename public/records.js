const recordsBody = document.getElementById('recordsBody');
const statusMessage = document.getElementById('statusMessage');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const editError = document.getElementById('editError');

// Edit-session token: bumped whenever an editor opens or closes, so a late
// save/load response from an older session cannot touch a newer one.
let editSession = 0;
let editTrigger = null; // Edit button that opened the current editor

function showEditError(text) {
  editError.textContent = text;
  editError.hidden = false;
}

function clearEditError() {
  editError.textContent = '';
  editError.hidden = true;
}

function focusEditButton(id) {
  const btn = recordsBody.querySelector(`tr[data-user-id="${id}"] .btn-edit`);
  if (btn) btn.focus();
}

function showStatus(text, type) {
  statusMessage.textContent = text;
  statusMessage.className = `status-msg ${type}`;
  setTimeout(() => {
    statusMessage.className = 'status-msg';
  }, 3500);
}

// 1. READ: Fetch all users from GET /api/users/all and render table rows
async function loadRecords() {
  try {
    const response = await fetch('/api/users/all');
    const users = await response.json();

    if (users.length === 0) {
      recordsBody.innerHTML = '<tr><td colspan="9">No records found. Add a user on the registration page.</td></tr>';
      return;
    }

    recordsBody.innerHTML = users
      .map(
        (user) => `
        <tr data-user-id="${user.id}">
          <td>${user.id}</td>
          <td>${escapeHtml(user.full_name)}</td>
          <td>${escapeHtml(user.email)}</td>
          <td>${escapeHtml(user.phone || '-')}</td>
          <td>${escapeHtml(user.role)}</td>
          <td>${escapeHtml(user.gender)}</td>
          <td>${user.newsletter ? 'Yes' : 'No'}</td>
          <td>${escapeHtml(user.notes || '-')}</td>
          <td>
            <div class="action-btns">
              <button type="button" class="btn-edit" onclick="openEditModal(${user.id}, this)">Edit</button>
              <button type="button" class="btn-delete" onclick="deleteUser(${user.id})">Delete</button>
            </div>
          </td>
        </tr>
      `
      )
      .join('');
  } catch (err) {
    recordsBody.innerHTML = '<tr><td colspan="9">Failed to load records from server.</td></tr>';
  }
}

// Prevent raw HTML injection when rendering user text inside table cells
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 2. PREFILL EDIT: Fetch single user via GET /api/users/get/:id and open modal
async function openEditModal(id, trigger) {
  const session = ++editSession;
  try {
    const response = await fetch(`/api/users/get/${id}`);
    if (session !== editSession) return; // a newer editor took over
    if (!response.ok) {
      showStatus('Could not load user details.', 'error');
      return;
    }

    const user = await response.json();
    document.getElementById('editId').value = user.id;
    document.getElementById('editFullName').value = user.full_name;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editPhone').value = user.phone || '';
    document.getElementById('editRole').value = user.role;
    document.getElementById('editNewsletter').checked = Boolean(user.newsletter);
    document.getElementById('editNotes').value = user.notes || '';

    const radio = document.querySelector(`input[name="editGender"][value="${user.gender}"]`);
    if (radio) radio.checked = true;

    clearEditError();
    editTrigger = trigger || null;
    editModal.showModal(); // native modal: traps focus, Escape closes
    document.getElementById('editFullName').focus();
  } catch (err) {
    if (session === editSession) showStatus('Network error while loading user.', 'error');
  }
}

cancelEditBtn.addEventListener('click', () => {
  editModal.close();
});

// Runs for every close path (Cancel, Escape, successful save)
editModal.addEventListener('close', () => {
  editSession++; // invalidate any in-flight save for this session
  if (editTrigger && editTrigger.isConnected) editTrigger.focus();
  editTrigger = null;
});

// 3. UPDATE: Send modified fields via PUT /api/users/edit/:id
editForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const id = document.getElementById('editId').value;
  const selectedGender = document.querySelector('input[name="editGender"]:checked');

  const payload = {
    full_name: document.getElementById('editFullName').value,
    email: document.getElementById('editEmail').value,
    phone: document.getElementById('editPhone').value,
    role: document.getElementById('editRole').value,
    gender: selectedGender ? selectedGender.value : '',
    newsletter: document.getElementById('editNewsletter').checked ? 1 : 0,
    notes: document.getElementById('editNotes').value,
  };

  const session = editSession;
  clearEditError();

  try {
    const response = await fetch(`/api/users/edit/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    let data = {};
    try {
      data = await response.json();
    } catch (parseErr) {
      // Non-JSON error body: fall back to the generic message below
    }

    if (response.ok) {
      showStatus(`Record #${id} updated successfully.`, 'success');
      const stillActive = session === editSession;
      if (stillActive) editModal.close(); // never close a newer session
      await loadRecords(); // Refresh table with latest SQLite data
      if (stillActive) focusEditButton(id); // table re-rendered: refocus this row's Edit
    } else if (session === editSession) {
      // Keep the editor open with the user's values so they can fix and retry
      showEditError(data.error || `Failed to update record (HTTP ${response.status}).`);
    }
  } catch (err) {
    if (session === editSession) showEditError('Network error while updating record. Please try again.');
  }
});

// 4. DELETE: Remove user via DELETE /api/users/delete/:id
async function deleteUser(id) {
  if (!confirm(`Delete record #${id}?`)) return;

  try {
    const response = await fetch(`/api/users/delete/${id}`, {
      method: 'DELETE',
    });

    const data = await response.json();

    if (response.ok) {
      showStatus(`Record #${id} deleted.`, 'success');
      loadRecords(); // Refresh table
    } else {
      showStatus(data.error || 'Failed to delete record.', 'error');
    }
  } catch (err) {
    showStatus('Network error while deleting record.', 'error');
  }
}

// Initial load when records.html opens
loadRecords();