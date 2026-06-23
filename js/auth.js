// Auth (UI-only, LocalStorage)
const USERS_KEY = 'veilora_users';
const SESSION_KEY = 'veilora_session';

function getUsers(){ return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

function validateEmail(e){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
function passwordStrong(p){ return p && p.length >= 6; }

function handleLogin(form){
  const fd = new FormData(form);
  const email = fd.get('email').trim();
  const password = fd.get('password');
  if (!email || !password) return showToast('Please fill all fields');
  if (!validateEmail(email)) return showToast('Invalid email format');
  const user = getUsers().find(u => u.email === email && u.password === password);
  if (!user) return showToast('Invalid credentials');
  localStorage.setItem(SESSION_KEY, JSON.stringify({email:user.email, name:user.name}));
  showToast(`Welcome back, ${user.name}!`);
  closeModal('loginModal');
  updateAuthUI();
}
function handleRegister(form){
  const fd = new FormData(form);
  const name = fd.get('name').trim();
  const email = fd.get('email').trim();
  const password = fd.get('password');
  const confirm = fd.get('confirm');
  if (!name || !email || !password || !confirm) return showToast('Please fill all fields');
  if (!validateEmail(email)) return showToast('Invalid email format');
  if (!passwordStrong(password)) return showToast('Password must be 6+ characters');
  if (password !== confirm) return showToast('Passwords do not match');
  const users = getUsers();
  if (users.some(u => u.email === email)) return showToast('Email already registered');
  users.push({name,email,password});
  saveUsers(users);
  localStorage.setItem(SESSION_KEY, JSON.stringify({name,email}));
  showToast(`Welcome to Veilora, ${name}!`);
  closeModal('registerModal');
  updateAuthUI();
}
function updateAuthUI(){
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  const loginBtn = document.getElementById('loginBtn');
  const regBtn = document.getElementById('registerBtn');
  if (session && loginBtn && regBtn){
    loginBtn.textContent = 'Hi, ' + session.name.split(' ')[0];
    loginBtn.onclick = () => { if(confirm('Logout?')){ localStorage.removeItem(SESSION_KEY); location.reload(); } };
    regBtn.classList.add('hidden');
  }
}
