import { supabase } from './supabase-config.js';

const loginForm = document.getElementById('loginForm');
const loginAlert = document.getElementById('loginAlert');
const loginBtn = document.getElementById('loginBtn');

const { data: { session } } = await supabase.auth.getSession();
if (session) {
  window.location.href = 'admin.html';
}

loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginBtn.disabled = true;
  loginBtn.textContent = 'Memverifikasi...';

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Masuk Dashboard';
    loginAlert.textContent = 'Login gagal: ' + error.message;
    loginAlert.className = 'alert show alert-error';
    return;
  }

  window.location.href = 'admin.html';
});
