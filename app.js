import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const PIN_DOC = doc(db, "config", "pin"); // 主催者がadmin.htmlで設定した現在のPINを保持

(() => {
  const STORAGE_KEY = 'id_english_club_passport';

  // ===== 世界一周の旅程 =====
  // 東京を出発し、世界の10都市を巡って戻ってくる英語の旅。
  const DESTINATIONS = [
    { flag: '🇰🇷', city: 'Seoul',      country: '韓国',       landmark: '🏯 景福宮 (Gyeongbokgung)', phrase: 'Annyeong!',            fact: 'まずはお隣の国へ。ソウルは24時間眠らない活気あふれる大都市です。', miles: 1160 },
    { flag: '🇸🇬', city: 'Singapore',  country: 'シンガポール', landmark: '🦁 マーライオン (Merlion)',  phrase: 'Singlish: "Can lah!"', fact: '英語が公用語の国。屋台街ホーカーセンターのグルメは必食です。',     miles: 5300 },
    { flag: '🇮🇳', city: 'New Delhi',  country: 'インド',     landmark: '🕌 タージ・マハル (Taj Mahal)', phrase: 'Namaste!',           fact: '世界遺産タージ・マハルは愛の記念碑。約2万人が建設に関わりました。', miles: 5850 },
    { flag: '🇪🇬', city: 'Cairo',      country: 'エジプト',   landmark: '🐫 ギザのピラミッド (Pyramids)', phrase: 'Marhaba!',          fact: '4500年前に建てられた大ピラミッド。古代の謎は今も解明中です。',    miles: 4400 },
    { flag: '🇬🇧', city: 'London',     country: 'イギリス',   landmark: '🕰️ ビッグ・ベン (Big Ben)',  phrase: 'Cheerio, mate!',      fact: '英語発祥の地。"Mind the gap" は地下鉄でおなじみのフレーズ。',      miles: 3500 },
    { flag: '🇫🇷', city: 'Paris',      country: 'フランス',   landmark: '🗼 エッフェル塔 (Eiffel Tower)', phrase: 'Bonjour!',          fact: 'エッフェル塔は夜に1時間ごとにきらめきます。光の都へようこそ。',    miles: 215 },
    { flag: '🇧🇷', city: 'Rio',        country: 'ブラジル',   landmark: '🗿 コルコバードのキリスト像', phrase: 'Olá!',                 fact: '大西洋を越えて南米へ。リオのカーニバルは世界最大のお祭りです。',    miles: 5700 },
    { flag: '🇺🇸', city: 'New York',   country: 'アメリカ',   landmark: '🗽 自由の女神 (Lady Liberty)', phrase: 'Howdy, NYC!',        fact: '"The city that never sleeps"。世界中の文化が交差する街です。',     miles: 4800 },
    { flag: '🇦🇺', city: 'Sydney',     country: 'オーストラリア', landmark: '🎭 オペラハウス (Opera House)', phrase: "G'day mate!",     fact: '太平洋を渡って南半球へ。クリスマスは真夏のビーチで過ごします。',    miles: 9900 },
    { flag: '🇯🇵', city: 'Tokyo',      country: '日本',       landmark: '🗻 富士山 (Mt. Fuji)',       phrase: 'Welcome home!',       fact: 'ついに帰国！世界を巡った経験は最高の英語学習です。お疲れさま！',  miles: 4860 },
  ];
  const TOTAL = DESTINATIONS.length;

  // ===== State =====
  let state = load();

  // ===== DOM refs =====
  const grid = document.getElementById('stamp-grid');
  const countEl = document.getElementById('stamp-count');
  const maxEl = document.getElementById('stamp-max');
  const milesEl = document.getElementById('miles');
  const flightFill = document.getElementById('flight-fill');
  const flightPlane = document.getElementById('flight-plane');
  const rewardArea = document.getElementById('reward-area');
  const historyList = document.getElementById('history-list');
  const btnStamp = document.getElementById('btn-stamp');
  const btnReset = document.getElementById('btn-reset');
  const issueDateEl = document.getElementById('issue-date');
  const cardNumEl = document.getElementById('card-num-val');

  // boarding pass
  const bpFlag = document.getElementById('bp-flag');
  const bpCity = document.getElementById('bp-city');
  const bpSub = document.getElementById('bp-sub');
  const bpPhrase = document.getElementById('bp-phrase');

  // PIN modal
  const adminModal = document.getElementById('admin-modal');
  const pinInput = document.getElementById('pin-input');
  const pinError = document.getElementById('pin-error');
  const btnPinOk = document.getElementById('btn-pin-ok');
  const btnPinCancel = document.getElementById('btn-pin-cancel');

  // arrival modal
  const arrivalModal = document.getElementById('arrival-modal');
  const arrivalFlag = document.getElementById('arrival-flag');
  const arrivalCity = document.getElementById('arrival-city');
  const arrivalLandmark = document.getElementById('arrival-landmark');
  const arrivalPhrase = document.getElementById('arrival-phrase');
  const arrivalFact = document.getElementById('arrival-fact');
  const btnArrivalOk = document.getElementById('btn-arrival-ok');

  // complete modal
  const completeModal = document.getElementById('complete-modal');
  const btnCompleteOk = document.getElementById('btn-complete-ok');

  maxEl.textContent = TOTAL;

  // ===== Persistence =====
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return freshState();
  }
  function freshState() {
    return {
      stamps: 0,
      history: [],
      cardNumber: Math.floor(Math.random() * 900) + 100,
      issueDate: formatDate(new Date()),
      completed: false,
    };
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

  function formatDate(d) {
    return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
  }
  function formatDateTime(d) {
    return `${formatDate(d)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  }
  function totalMiles() {
    return DESTINATIONS.slice(0, state.stamps).reduce((sum, d) => sum + d.miles, 0);
  }

  // ===== Render =====
  function render() {
    issueDateEl.textContent = state.issueDate;
    cardNumEl.textContent = String(state.cardNumber).padStart(3, '0');

    countEl.textContent = state.stamps;
    milesEl.textContent = totalMiles().toLocaleString('en-US');

    const pct = (state.stamps / TOTAL) * 100;
    flightFill.style.width = pct + '%';
    flightPlane.style.left = pct + '%';

    // Grid
    grid.innerHTML = '';
    DESTINATIONS.forEach((d, i) => {
      const stamped = i < state.stamps;
      const isNext = i === state.stamps && !stamped;
      const cell = document.createElement('div');
      cell.className = 'stamp-cell' + (stamped ? ' stamped' : '') + (isNext ? ' next' : '');
      cell.innerHTML = `
        <span class="stamp-num">${i + 1}</span>
        <span class="cell-flag">${d.flag}</span>
        <span class="cell-city">${stamped || isNext ? d.city : '???'}</span>`;
      grid.appendChild(cell);
    });

    // Boarding pass = next destination
    const next = DESTINATIONS[state.stamps];
    if (next) {
      bpFlag.textContent = next.flag;
      bpCity.textContent = `${next.city}, ${next.country}`;
      bpSub.textContent = next.landmark;
      bpPhrase.textContent = `現地のひとこと: "${next.phrase}"`;
    } else {
      bpFlag.textContent = '🏆';
      bpCity.textContent = '世界一周 達成！';
      bpSub.textContent = '全10都市を巡る旅が完了しました。';
      bpPhrase.textContent = '';
    }

    rewardArea.hidden = state.stamps < TOTAL;
    btnStamp.disabled = state.stamps >= TOTAL;

    // Travel log
    if (state.history.length === 0) {
      historyList.innerHTML = '<li class="history-empty">まだ旅は始まっていません</li>';
    } else {
      historyList.innerHTML = state.history.slice().reverse().map(e => `
        <li>
          <span class="h-flag">${e.flag}</span>
          <span class="h-city">${e.city}</span>
          <span class="h-date">${e.date}</span>
        </li>`).join('');
    }
  }

  // ===== Actions =====
  function openAdminModal() {
    pinInput.value = '';
    pinError.hidden = true;
    adminModal.hidden = false;
    setTimeout(() => pinInput.focus(), 50);
  }
  function closeAdminModal() { adminModal.hidden = true; }

  async function confirmPin() {
    pinError.hidden = true;
    btnPinOk.disabled = true;
    const originalLabel = btnPinOk.textContent;
    btnPinOk.textContent = '確認中...';
    try {
      const snap = await getDoc(PIN_DOC);
      const currentPin = snap.exists() ? snap.data().value : null;
      if (currentPin && pinInput.value === currentPin) {
        closeAdminModal();
        addStamp();
      } else if (!currentPin) {
        pinError.textContent = 'PINが未設定です。主催者に設定を依頼してください。';
        pinError.hidden = false;
      } else {
        pinError.textContent = 'PINが正しくありません';
        pinError.hidden = false;
        pinInput.value = '';
        pinInput.focus();
      }
    } catch (err) {
      pinError.textContent = '通信エラーが発生しました。もう一度お試しください。';
      pinError.hidden = false;
    } finally {
      btnPinOk.disabled = false;
      btnPinOk.textContent = originalLabel;
    }
  }

  function addStamp() {
    if (state.stamps >= TOTAL) return;
    const dest = DESTINATIONS[state.stamps];
    state.stamps++;
    state.history.push({ date: formatDateTime(new Date()), flag: dest.flag, city: `${dest.city}, ${dest.country}` });
    save();
    render();
    showArrival(dest);
  }

  function showArrival(dest) {
    arrivalFlag.textContent = dest.flag;
    arrivalCity.textContent = `${dest.city}, ${dest.country}`;
    arrivalLandmark.textContent = dest.landmark;
    arrivalPhrase.textContent = `"${dest.phrase}"`;
    arrivalFact.textContent = dest.fact;
    btnArrivalOk.textContent = state.stamps >= TOTAL ? '🏆 旅の締めくくり' : '次の街へ ➜';
    arrivalModal.hidden = false;
  }

  function closeArrival() {
    arrivalModal.hidden = true;
    if (state.stamps >= TOTAL && !state.completed) {
      state.completed = true;
      save();
      setTimeout(() => { completeModal.hidden = false; }, 350);
    }
  }

  function resetCard() {
    if (!confirm('旅をリセットして最初からやり直しますか？\nトラベルログはすべて消去されます。')) return;
    state = freshState();
    save();
    render();
  }

  // ===== Events =====
  btnStamp.addEventListener('click', openAdminModal);
  btnReset.addEventListener('click', resetCard);
  btnPinOk.addEventListener('click', confirmPin);
  btnPinCancel.addEventListener('click', closeAdminModal);
  btnArrivalOk.addEventListener('click', closeArrival);
  btnCompleteOk.addEventListener('click', () => { completeModal.hidden = true; });

  pinInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') confirmPin();
    if (e.key === 'Escape') closeAdminModal();
  });

  adminModal.addEventListener('click', e => { if (e.target === adminModal) closeAdminModal(); });
  arrivalModal.addEventListener('click', e => { if (e.target === arrivalModal) closeArrival(); });
  completeModal.addEventListener('click', e => { if (e.target === completeModal) completeModal.hidden = true; });

  render();
})();
