import { supabase } from './supabase-config.js';

document.getElementById('yearNow').textContent = new Date().getFullYear();

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle?.addEventListener('click', () => navLinks.classList.toggle('open'));

function showAlert(el, msg, type = 'success') {
  el.textContent = msg;
  el.className = `alert show alert-${type}`;
}

async function loadSchoolSettings() {
  const { data, error } = await supabase.from('school_settings').select('*').eq('id', 1).single();
  if (error || !data) return;

  document.getElementById('heroNpsn').textContent = data.npsn;
  document.getElementById('schoolNameHero').textContent = data.name;
  document.getElementById('footerSchoolName').textContent = data.name;
  document.getElementById('schoolAddressHero').textContent = data.address;
  document.getElementById('profileAddress').textContent = data.address;
  document.getElementById('contactAddress').textContent = data.address;
  document.getElementById('contactPhone').textContent = data.phone;
  document.getElementById('contactEmail').textContent = data.email;
}

async function loadMajors() {
  const container = document.getElementById('majorsContainer');
  const select = document.getElementById('majorSelect');
  const { data, error } = await supabase.from('majors').select('*').order('id', { ascending: true });

  if (error || !data || data.length === 0) {
    container.innerHTML = `<div class="card"><p>Belum ada data jurusan.</p></div>`;
    select.innerHTML = `<option value="">Tidak ada jurusan tersedia</option>`;
    return;
  }

  document.getElementById('statMajors').textContent = data.length;
  const colors = ['bg-blue', 'bg-mint', 'bg-peach', 'bg-pink', 'bg-yellow'];

  container.innerHTML = data.map((m, i) => `
    <div class="card">
      <div class="card-icon ${colors[i % colors.length]}">${m.icon || '🎓'}</div>
      <span class="badge badge-primary">${m.code}</span>
      <h3>${m.name}</h3>
      <p style="color:var(--text-muted); font-size:0.92rem; margin-top:8px;">${m.description}</p>
    </div>
  `).join('');

  select.innerHTML = `<option value="">-- Pilih Program Keahlian --</option>` +
    data.map(m => `<option value="${m.id}">${m.code} - ${m.name}</option>`).join('');
}

async function loadNews() {
  const container = document.getElementById('newsContainer');
  const { data, error } = await supabase.from('news').select('*').order('created_at', { ascending: false }).limit(6);

  if (error || !data || data.length === 0) {
    container.innerHTML = `<div class="card"><p>Belum ada berita terbaru.</p></div>`;
    return;
  }

  document.getElementById('statNews').textContent = data.length;

  container.innerHTML = data.map(n => `
    <div class="card">
      <span class="badge badge-primary">${n.category}</span>
      <h3 style="margin-bottom:8px;">${n.title}</h3>
      <p style="color:var(--text-muted); font-size:0.92rem;">${n.content}</p>
      <small style="display:block; margin-top:14px; color:var(--text-muted);">
        ${new Date(n.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
      </small>
    </div>
  `).join('');
}

const ppdbForm = document.getElementById('ppdbForm');
const ppdbAlert = document.getElementById('ppdbAlert');
const ppdbSubmitBtn = document.getElementById('ppdbSubmitBtn');

ppdbForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  ppdbSubmitBtn.disabled = true;
  ppdbSubmitBtn.textContent = 'Mengirim...';

  const payload = {
    full_name: document.getElementById('fullName').value.trim(),
    nisn: document.getElementById('nisn').value.trim(),
    origin_school: document.getElementById('originSchool').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    major_id: Number(document.getElementById('majorSelect').value) || null,
    status: 'pending'
  };

  const { error } = await supabase.from('ppdb_applicants').insert([payload]);

  ppdbSubmitBtn.disabled = false;
  ppdbSubmitBtn.textContent = 'Kirim Formulir Pendaftaran';

  if (error) {
    showAlert(ppdbAlert, 'Gagal mengirim pendaftaran: ' + error.message, 'error');
    return;
  }

  ppdbForm.reset();
  showAlert(ppdbAlert, 'Pendaftaran berhasil dikirim! Data Anda telah masuk ke sistem SMKS Cordova Tebo.', 'success');
});

loadSchoolSettings();
loadMajors();
loadNews();
