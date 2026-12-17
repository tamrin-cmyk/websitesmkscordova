import { supabase } from './supabase-config.js';

const { data: { session } } = await supabase.auth.getSession();
if (!session) {
  window.location.href = 'login.html';
}

document.querySelectorAll('.sidebar-btn[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-btn[data-tab]').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await supabase.auth.signOut();
  window.location.href = 'login.html';
});

async function loadPPDB() {
  const tbody = document.getElementById('ppdbTableBody');
  const { data } = await supabase.from('ppdb_applicants').select('*').order('created_at', { ascending: false });
  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">Belum ada pendaftar PPDB.</td></tr>`;
    return;
  }
  tbody.innerHTML = data.map(row => `
    <tr>
      <td><strong>${row.full_name}</strong></td>
      <td>${row.nisn}</td>
      <td>${row.origin_school}</td>
      <td>${row.phone}</td>
      <td><span class="badge badge-${row.status}">${row.status}</span></td>
      <td style="display:flex; gap:6px;">
        <button class="btn btn-success" onclick="window.updatePPDBStatus(${row.id}, 'accepted')">Terima</button>
        <button class="btn btn-danger" onclick="window.deleteRow('ppdb_applicants', ${row.id}, 'loadPPDB')">Hapus</button>
      </td>
    </tr>
  `).join('');
}

window.updatePPDBStatus = async (id, status) => {
  await supabase.from('ppdb_applicants').update({ status }).eq('id', id);
  loadPPDB();
};

async function loadNews() {
  const tbody = document.getElementById('newsTableBody');
  const { data } = await supabase.from('news').select('*').order('created_at', { ascending: false });
  tbody.innerHTML = (data || []).map(row => `
    <tr>
      <td><strong>${row.title}</strong></td>
      <td>${row.category}</td>
      <td>${new Date(row.created_at).toLocaleDateString('id-ID')}</td>
      <td><button class="btn btn-danger" onclick="window.deleteRow('news', ${row.id}, 'loadNews')">Hapus</button></td>
    </tr>
  `).join('');
}

document.getElementById('newsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  await supabase.from('news').insert([{
    title: document.getElementById('newsTitle').value.trim(),
    category: document.getElementById('newsCategory').value.trim(),
    content: document.getElementById('newsContent').value.trim()
  }]);
  e.target.reset();
  loadNews();
});

async function loadMajors() {
  const tbody = document.getElementById('majorsTableBody');
  const { data } = await supabase.from('majors').select('*').order('id', { ascending: true });
  tbody.innerHTML = (data || []).map(row => `
    <tr>
      <td>${row.icon}</td>
      <td><span class="badge badge-primary">${row.code}</span></td>
      <td><strong>${row.name}</strong></td>
      <td><button class="btn btn-danger" onclick="window.deleteRow('majors', ${row.id}, 'loadMajors')">Hapus</button></td>
    </tr>
  `).join('');
}

document.getElementById('majorForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  await supabase.from('majors').insert([{
    code: document.getElementById('majorCode').value.trim(),
    name: document.getElementById('majorName').value.trim(),
    icon: document.getElementById('majorIcon').value.trim() || '🎓',
    description: document.getElementById('majorDesc').value.trim()
  }]);
  e.target.reset();
  loadMajors();
});

window.deleteRow = async (table, id, reloadFn) => {
  if (!confirm('Yakin ingin menghapus data ini?')) return;
  await supabase.from(table).delete().eq('id', id);
  if (reloadFn === 'loadPPDB') loadPPDB();
  if (reloadFn === 'loadNews') loadNews();
  if (reloadFn === 'loadMajors') loadMajors();
};

async function loadSettings() {
  const { data } = await supabase.from('school_settings').select('*').eq('id', 1).single();
  if (!data) return;
  document.getElementById('setName').value = data.name;
  document.getElementById('setNpsn').value = data.npsn;
  document.getElementById('setAddress').value = data.address;
  document.getElementById('setPhone').value = data.phone || '';
  document.getElementById('setEmail').value = data.email || '';
}

document.getElementById('settingsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const alertEl = document.getElementById('settingsAlert');
  const { error } = await supabase.from('school_settings').update({
    name: document.getElementById('setName').value.trim(),
    npsn: document.getElementById('setNpsn').value.trim(),
    address: document.getElementById('setAddress').value.trim(),
    phone: document.getElementById('setPhone').value.trim(),
    email: document.getElementById('setEmail').value.trim(),
    updated_at: new Date().toISOString()
  }).eq('id', 1);

  alertEl.textContent = error ? 'Gagal menyimpan: ' + error.message : 'Pengaturan sekolah berhasil disimpan!';
  alertEl.className = `alert show alert-${error ? 'error' : 'success'}`;
});

loadPPDB();
loadNews();
loadMajors();
loadSettings();
