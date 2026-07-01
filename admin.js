import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const ADMIN_PASSWORD = 'club-admin-2026'; // 主催者パスワード。変更する場合はここを編集
const SESSION_KEY = 'id_english_club_admin_authed';

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const PIN_DOC = doc(db, "config", "pin");

const loginSection = document.getElementById('login-section');
const controlSection = document.getElementById('control-section');
const pwInput = document.getElementById('admin-pw-input');
const pwError = document.getElementById('admin-pw-error');
const btnLogin = document.getElementById('btn-admin-login');
const btnLogout = document.getElementById('btn-admin-logout');

const currentPinDisplay = document.getElementById('current-pin-display');
const currentPinUpdated = document.getElementById('current-pin-updated');
const newPinInput = document.getElementById('new-pin-input');
const setPinError = document.getElementById('set-pin-error');
const setPinSuccess = document.getElementById('set-pin-success');
const btnSetPin = document.getElementById('btn-set-pin');

function formatDateTime(d) {
  return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === '1';
}

function showControlPanel() {
  loginSection.hidden = true;
  controlSection.hidden = false;
  loadCurrentPin();
}

async function loadCurrentPin() {
  currentPinDisplay.textContent = '読込中...';
  currentPinUpdated.textContent = '';
  try {
    const snap = await getDoc(PIN_DOC);
    if (snap.exists()) {
      const data = snap.data();
      currentPinDisplay.textContent = data.value;
      const ts = data.updatedAt?.toDate?.();
      currentPinUpdated.textContent = ts ? `最終更新: ${formatDateTime(ts)}` : '';
    } else {
      currentPinDisplay.textContent = '未設定';
    }
  } catch (err) {
    currentPinDisplay.textContent = '取得エラー';
  }
}

function login() {
  if (pwInput.value === ADMIN_PASSWORD) {
    sessionStorage.setItem(SESSION_KEY, '1');
    pwError.hidden = true;
    pwInput.value = '';
    showControlPanel();
  } else {
    pwError.hidden = false;
    pwInput.value = '';
    pwInput.focus();
  }
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  controlSection.hidden = true;
  loginSection.hidden = false;
}

async function setNewPin() {
  const val = newPinInput.value.trim();
  setPinError.hidden = true;
  setPinSuccess.hidden = true;

  if (!/^\d{4}$/.test(val)) {
    setPinError.textContent = '4桁の数字を入力してください';
    setPinError.hidden = false;
    return;
  }

  btnSetPin.disabled = true;
  const originalLabel = btnSetPin.textContent;
  btnSetPin.textContent = '更新中...';
  try {
    await setDoc(PIN_DOC, { value: val, updatedAt: serverTimestamp() });
    setPinSuccess.hidden = false;
    newPinInput.value = '';
    loadCurrentPin();
  } catch (err) {
    setPinError.textContent = '更新に失敗しました。通信環境をご確認ください。';
    setPinError.hidden = false;
  } finally {
    btnSetPin.disabled = false;
    btnSetPin.textContent = originalLabel;
  }
}

btnLogin.addEventListener('click', login);
btnLogout.addEventListener('click', logout);
btnSetPin.addEventListener('click', setNewPin);
pwInput.addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
newPinInput.addEventListener('keydown', e => { if (e.key === 'Enter') setNewPin(); });

if (isLoggedIn()) showControlPanel();
