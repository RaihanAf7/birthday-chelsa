/* Mode daftar foto: jalankan "node script.js" sebelum upload online.
   Di browser blok ini dilewati. */
if (typeof window === 'undefined') {
  const fs = require('fs'), dir = __dirname + '/foto-you';
  const daftar = fs.readdirSync(dir).filter(n => /\.(jpe?g|png|webp)$/i.test(n));
  fs.writeFileSync(dir + '/daftar.json', JSON.stringify(daftar, null, 2));
  console.log(daftar.length + ' foto dicatat di foto-you/daftar.json');
  process.exit(0);
}

/* ##########################################################
   SCRIPT.JS — semua JavaScript website digabung di sini
   ########################################################## */


/* true kalau halaman ini tampil di dalam index.html (supaya musik tidak putus) */
var EMBED = window.self !== window.top;

/* tata letak baru dipasang sejak <body> muncul, supaya tampilan lama tidak sempat kelihatan */
(function () {
  function pasang() {
    if (!document.body) return false;
    if (document.body.id === 'main-body') document.body.classList.add('has-dock');
    return true;
  }
  if (pasang()) return;
  var mo = new MutationObserver(function () { if (pasang()) mo.disconnect(); });
  mo.observe(document.documentElement, { childList: true });
})();

/* mode hemat: dipasang SEKARANG (sebelum efek lain membaca kelasnya) */
(function () {
  var n = navigator, d = document.documentElement;
  if ((n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3 || (n.connection && n.connection.saveData)) d.classList.add('lite');
})();

/* ============ FIREBASE CONFIG ============ */
/* =========================================================
   FIREBASE-CONFIG.JS
   Isi dengan konfigurasi dari Firebase Console:
   Project settings > General > Your apps > Web app > SDK config.
   Selama apiKey masih "ISI_...", website memakai isi bawaan di HTML
   (tidak ada yang rusak).
   ========================================================= */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyA0iVj2g4fP9gOs2sobZZUR8jHHgd0VX54",
  authDomain: "birthdaychelsa.firebaseapp.com",
  projectId: "birthdaychelsa",
  storageBucket: "birthdaychelsa.firebasestorage.app",
  databaseURL: "https://birthdaychelsa-default-rtdb.asia-southeast1.firebasedatabase.app/", /* salin dari Firebase > Realtime Database > Data (tab atas), mis. https://birthdaychelsa-default-rtdb.asia-southeast1.firebasedatabase.app */
  messagingSenderId: "74156457270",
  appId: "1:74156457270:web:8904d20530a6dbe3588797"
};

/* =========================================================
   CLOUDINARY — tempat simpan foto/video/lagu (gratis, tanpa kartu).
   Isi 2 nilai ini (lihat panduan). Selama masih "ISI_...",
   unggahan memakai Firebase Storage (butuh paket Blaze).
   ========================================================= */
window.CLOUDINARY_CONFIG = {
  cloudName: "ISI_CLOUD_NAME",
  uploadPreset: "ISI_UPLOAD_PRESET"
};


/* ============ BIRTHDAY (kapan web boleh dibuka) ============ */
/* =========================================================
   BIRTHDAY.JS — pengatur "kapan web boleh dibuka" (otomatis tiap tahun)

   Ubah tanggal / lama dibuka HANYA di CONFIG ini.
   - month    : bulan ulang tahun (1-12)
   - day      : tanggal ulang tahun
   - openDays : berapa hari web terbuka sejak tanggal itu (1 = hanya tanggal 19)

   Status:
   - 'before' : belum ulang tahun tahun ini  -> hitung mundur ke tahun ini
   - 'open'   : sedang masa buka             -> web bisa dibuka
   - 'passed' : sudah lewat                  -> terkunci, hitung mundur ke tahun depan
   Waktu mengikuti jam perangkat pembuka web.
   ========================================================= */
(function (global) {
  'use strict';

  var CONFIG = { month: 10, day: 19, openDays: 1 };

  var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
                'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function getState(now) {
    now = now || new Date();
    var y = now.getFullYear();
    var start = new Date(y, CONFIG.month - 1, CONFIG.day, 0, 0, 0);
    var end   = new Date(y, CONFIG.month - 1, CONFIG.day + CONFIG.openDays, 0, 0, 0);

    if (now < start) return { status: 'before', target: start, year: y };
    if (now < end)   return { status: 'open', target: start, closesAt: end, year: y };

    var next = new Date(y + 1, CONFIG.month - 1, CONFIG.day, 0, 0, 0);
    return { status: 'passed', target: next, year: y + 1 };
  }

  function formatDate(d) {
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function isDev() {
    try { return sessionStorage.getItem('dev_bypass') === 'true'; } catch (e) { return false; }
  }

  /* Diset saat dia menekan tombol "Tetap Masuk" di masa terkunci (hilang saat login ulang) */
  function hasRevisit() {
    try { return sessionStorage.getItem('revisit') === 'true'; } catch (e) { return false; }
  }

  function go(url) {
    /* supaya script.js tidak menganggap ini "tutup tab" lalu menghapus status login */
    try { isNavigating = true; } catch (e) {}
    location.replace(url);
  }

  /* Dipasang di <head> halaman terlindungi (index, memories, playlist) */
  function guard() {
    var unlocked = false;
    try { unlocked = sessionStorage.getItem('unlocked') === 'true'; } catch (e) {}
    if (!unlocked) { go('lock.html'); return; }
    if (EMBED || isDev() || hasRevisit()) return;

    function check() {
      if (getState().status !== 'open') go('countdown.html');
    }
    check();
    setInterval(check, 10000); /* kalau tengah malam lewat saat halaman terbuka */
  }

  global.BirthdayGate = { CONFIG: CONFIG, getState: getState, formatDate: formatDate, isDev: isDev, hasRevisit: hasRevisit, guard: guard };
})(window);


/* ============ GALLERY: data bawaan (dipakai bila Firebase belum berisi folder) ============ */
var DEFAULT_FOLDERS = [
  { id: "momen", name: "Momen Kita", desc: "Foto-foto pilihan yang tersimpan", tone: "rose", items: [
    {"url": "memories/1.jpg", "type": "image", "size": "big", "caption": ""},
    {"url": "memories/8fd8d3043c8257d840a755462259bb4a.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/IMG_20250227_224422.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/IMG_20250228_003828.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/IMG_20250504_175220.jpg", "type": "image", "size": "wide", "caption": ""},
    {"url": "memories/IMG_20250523_153406.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/IMG_20250630_001807.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/IMG_20251118_125935.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/IMG_20251124_163256.jpg", "type": "image", "size": "normal", "caption": ""},
  ] },
  { id: "video", name: "Video", desc: "Rekaman kecil yang bikin senyum", tone: "sky", items: [
    {"url": "memories/2025-07-14-205717175.mp4", "type": "video", "size": "normal", "caption": ""},
    {"url": "memories/lv_0_20250714195044.mp4", "type": "video", "size": "tall", "caption": ""},
    {"url": "memories/lv_7250748494430883078_20241224214550.mp4", "type": "video", "size": "normal", "caption": ""},
    {"url": "memories/lv_7445839277084200253_20241223212648.mp4", "type": "video", "size": "normal", "caption": ""},
    {"url": "memories/lv_7514172289047416125_20250819225450.mp4", "type": "video", "size": "wide", "caption": ""},
    {"url": "memories/VID_20250816_050823~2.mp4", "type": "video", "size": "normal", "caption": ""},
    {"url": "memories/DAYLIGHT.mp4", "type": "video", "size": "wide", "caption": ""},
    {"url": "memories/Memories.mp4", "type": "video", "size": "tall", "caption": ""},
  ] },
  { id: "kolase", name: "Kolase & Restorasi", desc: "Foto yang dirapikan dan dikolase", tone: "lilac", items: [
    {"url": "memories/photogrid.photocollagemaker.photoeditor.squarepic_2025714193942196.png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/photogrid.photocollagemaker.photoeditor.squarepic_2025718223233722.png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/quality_restoration_20250617055037907.jpg", "type": "image", "size": "big", "caption": ""},
    {"url": "memories/quality_restoration_20250617055039219.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/quality_restoration_20250617055039984.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/quality_restoration_20250705020422105.png", "type": "image", "size": "normal", "caption": ""},
  ] },
  { id: "ml", name: "Mobile Legends", desc: "Screenshot mabar", tone: "peach", items: [
    {"url": "memories/Screenshot_2024-12-28-11-09-37-809_com.mobile.legends.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot_2024-12-28-11-48-18-630_com.mobile.legends.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot_2024-12-28-12-04-43-944_com.mobile.legends.jpg", "type": "image", "size": "wide", "caption": ""},
    {"url": "memories/Screenshot_2024-12-28-22-17-07-693_com.mobile.legends.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot_2024-12-28-22-50-55-913_com.mobile.legends.jpg", "type": "image", "size": "normal", "caption": ""},
  ] },
  { id: "roblox", name: "Roblox", desc: "Main bareng di Roblox", tone: "mint", items: [
    {"url": "memories/Screenshot_2025-06-18-21-12-59-595_com.roblox.client.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/RobloxScreenShot20250615_230907762.png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/RobloxScreenShot20250615_231343977.png", "type": "image", "size": "normal", "caption": ""},
  ] },
  { id: "sosmed", name: "Chat & Sosmed", desc: "Potongan obrolan yang berkesan", tone: "rose", items: [
    {"url": "memories/Screenshot_2025-02-27-22-42-55-490_com.ss.android.ugc.trill.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot_2025-11-10-22-56-00-435_com.discord.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot_2025-11-11-23-22-52-925_com.discord.jpg", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot_2025-11-25-19-58-49-423_com.instagram.android.jpg", "type": "image", "size": "wide", "caption": ""},
  ] },
  { id: "screenshot", name: "Screenshot", desc: "Tangkapan layar tak terlupakan", tone: "sky", items: [
    {"url": "memories/Screenshot (38).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (71).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (73).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (1099).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (1214).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (1220).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (1228).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (1268).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (1270).png", "type": "image", "size": "normal", "caption": ""},
    {"url": "memories/Screenshot (1271).png", "type": "image", "size": "normal", "caption": ""},
  ] },
];

function normalizeGallery(c) {
  var src = DEFAULT_FOLDERS;
  if (c && Array.isArray(c.folders) && c.folders.length) src = c.folders;
  else if (c && Array.isArray(c.memories) && c.memories.length) src = [{ id: 'semua', name: 'Semua Kenangan', desc: '', tone: 'rose', items: c.memories }];
  return src.map(function (f, i) {
    return {
      id: String(f.id || ('f' + i)),
      name: f.name || ('Folder ' + (i + 1)),
      desc: f.desc || '',
      tone: f.tone || 'rose',
      items: (f.items || []).filter(function (x) { return x && x.url; }).map(function (x) {
        return { url: x.url, type: x.type === 'video' ? 'video' : 'image', size: x.size || 'normal', caption: x.caption || '' };
      })
    };
  });
}

/* ============ CMS (baca pengaturan dari Firebase) ============ */
/* =========================================================
   CMS.JS — membaca pengaturan dari Firebase (Firestore: site/config)
   dan menerapkannya ke halaman. Kode HTML/JS lama tidak diubah:
   kalau Firebase belum diisi / gagal, isi bawaan tetap tampil.

   Dimuat SEBELUM script.js supaya lagu & foto sudah benar saat
   pemutar musik mulai. Terakhir dipakai disimpan di localStorage
   agar halaman langsung tampil tanpa menunggu jaringan.
   ========================================================= */
(function () {
  'use strict';
  var KEY = 'cms_cache_v1';
  var VER = '10.12.2';
  var cc = window.FIREBASE_CONFIG;
  var enabled = !!(cc && cc.apiKey && cc.apiKey.indexOf('ISI') !== 0);
  var cfg = null;
  try { cfg = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}

  window.CMS = { config: cfg, enabled: enabled, fresh: Promise.resolve(cfg) };

  var $ = function (s) { return document.querySelector(s); };
  var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

  /* ---------- penerapan ---------- */
  function applyWishes(c) {
    var box = $('.wishes-card');
    if (!box) return;
    var p = box.querySelector('p');
    if (p && c.wishes) { p.textContent = c.wishes; p.style.whiteSpace = 'pre-line'; }
    var sub = $('.app-card > p.subtitle');
    if (sub && c.subtitle) sub.textContent = c.subtitle;
  }

  function applyPhoto(c) {
    if (!c.photoUrl) return;
    ['.avatar-img', '#intro-photo'].forEach(function (s) {
      var el = $(s); if (el) el.src = c.photoUrl;
    });
  }

  function applyMusic(c, live) {
    var m = c.music, audio = document.getElementById('bg-audio');
    if (!m || !audio) return;
    var t = $('.track-title'), a = $('.track-artist');
    if (t && m.title) t.textContent = m.title;
    if (a && m.artist) a.textContent = m.artist;
    if (!m.url) return;
    var last = null;
    try { last = localStorage.getItem('cms_last_music'); } catch (e) {}
    if (last !== m.url) {
      try { localStorage.setItem('audio_current_time', '0'); localStorage.setItem('cms_last_music', m.url); } catch (e) {}
    }
    if (audio.getAttribute('src') !== m.url) {
      var wasPlaying = !audio.paused;
      audio.src = m.url;
      if (live) {
        audio.load();
        if (wasPlaying) audio.play().catch(function () {});
      }
    }
  }

  /* Gallery berbentuk folder: halaman memories.html merender sendiri (lihat GALLERY PAGE) */
  function applyGallery(c) {
    if (!$('#all-grid')) return;
    var sig = JSON.stringify(normalizeGallery(c));
    if (window.__gsig === sig) return;
    window.__gsig = sig;
    document.dispatchEvent(new CustomEvent('cms:folders-data'));
  }

  function applyPlaylist(c, live) {
    if (typeof DEFAULT_TRACKS === 'undefined' || !Array.isArray(c.playlists) || !c.playlists.length) return;
    if (same(DEFAULT_TRACKS, c.playlists)) return;
    DEFAULT_TRACKS.length = 0;
    c.playlists.forEach(function (x) { DEFAULT_TRACKS.push(x); });
    if (live && typeof renderPlaylists === 'function') renderPlaylists();
  }

  function applyAll(c, live) {
    if (!c) return;
    applyMusic(c, live); applyWishes(c); applyPhoto(c); applyGallery(c); applyPlaylist(c, live);
  }

  /* ---------- password dari cloud (menimpa submitPassword milik script.js) ---------- */
  function hooks() {
    if (!document.getElementById('pass-form') || typeof submitPassword !== 'function') return;
    window.submitPassword = async function (e) {
      if (e) e.preventDefault();
      var input = document.getElementById('pass-input'), btn = document.getElementById('pass-btn');
      if (!input) return false;
      if (lockRemaining() > 0) { showLockCountdown(); return false; }
      if (!input.value.trim()) { setPassMsg('Isi password dulu yaa 🌸'); return false; }
      if (btn) btn.disabled = true;
      var c = (await window.CMS.fresh) || window.CMS.config || {};
      var uh = c.userPassHash || USER_PASS_HASH, dh = c.devPassHash || DEV_PASS_HASH;
      var h = await hashPassword(input.value);
      if (h === uh || h === dh) {
        var dev = h === dh && h !== uh;
        clearFails(); isNavigating = true;
        sessionStorage.setItem('unlocked', 'true');
        localStorage.setItem('audio_playing', 'true');
        localStorage.setItem('audio_current_time', '0');
        sessionStorage.removeItem('revisit');
        if (dev) sessionStorage.setItem('dev_bypass', 'true'); else sessionStorage.removeItem('dev_bypass');
        window.location.href = dev ? 'index.html' : 'countdown.html';
      } else {
        passwordWrong();
        if (btn && lockRemaining() <= 0) btn.disabled = false;
      }
      return false;
    };
  }

  /* ---------- ambil data terbaru ---------- */
  function fetchFresh() {
    if (!enabled) return Promise.resolve(cfg);
    var base = 'https://www.gstatic.com/firebasejs/' + VER + '/';
    var job = Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-database.js')])
      .then(function (m) {
        var app = m[0].initializeApp(cc, 'site');
        var db = m[1].getDatabase(app);
        return m[1].get(m[1].ref(db, 'site/config'));
      })
      .then(function (snap) {
        if (!snap.exists()) return cfg;
        var fresh = snap.val();
        if (!same(fresh, cfg)) {
          try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch (e) {}
          cfg = fresh; window.CMS.config = fresh;
          applyAll(fresh, true);
        }
        return fresh;
      })
      .catch(function (err) { console.warn('CMS offline, pakai cadangan:', err && err.message); return cfg; });
    var timeout = new Promise(function (r) { setTimeout(function () { r(cfg); }, 4500); });
    return Promise.race([job, timeout]);
  }

  function boot() {
    applyAll(cfg, false);
    hooks();
    window.CMS.fresh = fetchFresh();
  }
  document.addEventListener('DOMContentLoaded', boot);
})();


/* ============ INTI: tema, password, countdown, audio, WhatsApp ============ */
/* =========================================================
   THEME SWITCHER (Dark/Light)
   ========================================================= */
function initTheme() {
  const savedTheme = localStorage.getItem('site-theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  /* Mode hemat otomatis di HP lemah / hemat data: matikan efek berat */
  const weak = (navigator.hardwareConcurrency || 8) <= 4 ||
               (navigator.deviceMemory || 8) <= 2 ||
               (navigator.connection && navigator.connection.saveData);
  if (weak) document.documentElement.classList.add('lite');
}

function toggleTheme() {
  const root = document.documentElement;
  const newTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.classList.add('theme-anim');
  root.setAttribute('data-theme', newTheme);
  localStorage.setItem('site-theme', newTheme);
  updateThemeIcon(newTheme);
  setTimeout(() => root.classList.remove('theme-anim'), 450);
}

function updateThemeIcon(theme) {
  const themeBtn = document.getElementById('theme-icon');
  if (themeBtn) {
    themeBtn.textContent = theme === 'dark' ? '☀' : '☾';
  }
}

/* =========================================================
   SECURITY & AUTHENTICATION (STRICT LOCK FIX)
   ========================================================= */
/* Password disimpan sebagai hash SHA-256 (bukan teks asli), huruf besar/kecil tidak berpengaruh.
   Ganti password: buka lock.html, tekan F12 > Console, ketik:
     hashPassword("passwordbaru").then(console.log)
   lalu tempel hasilnya ke USER_PASS_HASH / DEV_PASS_HASH di bawah. */
const PASS_SALT      = 'bday-chelsa::';
const USER_PASS_HASH = '1f373dff626d3c5f570cfc8a183128728bddcd6bd3037787d2c99fb8ee8ad750'; // password Chelsa
const DEV_PASS_HASH  = '408be5b097ca3b96e9bfe9db0551f92da30fdf655e4ffcb090a4aca760de13b6'; // password dev Raihan
const MAX_TRIES = 5;

let isNavigating = false; // Penanda agar tidak terkunci saat pindah halaman internal

function sha256Fallback(str) {
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const rr = (v, n) => (v >>> n) | (v << (32 - n));
  const bytes = unescape(encodeURIComponent(str)), len = bytes.length, words = [];
  for (let i = 0; i < len; i++) words[i >> 2] |= bytes.charCodeAt(i) << (24 - (i % 4) * 8);
  words[len >> 2] |= 0x80 << (24 - (len % 4) * 8);
  words[(((len + 8) >> 6) + 1) * 16 - 1] = len * 8;
  const w = new Array(64);
  for (let j = 0; j < words.length; j += 16) {
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = words[j + i] | 0;
      else {
        const s0 = rr(w[i-15], 7) ^ rr(w[i-15], 18) ^ (w[i-15] >>> 3);
        const s1 = rr(w[i-2], 17) ^ rr(w[i-2], 19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
      }
      const t1 = (h + (rr(e,6) ^ rr(e,11) ^ rr(e,25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rr(a,2) ^ rr(a,13) ^ rr(a,22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0]+a)|0; H[1] = (H[1]+b)|0; H[2] = (H[2]+c)|0; H[3] = (H[3]+d)|0;
    H[4] = (H[4]+e)|0; H[5] = (H[5]+f)|0; H[6] = (H[6]+g)|0; H[7] = (H[7]+h)|0;
  }
  return H.map(x => ('00000000' + (x >>> 0).toString(16)).slice(-8)).join('');
}

async function sha256Hex(str) {
  try {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) { /* pakai cadangan */ }
  return sha256Fallback(str);
}

function hashPassword(p) {
  return sha256Hex(PASS_SALT + String(p || '').trim().toLowerCase());
}

/* ---- batas percobaan (tersimpan, refresh tidak mereset) ---- */
function lockRemaining() {
  const until = parseInt(localStorage.getItem('lock_until') || '0', 10);
  return Math.max(0, until - Date.now());
}
function registerFail() {
  const n = (parseInt(localStorage.getItem('lock_fails') || '0', 10)) + 1;
  localStorage.setItem('lock_fails', String(n));
  if (n >= MAX_TRIES) {
    const secs = Math.min(300, 30 * Math.floor(n / MAX_TRIES));
    localStorage.setItem('lock_until', String(Date.now() + secs * 1000));
  }
  return n;
}
function clearFails() {
  localStorage.removeItem('lock_fails');
  localStorage.removeItem('lock_until');
}

let lockTimer = null;
function setPassMsg(text) {
  const el = document.getElementById('pass-msg');
  if (el) el.textContent = text || '';
}
function showLockCountdown() {
  clearInterval(lockTimer);
  const btn = document.getElementById('pass-btn');
  const tick = () => {
    const ms = lockRemaining();
    if (ms <= 0) {
      clearInterval(lockTimer);
      setPassMsg('');
      if (btn) btn.disabled = false;
      return;
    }
    if (btn) btn.disabled = true;
    setPassMsg('Terlalu banyak percobaan. Coba lagi dalam ' + Math.ceil(ms / 1000) + ' detik.');
  };
  tick();
  lockTimer = setInterval(tick, 500);
}

function togglePassVisibility() {
  const input = document.getElementById('pass-input');
  const eye = document.getElementById('pass-eye');
  if (!input) return;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  if (eye) { eye.textContent = show ? 'Tutup' : 'Lihat'; eye.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password'); }
}

function passwordWrong() {
  const n = registerFail();
  const card = document.querySelector('.app-card');
  if (card) {
    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 450);
  }
  const input = document.getElementById('pass-input');
  if (input) { input.value = ''; input.focus(); }
  if (lockRemaining() > 0) showLockCountdown();
  else setPassMsg('Password salah. Sisa percobaan: ' + (MAX_TRIES - n));
}

async function submitPassword(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('pass-input');
  const btn = document.getElementById('pass-btn');
  if (!input) return false;

  if (lockRemaining() > 0) { showLockCountdown(); return false; }
  if (!input.value.trim()) { setPassMsg('Isi password dulu yaa 🌸'); return false; }

  if (btn) btn.disabled = true;
  const h = await hashPassword(input.value);

  if (h === USER_PASS_HASH) {
    clearFails();
    isNavigating = true;
    sessionStorage.setItem('unlocked', 'true');
    localStorage.setItem('audio_playing', 'true');
    localStorage.setItem('audio_current_time', '0');
    sessionStorage.removeItem('dev_bypass');
    sessionStorage.removeItem('revisit');
    window.location.href = "countdown.html";
  } else if (h === DEV_PASS_HASH) {
    clearFails();
    isNavigating = true;
    sessionStorage.setItem('unlocked', 'true');
    localStorage.setItem('audio_playing', 'true');
    localStorage.setItem('audio_current_time', '0');
    sessionStorage.setItem('dev_bypass', 'true');
    sessionStorage.removeItem('revisit');
    window.location.href = "index.html";
  } else {
    passwordWrong();
    if (btn && lockRemaining() <= 0) btn.disabled = false;
  }
  return false;
}

function checkAuth() {
  if (sessionStorage.getItem('unlocked') !== 'true') {
    window.location.href = "lock.html";
  }
}

function relockPage() {
  sessionStorage.removeItem('unlocked');
  sessionStorage.removeItem('dev_bypass');
  sessionStorage.removeItem('revisit');
  window.location.href = "lock.html";
}

/* KUNCI KETAT SAAT REFRESH / DITUTUP (TAPI AMAN SAAT PINDAH HALAMAN) */
window.addEventListener('beforeunload', () => {
  if (!isNavigating && !EMBED) {
    sessionStorage.removeItem('unlocked');
    sessionStorage.removeItem('revisit');
  }
});

// Setiap klik link internal, izinkan navigasi tanpa mengunci
document.addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (link) {
    isNavigating = true;
  }
});

/* =========================================================
   COUNTDOWN OTOMATIS (tanggal diatur di birthday.js)
   ========================================================= */
let currentBirthday = null;

function startBirthdayCountdown() {
  let lastStatus = null;
  const pad = (n) => (n < 10 ? '0' + n : '' + n);
  const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };

  function applyStatusUI(s) {
    const dateLabel = BirthdayGate.formatDate(s.target);
    const btn = document.getElementById('open-btn');
    const revisit = document.getElementById('revisit-btn');
    if (revisit) revisit.hidden = s.status !== 'passed';
    document.body.setAttribute('data-birthday', s.status);

    if (s.status === 'open') {
      setText('cd-title', 'Hari Ini Harinya!');
      setText('cd-subtitle', 'Selamat ulang tahun! Kejutanmu sudah bisa dibuka sekarang.');
      if (btn) { btn.textContent = 'Buka Kejutan'; btn.classList.remove('is-locked'); }
    } else if (s.status === 'passed') {
      setText('cd-title', 'Ulang Tahunmu Sudah Lewat');
      setText('cd-subtitle', 'Kejutan ini sudah ditutup dan akan terbuka otomatis lagi pada ' + dateLabel + '. Sampai ketemu tahun depan! Kalau kangen, kamu tetap bisa masuk lewat tombol di bawah.');
      setText('notice-title', 'Sudah Ditutup');
      setText('notice-text', 'Kejutan tahun ini sudah selesai. Website akan terbuka otomatis lagi pada ' + dateLabel + '.');
      if (btn) { btn.textContent = 'Terkunci, buka lagi ' + dateLabel; btn.classList.add('is-locked'); }
    } else {
      setText('cd-title', 'Something Special Is Coming');
      setText('cd-subtitle', 'Hitung mundur menuju hari ulang tahunmu.');
      setText('notice-title', 'Belum Waktunya!');
      setText('notice-text', 'Sabar yaa... Kejutan ini baru bisa dibuka pada tanggal ' + dateLabel + '. Tunggu sampai hitungan mundurnya selesai!');
      if (btn) { btn.textContent = 'Buka Kejutan'; btn.classList.add('is-locked'); }
    }
  }

  function render() {
    const s = BirthdayGate.getState();
    currentBirthday = s;
    if (s.status !== lastStatus) { lastStatus = s.status; applyStatusUI(s); }

    const diff = s.status === 'open' ? 0 : Math.max(0, s.target.getTime() - Date.now());
    setText('days',    pad(Math.floor(diff / 86400000)));
    setText('hours',   pad(Math.floor((diff % 86400000) / 3600000)));
    setText('minutes', pad(Math.floor((diff % 3600000) / 60000)));
    setText('seconds', pad(Math.floor((diff % 60000) / 1000)));
  }

  render();
  setInterval(render, 1000);
}

function canOpenSurprise() {
  return BirthdayGate.isDev() || BirthdayGate.getState().status === 'open';
}

function showModal() {
  const modal = document.getElementById('notice-modal');
  if (modal) modal.classList.add('active');
}

function closeModal() {
  const modal = document.getElementById('notice-modal');
  if (modal) modal.classList.remove('active');
}

/* =========================================================
   AUDIO PLAYER (CONTINUOUS PLAYBACK)
   ========================================================= */
function toggleAudio() {
  const audio = document.getElementById('bg-audio');
  const btn = document.getElementById('play-icon');
  
  if (!audio) return;

  if (audio.paused) {
    audio.play().then(() => {
      if (btn) btn.textContent = '❚❚';
      localStorage.setItem('audio_playing', 'true');
    }).catch(err => {
      console.log("Autoplay terhalang:", err);
    });
  } else {
    audio.pause();
    if (btn) btn.textContent = '▶';
    localStorage.setItem('audio_playing', 'false');
  }
}

function initContinuousAudio() {
  const audio = document.getElementById('bg-audio');
  if (!audio) return;

  const savedTime = localStorage.getItem('audio_current_time');
  if (savedTime) {
    audio.currentTime = parseFloat(savedTime);
  }

  const isAudioPlaying = localStorage.getItem('audio_playing');

  // Jika status audio true (atau default), paksa putar lagu
  if (isAudioPlaying !== 'false') {
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        const btn = document.getElementById('play-icon');
        if (btn) btn.textContent = '❚❚';
        localStorage.setItem('audio_playing', 'true');
      }).catch(() => {
        // Jika browser memblokir autoplay tanpa interaksi, pemicu klik 1x
        const playOnClick = () => {
          audio.play().then(() => {
            const btn = document.getElementById('play-icon');
            if (btn) btn.textContent = '❚❚';
            localStorage.setItem('audio_playing', 'true');
          });
        };
        document.body.addEventListener('click', playOnClick, { once: true });
      });
    }
  } else {
    const btn = document.getElementById('play-icon');
    if (btn) btn.textContent = '▶';
  }

  let lastSave = 0;
  audio.addEventListener('timeupdate', () => {
    const now = Date.now();
    if (now - lastSave > 1000) {
      lastSave = now;
      localStorage.setItem('audio_current_time', audio.currentTime);
    }
  });
  window.addEventListener('pagehide', () => {
    localStorage.setItem('audio_current_time', audio.currentTime);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initContinuousAudio();

  /* gambar galeri didekode di luar thread utama */
  document.querySelectorAll('.gallery-item img').forEach(img => { img.decoding = 'async'; });

  /* halaman lock: lanjutkan hitung mundur jika sedang diblokir, fokus input di desktop */
  if (document.getElementById('pass-form')) {
    if (lockRemaining() > 0) showLockCountdown();
    else if (window.matchMedia('(hover: hover)').matches) {
      const input = document.getElementById('pass-input');
      if (input) input.focus();
    }
  }
});

/* =========================================================
   KIRIM PESAN BALASAN KE WHATSAPP RAIHAN
   ========================================================= */
function sendToWhatsApp() {
  const messageInput = document.getElementById('user-message');
  const userText = messageInput ? messageInput.value.trim() : "";

  if (!userText) {
    alert("Tulis pesannya dulu yaa sebelum dikirim!");
    return;
  }

  // GANTI NOMOR INI DENGAN NOMOR WHATSAPP KAMU (Gunakan kode negara 62, tanpa angka 0 di depan)
  const myPhoneNumber = "6283159605430"; 

  // Teks otomatis yang akan masuk ke WA kamu
  const formattedText = `Pesan dari Chelsa via website: %0A%0A"${userText}"`;

  // Buka WhatsApp
  const waUrl = `https://wa.me/${myPhoneNumber}?text=${formattedText}`;
  window.open(waUrl, '_blank');
}


/* ============ EXTRAS: amplop, vinyl, geser foto, kelopak ============ */
/* =========================================================
   EXTRAS.JS — tambahan interaksi (file baru)
   Tidak mengubah script.js. Semua fitur aman dilewati bila
   elemen terkait tidak ada di halaman tersebut.

   1. Amplop surat      (index.html)
   2. Vinyl + progress  (halaman yang punya player musik)
   3. Geser antar foto  (memories.html)
   4. Kelopak & hati yang jatuh pelan (semua halaman)
   5. Polaroid 3D + 5x ketuk = kejutan (index.html)
   6. Getar HP saat password salah (lock.html)
   7. Muncul halus saat di-scroll (galeri, kotak balasan, playlist)
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lite = document.documentElement.classList.contains('lite');
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var ready = function (fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  };

  /* ---------- 4. Kelopak & hati ---------- */
  function initPetals() {
    if (reduce || lite) return;
    var layer = document.createElement('div');
    layer.className = 'petals';
    layer.setAttribute('aria-hidden', 'true');
    var icons = ['🌸', '💗', '🌸', '💗'];
    var n = window.innerWidth < 600 ? 5 : 8;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'petal';
      s.textContent = icons[i % icons.length];
      s.style.left = rand(0, 100).toFixed(1) + '%';
      s.style.fontSize = rand(14, 24).toFixed(0) + 'px';
      s.style.setProperty('--dx', rand(-90, 90).toFixed(0) + 'px');
      s.style.animationDuration = rand(13, 24).toFixed(1) + 's';
      s.style.animationDelay = (-rand(0, 22)).toFixed(1) + 's';
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
  }

  /* ---------- 1. Amplop surat ---------- */
  function initEnvelope() {
    var letter = document.querySelector('.wishes-card');
    if (!letter || !letter.parentNode) return;

    letter.classList.add('letter-sealed');

    var env = document.createElement('button');
    env.type = 'button';
    env.className = 'envelope';
    env.setAttribute('aria-label', 'Buka surat');
    env.innerHTML =
      '<span class="env-back"></span>' +
      '<span class="env-paper"><i></i><i></i><i></i><i></i></span>' +
      '<span class="env-pocket"><span class="env-pocket-in"></span></span>' +
      '<span class="env-flap"><span class="env-flap-in"></span></span>' +
      '<span class="env-seal">♥</span>' +
      '<span class="env-hint">Ketuk untuk membuka</span>';
    letter.parentNode.insertBefore(env, letter);

    env.addEventListener('click', function () {
      env.classList.add('open');
      if (navigator.vibrate) navigator.vibrate(15);

      setTimeout(function () {
        if (typeof confetti === 'function') {
          var r = env.getBoundingClientRect();
          confetti({
            particleCount: 80,
            spread: 75,
            startVelocity: 38,
            origin: {
              x: (r.left + r.width / 2) / window.innerWidth,
              y: Math.min(0.85, (r.top + r.height / 2) / window.innerHeight)
            },
            colors: ['#cc6b83', '#e396aa', '#ecbbc7', '#f3dce2', '#ffffff'], disableForReducedMotion: true
          });
        }
        env.classList.add('gone');
        letter.classList.remove('letter-sealed');
        letter.scrollTop = 0;
        if (letter.scrollIntoView && window.innerWidth < 900) {
          letter.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        }
      }, reduce ? 0 : 1250);
    }, { once: true });
  }

  /* ---------- 2. Vinyl + progress ---------- */
  function initPlayer() {
    var bar = document.querySelector('.audio-player-float');
    var audio = document.getElementById('bg-audio');
    if (!bar || !audio) return;

    var btn = bar.querySelector('.play-btn-circle');
    var vinyl = document.createElement('div');
    vinyl.className = 'vinyl';
    vinyl.setAttribute('aria-hidden', 'true');
    if (btn) btn.insertAdjacentElement('afterend', vinyl); else bar.insertBefore(vinyl, bar.firstChild);

    var prog = document.createElement('div');
    prog.className = 'progress';
    prog.setAttribute('role', 'progressbar');
    prog.innerHTML = '<i></i>';
    bar.appendChild(prog);
    var fill = prog.firstChild;

    var sync = function () { bar.classList.toggle('playing', !audio.paused); };
    ['play', 'playing', 'pause', 'ended'].forEach(function (ev) { audio.addEventListener(ev, sync); });
    sync();

    audio.addEventListener('timeupdate', function () {
      if (audio.duration) fill.style.transform = 'scaleX(' + (audio.currentTime / audio.duration).toFixed(4) + ')';
    });

    prog.addEventListener('click', function (e) {
      var r = prog.getBoundingClientRect();
      if (audio.duration) audio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * audio.duration;
    });
  }

  /* ---------- 3. Geser antar foto di lightbox ---------- */
  function initLightboxNav() {
    var lb = document.getElementById('lightbox');
    if (!lb || typeof window.openMediaLightbox !== 'function') return;

    var items = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
    var idx = -1;
    var origOpen = window.openMediaLightbox;
    var typeOf = function (el) { return el.classList.contains('video-item') ? 'video' : 'image'; };

    var count = document.createElement('div');
    count.className = 'lb-count';
    lb.appendChild(count);

    document.addEventListener('cms:gallery', function () { items = Array.prototype.slice.call(document.querySelectorAll('.gallery-item')); });

    var update = function () { count.textContent = (idx + 1) + ' / ' + items.length; };

    function mkBtn(cls, label, aria, fn) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lb-nav ' + cls;
      b.textContent = label;
      b.setAttribute('aria-label', aria);
      b.addEventListener('click', function (e) { e.stopPropagation(); fn(); });
      lb.appendChild(b);
    }

    function go(d) {
      if (!lb.classList.contains('active') || idx < 0) return;
      var n = (idx + d + items.length) % items.length;
      var el = items[n];
      var keep = false;
      try { keep = !!wasAudioPlayingBeforeVideo; } catch (e) {}
      idx = n;
      update();
      origOpen(el, typeOf(el));
      /* pertahankan status "musik perlu dilanjutkan setelah video ditutup" */
      try { if (keep) wasAudioPlayingBeforeVideo = true; } catch (e) {}
    }

    window.openMediaLightbox = function (el) {
      idx = items.indexOf(el);
      update();
      return origOpen.apply(this, arguments);
    };

    mkBtn('lb-prev', '‹', 'Sebelumnya', function () { go(-1); });
    mkBtn('lb-next', '›', 'Berikutnya', function () { go(1); });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('active')) return;
      if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Escape' && typeof closeLightbox === 'function') closeLightbox();
    });

    var sx = 0, sy = 0;
    lb.addEventListener('touchstart', function (e) {
      sx = e.changedTouches[0].clientX;
      sy = e.changedTouches[0].clientY;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- 5. Polaroid 3D + kejutan ketuk 5x ---------- */
  function initPolaroid() {
    var av = document.querySelector('.avatar-container');
    if (!av) return;

    if (!reduce && window.matchMedia('(hover: hover)').matches) {
      var queued = false, px = 0, py = 0;
      av.addEventListener('pointermove', function (e) {
        px = e.clientX; py = e.clientY;
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          var r = av.getBoundingClientRect();
          var x = (px - r.left) / r.width - 0.5;
          var y = (py - r.top) / r.height - 0.5;
          av.style.setProperty('--ry', (x * 18).toFixed(1) + 'deg');
          av.style.setProperty('--rx', (-y * 18).toFixed(1) + 'deg');
        });
      });
      av.addEventListener('pointerleave', function () {
        av.style.setProperty('--ry', '0deg');
        av.style.setProperty('--rx', '0deg');
      });
    }

    var taps = 0, timer = null;
    av.addEventListener('click', function () {
      taps++;
      clearTimeout(timer);
      timer = setTimeout(function () { taps = 0; }, 2500);
      if (taps >= 5) {
        taps = 0;
        if (typeof confetti !== 'function') return;
        var opts = {
          particleCount: 90, spread: 100, startVelocity: 45, origin: { y: 0.55 },
          colors: ['#cc6b83', '#e396aa', '#ffffff']
        };
        try {
          opts.shapes = [confetti.shapeFromText({ text: '💗', scalar: 2 }), confetti.shapeFromText({ text: '🌸', scalar: 2 })];
          opts.scalar = 2;
        } catch (e) {}
        confetti(opts);
        if (navigator.vibrate) navigator.vibrate([30, 40, 30, 40, 60]);
      }
    });
  }

  /* ---------- 6. Getar HP ---------- */
  function initHaptics() {
    if (!navigator.vibrate) return;
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.num-btn')) navigator.vibrate(8);
    });
    var card = document.querySelector('.app-card');
    if (card && document.querySelector('.pass-form') && window.MutationObserver) {
      new MutationObserver(function () {
        if (card.classList.contains('shake')) navigator.vibrate([70, 40, 70]);
      }).observe(card, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ---------- 7. Muncul halus saat di-scroll ---------- */
  function initReveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll('.gallery-item, .reply-box, .spotify-embed-card');
    if (!els.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.style.transitionDelay = ((el._i % 6) * 70) + 'ms';
        el.classList.add('rv-in');
        /* lepas kelas setelah selesai supaya efek hover tidak ikut lambat */
        setTimeout(function () {
          el.classList.remove('rv', 'rv-in');
          el.style.transitionDelay = '';
        }, 1000);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    Array.prototype.forEach.call(els, function (el, i) {
      el._i = i;
      el.classList.add('rv');
      io.observe(el);
    });
  }

  ready(function () {
    initPetals();
    initReveal();
    initEnvelope();
    initPlayer();
    initLightboxNav();
    initPolaroid();
    initHaptics();
  });
})();


/* ============ UPGRADE: animasi tambahan ============ */
/* =========================================================
   UPGRADE.JS — animasi tambahan (file baru, tidak mengubah script.js)
   Semua aman dilewati bila elemen tidak ada.
   1. Blob melayang + sorotan kursor     5. Ripple & tombol magnet
   2. Bar progres scroll                 6. Hati saat klik
   3. Judul muncul kata demi kata        7. Angka countdown berganti halus
   4. Transisi halaman                   8. Statistik kenangan
   ========================================================= */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lite = document.documentElement.classList.contains('lite');
  var hover = window.matchMedia && matchMedia('(hover: hover)').matches;
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var ready = function (fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); };
  var add = function (tag, cls) { var e = document.createElement(tag); e.className = cls; document.body.appendChild(e); return e; };

  function blobsAndGlow() {
    if (reduce || lite) return;
    if (!hover) return;
    var g = add('div', 'fx-glow'), x = 0, y = 0, q = false;
    window.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY; g.classList.add('on');
      if (q) return; q = true;
      requestAnimationFrame(function () { q = false; g.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; });
    }, { passive: true });
    document.addEventListener('pointerleave', function () { g.classList.remove('on'); });
  }

  function progress() {
    var bar = add('div', 'fx-progress'), q = false;
    function upd() {
      q = false;
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    }
    window.addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(upd); } }, { passive: true });
  }

  /* kata demi kata; teks di dalam <i> (gradien) dibiarkan agar efek warnanya aman */
  function splitTitle() {
    if (reduce) return;
    var h = document.querySelector('.app-card h1.title-serif');
    if (!h) return;
    var n = 0;
    Array.prototype.slice.call(h.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span');
        s.className = 'w-in'; s.style.setProperty('--i', n++); s.textContent = part;
        frag.appendChild(s);
      });
      h.replaceChild(frag, node);
    });
  }

  function pageTransition() {
    var veil = add('div', 'fx-veil');
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href)) return;
      e.preventDefault();
      veil.classList.add('on');
      setTimeout(function () { location.href = href; }, reduce ? 0 : 320);
    });
    window.addEventListener('pageshow', function () { veil.classList.remove('on'); });
  }

  function ripple() {
    document.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest('.btn-primary, .nav-btn, .icon-btn, .play-btn-circle');
      if (!t || t.disabled) return;
      var r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
      var s = document.createElement('span');
      s.className = 'fx-ripple';
      s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
      t.appendChild(s);
      setTimeout(function () { s.remove(); }, 700);
    });
  }

  function magnet() {
    if (reduce || !hover) return;
    document.querySelectorAll('.btn-primary:not(.is-locked), .top-nav-fixed .nav-btn').forEach(function (b) {
      b.classList.add('fx-mag');
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .22).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  function clickHearts() {
    if (reduce || lite) return;
    var last = 0;
    document.addEventListener('pointerdown', function (e) {
      var now = Date.now();
      if (now - last < 160 || (e.target.closest && e.target.closest('input, textarea, video, .wishes-card'))) return;
      last = now;
      for (var i = 0; i < 5; i++) {
        var h = document.createElement('span');
        h.className = 'fx-heart'; h.textContent = '♥';
        h.style.left = e.clientX + 'px'; h.style.top = e.clientY + 'px';
        h.style.fontSize = rand(11, 22).toFixed(0) + 'px';
        h.style.setProperty('--x', rand(-60, 60).toFixed(0) + 'px');
        h.style.setProperty('--y', rand(-110, -40).toFixed(0) + 'px');
        h.style.setProperty('--r', rand(-40, 40).toFixed(0) + 'deg');
        h.style.setProperty('--d', rand(.8, 1.3).toFixed(2) + 's');
        document.body.appendChild(h);
        setTimeout(function (el) { el.remove(); }.bind(null, h), 1400);
      }
    });
  }

  function countdownTick() {
    if (!window.MutationObserver) return;
    ['seconds', 'minutes', 'hours', 'days'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      new MutationObserver(function () {
        el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  function memStats() {
    var sub = document.querySelector('.memory-card-wide p.subtitle');
    if (!sub) return;
    var wrap = document.createElement('div');
    wrap.className = 'mem-stats';
    sub.insertAdjacentElement('afterend', wrap);
    function upd() {
      var all = document.querySelectorAll('.gallery-item').length, vv = document.querySelectorAll('.gallery-item.video-item').length;
      wrap.innerHTML = '<span>' + (all - vv) + ' foto</span><span>' + vv + ' video</span>';
    }
    upd();
    document.addEventListener('cms:gallery', upd);
    document.addEventListener('cms:folders', upd);
  }

  /* video hanya dimuat saat mendekati layar (hemat data & CPU) */
  function lazyVideos() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var v = en.target; io.unobserve(v);
        v.preload = 'metadata'; v.src = v.dataset.src + '#t=0.1';
      });
    }, { rootMargin: '300px' });
    function scan() {
      document.querySelectorAll('.gallery-item video').forEach(function (v) {
        var s = v.getAttribute('src');
        if (v.dataset.lz || !s) return;
        v.dataset.lz = '1'; v.dataset.src = s; v.removeAttribute('src'); v.preload = 'none'; io.observe(v);
      });
    }
    scan();
    document.addEventListener('cms:gallery', scan);
  }

  /* stiker kecil di sekitar foto */
  function stickers() {
    var av = document.querySelector('.avatar-container');
    if (av) av.insertAdjacentHTML('beforeend', '<i class="stk s1" aria-hidden="true">Happy<br>Birthday</i><i class="stk s2" aria-hidden="true">♥</i><i class="stk s3" aria-hidden="true">✿</i>');
  }

  ready(function () {
    lazyVideos(); stickers(); blobsAndGlow(); progress(); splitTitle(); pageTransition();
    ripple(); magnet(); clickHearts(); countdownTick(); memStats();
  });
})();


/* ============ LINIMASA CERITA (memories.html) ============ */
/* Tulis satu kalimat per bulan di sini, di antara tanda kutip. Kosong = tidak tampil. */
var CERITA = {
  '2024-12': '',
  '2025-02': '',
  '2025-06': '',
  '2025-07': '',
  'z': ''
};
var BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
(function () {
  'use strict';
  function init() {
    var grid = document.getElementById('all-grid');
    if (!grid) return;
    function load() {
      var all = [];
      normalizeGallery(window.CMS && window.CMS.config).forEach(function (f) { all = all.concat(f.items); });
      grid.textContent = '';
      if (!all.length) grid.textContent = 'Belum ada foto atau video. Tambahkan lewat panel Admin.';
      /* tanggal dibaca dari nama file; yang tidak bertanggal ditaruh paling akhir */
      var key = function (u) {
        var m = u.split('/').pop().match(/(?:^|\D)(20\d\d)-?(0[1-9]|1[0-2])-?(0[1-9]|[12]\d|3[01])/);
        return m ? m[1] + '-' + m[2] : 'z';
      };
      var groups = {};
      all.forEach(function (it) { var k = key(it.url); (groups[k] = groups[k] || []).push(it); });
      var i = 0;
      Object.keys(groups).sort().forEach(function (k) {
        var sec = document.createElement('section'); sec.className = 'story';
        var h = document.createElement('h2');
        h.textContent = k === 'z' ? 'Momen lainnya' : BULAN[+k.slice(5) - 1] + ' ' + k.slice(0, 4);
        sec.appendChild(h);
        if (CERITA[k]) { var p = document.createElement('p'); p.textContent = CERITA[k]; sec.appendChild(p); }
        var box = document.createElement('div'); box.className = 'story-media';
        sec.appendChild(box); grid.appendChild(sec);
        groups[k].forEach(function (it) { add(box, it, i++); });
      });
      document.dispatchEvent(new CustomEvent('cms:gallery'));
    }
    function add(box, it, i) {
        var vid = it.type === 'video';
        var d = document.createElement('div');
        d.className = 'gallery-item' + (vid ? ' video-item' : '');
        d.tabIndex = 0;
        d.setAttribute('role', 'button');
        d.dataset.caption = it.caption;
        var el = document.createElement(vid ? 'video' : 'img');
        if (vid) { el.muted = true; el.preload = 'metadata'; el.setAttribute('playsinline', ''); }
        else { el.alt = it.caption || 'Foto ' + (i + 1); el.loading = 'lazy'; el.decoding = 'async'; }
        el.src = it.url;
        d.appendChild(el);
        if (it.caption) { var c = document.createElement('div'); c.className = 'gallery-caption'; c.textContent = it.caption; d.appendChild(c); }
        d.addEventListener('click', function () { window.openMediaLightbox(d, vid ? 'video' : 'image'); });
        d.addEventListener('keydown', function (e) { if (e.key === 'Enter') d.click(); });
        box.appendChild(d);
    }
    load();
    document.addEventListener('cms:folders-data', load);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();


/* ============ ADMIN ============ */
/* =========================================================
   ADMIN — panel pengaturan di dalam index.html
   (Firebase Auth + Firestore + Storage). Data: dokumen site/config.
   Nilai awal dibaca langsung dari halaman yang sedang terbuka,
   bukan lewat fetch(), supaya tetap jalan saat dibuka dari file://
   ========================================================= */
async function initAdmin() {

const SALT = 'bday-chelsa::';
const TONES = [['rose', 'Rose'], ['peach', 'Peach'], ['lilac', 'Lilac'], ['sky', 'Sky'], ['mint', 'Mint']];
const SIZES = [['normal', 'Kotak'], ['wide', 'Lebar'], ['tall', 'Tinggi'], ['big', 'Besar']];
const TITLES = {
  wishes: ['Kata-kata', 'Surat dan teks sambutan di halaman utama.'],
  music:  ['Lagu latar', 'Musik yang diputar di semua halaman.'],
  photo:  ['Foto utama', 'Foto di kartu ulang tahun dan animasi pembuka.'],
  gal:    ['Gallery', 'Atur folder, judul folder, dan judul tiap foto atau video.'],
  pl:     ['Playlist', 'Playlist, album, atau lagu dari Spotify.'],
  pass:   ['Password', 'Ganti password untuk Chelsa dan untuk dev.']
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isVideo = (u) => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u || '');
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

const IC = {
  up:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14l6-6 6 6"/></svg>',
  down:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10l6 6 6-6"/></svg>',
  del:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
  chev:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  folder:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.5.7L12 7h6.5A2.5 2.5 0 0 1 21 9.5v8A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/></svg>',
  play:  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>',
  plus:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  up2:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5M7 10l5-5 5 5M5 19h14"/></svg>'
};

const cc = window.FIREBASE_CONFIG;
if (cc && cc.databaseURL && cc.databaseURL.startsWith('ISI')) {
  $('#login-msg').textContent = 'Isi databaseURL di FIREBASE_CONFIG (script.js) dulu.';
  $('#login-btn').disabled = true;
  return;
}
if (!cc || !cc.apiKey || cc.apiKey.startsWith('ISI')) {
  $('#login-msg').textContent = 'Isi dulu konfigurasi Firebase di script.js.';
  $('#login-btn').disabled = true;
  return;
}
const B = 'https://www.gstatic.com/firebasejs/10.12.2/';
const [{ initializeApp }, { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut }, { getDatabase, ref: dbRef, get: dbGet, update: dbUpdate }, { getStorage, ref, uploadBytesResumable, getDownloadURL }] =
  await Promise.all(['app', 'auth', 'database', 'storage'].map((n) => import(B + 'firebase-' + n + '.js')));
const app = initializeApp(cc, 'admin');
const auth = getAuth(app), db = getDatabase(app), storage = getStorage(app);
const cfgRef = dbRef(db, 'site/config');

let cfg = {};
let gal = [];
let lists = [];

/* ---------------- util UI ---------------- */
function toast(msg, bad, ms) {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (bad ? ' bad' : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = 'toast'), ms || (bad ? 9000 : 3400));
}

function markDirty(id, on = true) {
  const p = $('#p-' + id); if (!p) return;
  p.classList.toggle('dirty', on);
  const t = $('.tab[data-tab="' + id + '"]'); if (t) t.classList.toggle('dirty', on);
  const s = $('.sv-state', p); if (s) s.textContent = on ? 'Ada perubahan yang belum disimpan' : 'Semua sudah tersimpan';
}

async function save(part, label, id) {
  const btn = id ? $('.sv-btn', $('#p-' + id)) : null;
  if (btn) { btn.disabled = true; btn.classList.add('busy'); }
  try {
    await dbUpdate(cfgRef, { ...part, updatedAt: Date.now() });
    cfg = { ...cfg, ...part };
    if (id) markDirty(id, false);
    toast((label || 'Pengaturan') + ' tersimpan. Website langsung memakai data baru.');
    return true;
  } catch (e) {
    console.error('Simpan gagal:', e);
    toast('Gagal menyimpan (' + (e.code || e.message) + ')' + (/permission/i.test((e.code || '') + (e.message || '')) ? '. Aturan Realtime Database menolak tulis. Cek Rules (".write": "auth != null") dan pastikan kamu sudah login.' : ''), true);
    return false;
  } finally {
    if (btn) { btn.disabled = false; btn.classList.remove('busy'); }
  }
}

function uploadCloudinary(file, folder) {
  const c = window.CLOUDINARY_CONFIG;
  const st = $('#upload-state');
  return new Promise((res, rej) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', c.uploadPreset);
    fd.append('folder', 'birthdaychelsa/' + folder);
    const x = new XMLHttpRequest();
    x.open('POST', 'https://api.cloudinary.com/v1_1/' + c.cloudName + '/auto/upload');
    x.upload.onprogress = (e) => {
      if (!e.lengthComputable) return;
      st.textContent = 'Mengunggah ' + file.name + ' ' + Math.round(e.loaded / e.total * 100) + '%'; st.classList.add('on');
    };
    x.onerror = () => { st.textContent = ''; st.classList.remove('on'); rej({ code: 'cloudinary/network', message: 'Koneksi gagal' }); };
    x.onload = () => {
      st.textContent = ''; st.classList.remove('on');
      let j = {}; try { j = JSON.parse(x.responseText); } catch (e) {}
      if (x.status >= 200 && x.status < 300 && j.secure_url) res(j.secure_url);
      else rej({ code: 'cloudinary/' + x.status, message: (j.error && j.error.message) || 'Unggah ditolak' });
    };
    x.send(fd);
  });
}

async function upload(file, folder) {
  const cl = window.CLOUDINARY_CONFIG;
  if (cl && cl.cloudName && cl.uploadPreset && !cl.cloudName.startsWith('ISI')) return uploadCloudinary(file, folder);
  const clean = file.name.replace(/[^\w.\-]+/g, '_');
  const r = ref(storage, folder + '/' + Date.now() + '-' + clean);
  const task = uploadBytesResumable(r, file, { contentType: file.type });
  return new Promise((res, rej) => {
    task.on('state_changed',
      (s) => { $('#upload-state').textContent = 'Mengunggah ' + file.name + ' ' + Math.round(s.bytesTransferred / s.totalBytes * 100) + '%'; $('#upload-state').classList.add('on'); },
      (e) => { $('#upload-state').textContent = ''; $('#upload-state').classList.remove('on'); rej(e); },
      async () => { $('#upload-state').textContent = ''; $('#upload-state').classList.remove('on'); res(await getDownloadURL(task.snapshot.ref)); });
  });
}
function uploadHelp(e) {
  const c = (e && e.code) || '';
  if (c.startsWith('cloudinary/')) return 'Cloudinary: ' + ((e && e.message) || c) + '. Cek Cloud name, nama upload preset (harus mode Unsigned), dan ukuran file (maks 10 MB foto, 100 MB video/lagu di paket gratis).';
  if (c === 'storage/unauthorized') return 'Ditolak aturan Storage. Buka Firebase > Storage > Rules, izinkan write untuk user yang login.';
  if (c === 'storage/unauthenticated') return 'Belum login. Keluar lalu masuk lagi di panel admin.';
  if (c === 'storage/bucket-not-found' || c === 'storage/project-not-found') return 'Bucket Storage belum dibuat. Buka Firebase > Storage > Get started.';
  if (c === 'storage/retry-limit-exceeded' || c === 'storage/unknown' || c === 'storage/canceled') return 'Koneksi terputus, atau Storage belum aktif (project paket Spark baru bisa butuh Blaze).';
  if (c === 'storage/quota-exceeded') return 'Kuota Storage habis.';
  return (e && e.message) || 'Tidak diketahui';
}
async function safeUpload(file, folder) {
  try { return await upload(file, folder); }
  catch (e) {
    console.error('Unggah gagal:', e);
    toast('Unggah GAGAL: ' + file.name + ' (' + (e.code || 'error') + '). ' + uploadHelp(e), true, 12000);
    return null;
  }
}

async function hashPassword(p) {
  if (!(window.crypto && crypto.subtle)) throw new Error('Butuh HTTPS atau localhost');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + String(p || '').trim().toLowerCase()));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ---------------- login ---------------- */
$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#login-msg').textContent = ''; $('#login-btn').disabled = true;
  try { await signInWithEmailAndPassword(auth, $('#login-email').value.trim(), $('#login-pass').value); }
  catch (err) { $('#login-msg').textContent = 'Email atau password salah.'; }
  $('#login-btn').disabled = false;
});
$$('#adm [data-adm="logout"]').forEach((b) => b.addEventListener('click', () => signOut(auth)));

onAuthStateChanged(auth, async (user) => {
  $('#login-view').hidden = !!user; $('#app-view').hidden = !user;
  if (!user) return;
  $('#who').textContent = user.email || '';
  $('#who-av').textContent = ((user.email || 'A')[0] || 'A').toUpperCase();
  try { const s = await dbGet(cfgRef); cfg = s.exists() ? s.val() : {}; }
  catch (e) { cfg = {}; toast('Tidak bisa membaca data: ' + (e.code || e.message), true); }
  await fillAll();
});

/* ---------------- tab ---------------- */
function openTab(name) {
  $$('.tab').forEach((x) => { const on = x.dataset.tab === name; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
  $$('.panel').forEach((p) => { const on = p.id === 'p-' + name; p.hidden = !on; });
  const t = TITLES[name] || [name, ''];
  $('#adm-title').textContent = t[0]; $('#adm-sub').textContent = t[1];
  const m = $('.adm-main'); if (m) m.scrollTop = 0;
}
$$('.tab').forEach((b) => b.addEventListener('click', () => openTab(b.dataset.tab)));

/* tandai "belum disimpan" saat ada ketikan */
$('#app-view').addEventListener('input', (e) => {
  const p = e.target.closest && e.target.closest('.panel'); if (!p) return;
  if (e.target.type === 'file') return;
  markDirty(p.id.slice(2));
});

/* ---------------- isi awal ---------------- */
function pageDefault(sel, attr) {
  const el = document.querySelector(sel);
  if (!el) return '';
  return attr ? (el.getAttribute(attr) || '') : (el.textContent || '');
}

async function fillAll() {
  /* Ucapan: kalau belum pernah disimpan, ambil teks yang sedang tampil di halaman ini.
     (fetch('index.html') GAGAL saat dibuka dari file://, itu penyebab kolom sempat kosong.) */
  let wishes = cfg.wishes;
  if (!wishes) {
    wishes = pageDefault('.wishes-card p').replace(/\s*\n\s*/g, ' ').trim();
    if (!wishes) {
      try {
        const t = await (await fetch('index.html', { cache: 'no-store' })).text();
        const p = new DOMParser().parseFromString(t, 'text/html').querySelector('.wishes-card p');
        wishes = p ? p.textContent.replace(/\s*\n\s*/g, ' ').trim() : '';
      } catch (e) { wishes = ''; }
    }
  }
  $('#wishes').value = wishes || '';
  $('#subtitle').value = cfg.subtitle ?? (pageDefault('.app-card > p.subtitle').trim() || 'Dibacaaa yaaaaaa!!!');
  countWishes();

  const m = cfg.music || {};
  $('#m-url').value = m.url || pageDefault('#bg-audio', 'src') || 'justthewayyouare.mp3';
  $('#m-title').value = m.title || pageDefault('.track-title').trim();
  $('#m-artist').value = m.artist || pageDefault('.track-artist').trim();
  $('#m-prev').src = $('#m-url').value;

  $('#photo-url').value = cfg.photoUrl || pageDefault('.avatar-img', 'src') || 'joee.png';
  $('#photo-prev').src = $('#photo-url').value;

  gal = normalizeGallery(cfg).map((f, i) => ({ ...f, _open: i === 0 }));
  renderGal();

  lists = (Array.isArray(cfg.playlists) && cfg.playlists.length ? cfg.playlists : [{ type: 'playlist', id: '2IpBaEcc2hZHxP75Ym9AR4' }]).map((x) => ({ ...x }));
  renderLists();

  $$('.panel').forEach((p) => markDirty(p.id.slice(2), false));
  openTab($('.tab.on') ? $('.tab.on').dataset.tab : 'wishes');
}

/* ---------------- ucapan ---------------- */
function countWishes() {
  const v = $('#wishes').value;
  $('#wishes-count').textContent = v.length.toLocaleString('id-ID') + ' karakter';
}
$('#wishes').addEventListener('input', countWishes);
$('#save-wishes').addEventListener('click', () => save({ wishes: $('#wishes').value.trim(), subtitle: $('#subtitle').value.trim() }, 'Kata-kata', 'wishes'));

/* ---------------- musik ---------------- */
$('#m-url').addEventListener('change', () => ($('#m-prev').src = $('#m-url').value));
$('#save-music').addEventListener('click', () => {
  const url = $('#m-url').value.trim();
  if (!url) return toast('Isi URL atau path lagu dulu.', true);
  save({ music: { url, title: $('#m-title').value.trim(), artist: $('#m-artist').value.trim() } }, 'Lagu', 'music');
});

/* ---------------- foto ---------------- */
$('#photo-url').addEventListener('change', () => ($('#photo-prev').src = $('#photo-url').value));
$('#save-photo').addEventListener('click', () => {
  const u = $('#photo-url').value.trim();
  if (!u) return toast('Isi URL atau path foto dulu.', true);
  save({ photoUrl: u }, 'Foto', 'photo');
});

/* ---------------- gallery (folder + isi) ---------------- */
function thumb(it) {
  return isVideo(it.url) || it.type === 'video'
    ? `<video src="${esc(it.url)}#t=0.1" muted preload="metadata"></video><span class="it-play">${IC.play}</span>`
    : `<img src="${esc(it.url)}" alt="" loading="lazy">`;
}

function renderGal() {
  const total = gal.reduce((n, f) => n + f.items.length, 0);
  $('#gal-count').textContent = gal.length + ' folder · ' + total + ' berkas';
  const opts = (cur) => gal.map((g, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>${esc(g.name || 'Folder ' + (i + 1))}</option>`).join('');

  $('#gal-list').innerHTML = gal.map((f, fi) => `
    <article class="gf${f._open ? ' open' : ''}" data-fi="${fi}" data-tone="${esc(f.tone || 'rose')}">
      <header class="gf-h">
        <button type="button" class="gf-ico" data-a="f-toggle" aria-label="Buka atau tutup folder">${IC.folder}</button>
        <input class="gf-name" data-f="name" value="${esc(f.name)}" placeholder="Nama folder" aria-label="Nama folder">
        <span class="gf-n">${f.items.length}</span>
        <div class="gf-act">
          <button type="button" class="mini" data-a="f-up" ${fi === 0 ? 'disabled' : ''} aria-label="Naikkan folder">${IC.up}</button>
          <button type="button" class="mini" data-a="f-down" ${fi === gal.length - 1 ? 'disabled' : ''} aria-label="Turunkan folder">${IC.down}</button>
          <button type="button" class="mini danger" data-a="f-del" aria-label="Hapus folder">${IC.del}</button>
          <button type="button" class="mini chev" data-a="f-toggle" aria-label="Buka atau tutup">${IC.chev}</button>
        </div>
      </header>
      <div class="gf-b">
        <label class="fld"><span>Deskripsi folder</span>
          <input type="text" data-f="desc" value="${esc(f.desc)}" placeholder="Keterangan singkat di bawah nama folder"></label>
        <div class="fld"><span>Warna folder</span>
          <div class="tones">${TONES.map(([v, l]) => `<button type="button" class="tone${(f.tone || 'rose') === v ? ' on' : ''}" data-a="tone" data-v="${v}" data-tone="${v}" aria-label="${l}" title="${l}"></button>`).join('')}</div></div>

        <div class="fld"><span>Tambah foto / video</span>
          <div class="add-row">
            <input type="text" class="gf-new" placeholder="Tempel URL atau path (mis. memories/1.jpg)">
            <button type="button" class="ab ghost" data-a="i-add">${IC.plus}<b>Tambah</b></button>
          </div></div>

        <div class="its">${f.items.map((it, ii) => `
          <div class="it" data-ii="${ii}">
            <div class="it-th">${thumb(it)}<em>${ii + 1}</em></div>
            <div class="it-f">
              <input type="text" data-f="caption" value="${esc(it.caption)}" placeholder="Judul foto (tampil di gallery)" aria-label="Judul foto">
              <input type="text" class="mono" data-f="url" value="${esc(it.url)}" placeholder="URL atau path" aria-label="URL">
              <div class="it-o">
                <select data-f="type" aria-label="Jenis"><option value="image"${it.type !== 'video' ? ' selected' : ''}>Foto</option><option value="video"${it.type === 'video' ? ' selected' : ''}>Video</option></select>
                <select data-f="size" aria-label="Ukuran">${SIZES.map(([v, l]) => `<option value="${v}"${(it.size || 'normal') === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
                <select data-f="move" aria-label="Pindah ke folder" title="Pindah ke folder"><option value="">Pindah ke…</option>${opts(-1)}</select>
                <span class="sp"></span>
                <button type="button" class="mini" data-a="i-up" ${ii === 0 ? 'disabled' : ''} aria-label="Naik">${IC.up}</button>
                <button type="button" class="mini" data-a="i-down" ${ii === f.items.length - 1 ? 'disabled' : ''} aria-label="Turun">${IC.down}</button>
                <button type="button" class="mini danger" data-a="i-del" aria-label="Hapus">${IC.del}</button>
              </div>
            </div>
          </div>`).join('') || '<p class="hint empty">Folder ini masih kosong. Tambahkan foto atau video di atas.</p>'}</div>
      </div>
    </article>`).join('') || '<p class="hint empty">Belum ada folder. Klik &ldquo;Folder baru&rdquo;.</p>';
}

const galBox = $('#gal-list');

galBox.addEventListener('input', (e) => {
  const t = e.target, fEl = t.closest('.gf'); if (!fEl || !t.dataset.f) return;
  const f = gal[+fEl.dataset.fi], iEl = t.closest('.it');
  if (iEl) {
    const it = f.items[+iEl.dataset.ii];
    if (t.dataset.f === 'move') return;
    it[t.dataset.f] = t.value;
    if (t.dataset.f === 'url' && isVideo(t.value)) it.type = 'video';
  } else {
    f[t.dataset.f] = t.value;
  }
});

galBox.addEventListener('change', (e) => {
  const t = e.target, fEl = t.closest('.gf'); if (!fEl) return;
  const f = gal[+fEl.dataset.fi], iEl = t.closest('.it');

  if (!iEl) { if (t.dataset.f === 'name') { renderGal(); } return; }

  const ii = +iEl.dataset.ii;
  if (t.dataset.f === 'move' && t.value !== '') {
    const to = gal[+t.value]; if (!to || to === f) return;
    to.items.push(f.items.splice(ii, 1)[0]); to._open = true;
    markDirty('gal'); renderGal(); toast('Dipindah ke “' + (to.name || 'folder') + '”.');
  } else if (t.dataset.f === 'url' || t.dataset.f === 'type') {
    renderGal();
  }
});

galBox.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const fEl = b.closest('.gf'), fi = +fEl.dataset.fi, f = gal[fi], iEl = b.closest('.it'), ii = iEl ? +iEl.dataset.ii : -1;
  const swap = (arr, i, j) => { [arr[i], arr[j]] = [arr[j], arr[i]]; };
  const a = b.dataset.a;

  if (a === 'f-toggle') { f._open = !f._open; renderGal(); return; }
  if (a === 'tone') { f.tone = b.dataset.v; markDirty('gal'); renderGal(); return; }
  if (a === 'f-up' && fi > 0) swap(gal, fi, fi - 1);
  else if (a === 'f-down' && fi < gal.length - 1) swap(gal, fi, fi + 1);
  else if (a === 'f-del') {
    if (!confirm('Hapus folder “' + (f.name || 'tanpa nama') + '” beserta ' + f.items.length + ' berkas di dalamnya dari daftar?')) return;
    gal.splice(fi, 1);
  }
  else if (a === 'i-up' && ii > 0) swap(f.items, ii, ii - 1);
  else if (a === 'i-down' && ii < f.items.length - 1) swap(f.items, ii, ii + 1);
  else if (a === 'i-del') { if (!confirm('Hapus berkas ini dari folder?')) return; f.items.splice(ii, 1); }
  else if (a === 'i-add') {
    const inp = $('.gf-new', fEl), u = inp.value.trim(); if (!u) { inp.focus(); return; }
    f.items.push({ url: u, type: isVideo(u) ? 'video' : 'image', size: 'normal', caption: '' });
  } else return;
  markDirty('gal'); renderGal();
});

async function uploadInto(f, files) {
  let ok = 0, fail = 0;
  for (const file of files) {
    const u = await safeUpload(file, 'gallery');
    if (!u) { fail++; continue; }
    ok++;
    f.items.push({ url: u, type: file.type.startsWith('video') ? 'video' : 'image', size: 'normal', caption: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') });
    renderGal();
  }
  if (ok) {
    markDirty('gal');
    const saved = await saveGallery();
    if (fail) toast(ok + ' berkas terunggah' + (saved ? ' & tersimpan' : '') + ', ' + fail + ' GAGAL (lihat pesan error / Console).', true, 12000);
  }
  /* kalau semua gagal, pesan error dari safeUpload dibiarkan tampil (tidak ditimpa) */
}

$('#gal-add').addEventListener('click', () => {
  gal.forEach((g) => (g._open = false));
  gal.unshift({ id: uid(), name: 'Folder baru', desc: '', tone: TONES[gal.length % TONES.length][0], items: [], _open: true });
  markDirty('gal'); renderGal();
  const n = $('.gf .gf-name'); if (n) { n.focus(); n.select(); }
});
$('#gal-expand').addEventListener('click', () => {
  const any = gal.some((g) => !g._open); gal.forEach((g) => (g._open = any)); renderGal();
  $('#gal-expand b').textContent = any ? 'Tutup semua' : 'Buka semua';
});
$('#gal-reset').addEventListener('click', () => {
  if (!confirm('Kembalikan gallery ke folder bawaan? Perubahanmu yang belum disimpan akan hilang.')) return;
  gal = normalizeGallery({}).map((f, i) => ({ ...clone(f), _open: i === 0 })); markDirty('gal'); renderGal();
});
function saveGallery() {
  const folders = gal.map((f, i) => ({
    id: f.id || uid(),
    name: (f.name || '').trim() || 'Folder ' + (i + 1),
    desc: (f.desc || '').trim(),
    tone: f.tone || 'rose',
    items: f.items.filter((x) => x.url && x.url.trim()).map((x) => ({
      url: x.url.trim(), type: x.type === 'video' ? 'video' : 'image', size: x.size || 'normal', caption: (x.caption || '').trim()
    }))
  }));
  if (!folders.length) { toast('Minimal satu folder.', true); return Promise.resolve(false); }
  return save({ folders }, 'Gallery', 'gal');
}
$('#save-gal').addEventListener('click', saveGallery);

/* ---------------- playlist ---------------- */
function parseSpotify(v) {
  const m = String(v).match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist|episode|show)\/([A-Za-z0-9]+)/);
  if (m) return { type: m[1], id: m[2] };
  if (/^[A-Za-z0-9]{16,}$/.test(v.trim())) return { type: 'playlist', id: v.trim() };
  return null;
}
function renderLists() {
  $('#pl-list').innerHTML = lists.map((x, i) => `<div class="pl-row"><span class="chip">${esc(x.type)}</span><code>${esc(x.id)}</code><button type="button" class="mini danger" data-i="${i}" aria-label="Hapus">${IC.del}</button></div>`).join('') || '<p class="hint empty">Belum ada playlist.</p>';
}
$('#pl-list').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; lists.splice(+b.dataset.i, 1); markDirty('pl'); renderLists(); });
$('#pl-add').addEventListener('click', () => {
  const p = parseSpotify($('#pl-new').value);
  if (!p) return toast('Tempel link Spotify (playlist/album/lagu) yang valid.', true);
  lists.push(p); $('#pl-new').value = ''; markDirty('pl'); renderLists();
});
$('#save-pl').addEventListener('click', () => { if (!lists.length) return toast('Minimal satu playlist.', true); save({ playlists: lists }, 'Playlist', 'pl'); });

/* ---------------- password ---------------- */
$('#save-pass').addEventListener('click', async () => {
  const u = $('#pw-user').value, d = $('#pw-dev').value;
  if (!u && !d) return toast('Isi salah satu password baru.', true);
  if ((u && u.trim().length < 4) || (d && d.trim().length < 4)) return toast('Password minimal 4 karakter.', true);
  try {
    const part = {};
    if (u) part.userPassHash = await hashPassword(u);
    if (d) part.devPassHash = await hashPassword(d);
    if (await save(part, 'Password', 'pass')) { $('#pw-user').value = ''; $('#pw-dev').value = ''; }
  } catch (e) { toast(e.message, true); }
});

}

/* ---- panel admin di dalam index.html ---- */
var admInit = false;
window.openAdmin = function () {
  var o = document.getElementById('adm'); if (!o) return;
  o.hidden = false; document.body.style.overflow = 'hidden';
  if (!admInit) { admInit = true; initAdmin(); }
};
window.closeAdmin = function () {
  var o = document.getElementById('adm'); if (!o) return;
  if (o.querySelector('.panel.dirty') && !confirm('Ada perubahan yang belum disimpan. Tutup panel admin?')) return;
  o.hidden = true;
  document.body.style.overflow = '';
};
document.addEventListener('DOMContentLoaded', function () {
  var b = document.getElementById('adm-btn'); if (!b) return;
  if (BirthdayGate.isDev() || location.hash === '#admin') b.hidden = false;
  Array.prototype.forEach.call(document.querySelectorAll('#adm [data-adm="close"]'), function (x) { x.addEventListener('click', closeAdmin); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.getElementById('adm').hidden) closeAdmin(); });
  if (location.hash === '#admin') openAdmin();
});


/* ============ ISLAND: popup kaca, ikon vektor, pemutar ============ */
/* =========================================================
   ISLAND.JS — lapisan perilaku "Dynamic Glass Island" (file baru)
   Tidak mengubah script.js. Aman bila elemen tidak ada.
   1. alert() bawaan browser -> popup island dalam halaman
   2. Emoji / simbol dekoratif -> ikon vektor
   3. Navigasi mengecil saat scroll
   4. Pemutar musik: equalizer + waktu (ketuk judul lagu)
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ready = function (fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  };

  var SVG = function (body, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + body + '</svg>';
  };
  var ICON = {
    message: SVG('<path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M8.5 11h7M8.5 14h4"/>'),
    info:    SVG('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6h.01"/>'),
    spark:   SVG('<path d="M12 3l2 5.6L19.6 10.6 14 12.6 12 18.2 10 12.6 4.4 10.6 10 8.6z"/><path d="M19 3v3M17.5 4.5h3"/>'),
    clock:   SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    chevron: SVG('<path d="M15 5l-7 7 7 7"/>')
  };

  /* ---------- 1. Popup island (pengganti alert) ---------- */
  var dlg = null, lastFocus = null, closeHook = null;

  function build() {
    dlg = document.createElement('div');
    dlg.className = 'isl-dlg';
    dlg.setAttribute('aria-hidden', 'true');
    dlg.innerHTML =
      '<div class="isl-pop" role="alertdialog" aria-modal="true" aria-labelledby="isl-t" aria-describedby="isl-m">' +
        '<div class="modal-icon" id="isl-i"></div>' +
        '<div><h3 id="isl-t"></h3><p id="isl-m"></p></div>' +
        '<button type="button" class="btn-primary" id="isl-ok">Oke, siap</button>' +
      '</div>';
    document.body.appendChild(dlg);

    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDialog(); });
    dlg.querySelector('#isl-ok').addEventListener('click', closeDialog);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dlg.classList.contains('on')) closeDialog();
    });
  }

  function openDialog(msg) {
    if (!dlg) build();
    var wantsText = /tulis|pesan/i.test(msg);
    dlg.querySelector('#isl-i').innerHTML = wantsText ? ICON.message : ICON.info;
    dlg.querySelector('#isl-t').textContent = wantsText ? 'Pesannya masih kosong' : 'Pemberitahuan';
    dlg.querySelector('#isl-m').textContent = msg;
    closeHook = wantsText ? function () {
      var ta = document.getElementById('user-message');
      if (!ta) return;
      ta.focus({ preventScroll: false });
      ta.classList.remove('isl-nudge'); void ta.offsetWidth; ta.classList.add('isl-nudge');
      setTimeout(function () { ta.classList.remove('isl-nudge'); }, 1400);
    } : null;

    lastFocus = document.activeElement;
    dlg.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () {
      dlg.classList.add('on');
      setTimeout(function () { var b = dlg.querySelector('#isl-ok'); if (b) b.focus({ preventScroll: true }); }, reduce ? 0 : 350);
    });
    if (navigator.vibrate) navigator.vibrate(12);
  }

  function closeDialog() {
    if (!dlg || !dlg.classList.contains('on')) return;
    dlg.classList.remove('on');
    dlg.setAttribute('aria-hidden', 'true');
    var hook = closeHook; closeHook = null;
    setTimeout(function () {
      if (hook) hook(); else if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    }, 120);
  }

  window.alert = function (msg) {
    var run = function () { openDialog(String(msg == null ? '' : msg)); };
    if (document.body) run(); else ready(run);
  };

  /* ---------- 2. Emoji & simbol -> ikon vektor ---------- */
  var EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

  /* pesan di halaman kunci (mis. "Isi password dulu yaa 🌸") */
  if (typeof window.setPassMsg === 'function') {
    var origMsg = window.setPassMsg;
    window.setPassMsg = function (t) { origMsg(t ? String(t).replace(EMOJI, '').trim() : t); };
  }

  function cleanGlyphs() {
    /* teks "▶ Video" / "▶ Putar Video" tanpa simbol */
    document.querySelectorAll('.video-badge, .gallery-overlay').forEach(function (el) {
      if (/▶/.test(el.textContent)) el.textContent = el.textContent.replace(/▶\s*/g, '');
    });
    /* tombol "← Kembali" -> ikon chevron */
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      var t = b.textContent.trim();
      if (/^(←|\u2190)/.test(t) && !b.querySelector('svg')) {
        b.innerHTML = ICON.chevron + '<span>' + t.replace(/^(←|\u2190)\s*/, '') + '</span>';
      }
    });
  }

  function swapModalIcons() {
    document.querySelectorAll('.modal-icon').forEach(function (el) {
      if (!el.querySelector('svg')) el.innerHTML = ICON.spark;
    });
    /* popup countdown: ikon hati inline -> ikon jam */
    var n = document.querySelector('.notice-modal-card > div:first-child');
    if (n && !n.classList.contains('modal-icon')) {
      n.removeAttribute('style');
      n.className = 'modal-icon';
      n.innerHTML = ICON.clock;
    }
  }

  /* ---------- 3. Navigasi mengecil saat scroll ---------- */
  function initCompact() {
    var on = false, q = false;
    function upd() {
      q = false;
      var s = (window.scrollY || document.documentElement.scrollTop) > 30;
      if (s !== on) { on = s; document.body.classList.toggle('isl-compact', s); }
    }
    window.addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- 4. Pemutar musik: equalizer + waktu ---------- */
  function fmt(s) {
    if (!isFinite(s)) return '0:00';
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function initPlayer() {
    var bar = document.querySelector('.audio-player-float');
    var audio = document.getElementById('bg-audio');
    if (!bar || !audio) return;

    var info = bar.querySelector('.track-info');
    var eq = document.createElement('span');
    eq.className = 'eq'; eq.setAttribute('aria-hidden', 'true');
    eq.innerHTML = '<i></i><i></i><i></i>';
    if (info) info.insertAdjacentElement('afterend', eq); else bar.appendChild(eq);

    var time = document.createElement('span');
    time.className = 'isl-time';
    time.textContent = '0:00 / 0:00';
    if (info) info.appendChild(time);

    var paint = function () { time.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration); };
    audio.addEventListener('timeupdate', function () { if (bar.classList.contains('open')) paint(); });

    if (info) {
      info.setAttribute('role', 'button');
      info.setAttribute('tabindex', '0');
      var toggle = function () { bar.classList.toggle('open'); paint(); };
      info.addEventListener('click', toggle);
      info.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    }
  }

  ready(function () {
    initCompact();
    swapModalIcons();
    cleanGlyphs();
    initPlayer();
    document.addEventListener('cms:gallery', cleanGlyphs);
  });
})();

/* ============ MOTION: animasi pegas ala React (tanpa library) ============ */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var spring = 'cubic-bezier(.34,1.4,.5,1)';
  function rise(el, delay) {
    if (!el.animate) return;
    el.animate([{ opacity: 0, translate: '0 28px', scale: '.96' }, { opacity: 1, translate: '0 0', scale: '1' }],
      { duration: 750, delay: delay, easing: spring, fill: 'backwards' });
  }
  var io = 'IntersectionObserver' in window && new IntersectionObserver(function (list) {
    var n = 0;
    list.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      rise(e.target, n++ * 60);
    });
  }, { rootMargin: '0px 0px -30px 0px' });
  function watch() {
    if (io) document.querySelectorAll('#all-grid .gallery-item').forEach(function (el) { io.observe(el); });
  }
  document.addEventListener('cms:gallery', watch);
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.app-card > *:not([hidden]):not(#all-grid):not(.wishes-card)').forEach(function (el, i) { rise(el, 80 + i * 80); });
    watch();
    /* sorotan kartu mengikuti kursor/jari */
    document.querySelectorAll('.app-card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  });
})();


/* ============ GSAP + THREE.JS (blok tambahan, boleh dihapus kapan saja) ============ */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  function load(path) {
    return new Promise(function (ok, fail) {
      var s = document.createElement('script');
      s.src = CDN + path; s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    });
  }

  /* garis linimasa tergambar mengikuti scroll */
  function timeline() {
    var css = document.createElement('style');
    css.textContent = '.story::before{transform-origin:top;transform:scaleY(var(--draw,1))}';
    document.head.appendChild(css);
    var made = [];
    function build() {
      made.forEach(function (t) { if (t.scrollTrigger) t.scrollTrigger.kill(); t.kill(); });
      made = [];
      document.querySelectorAll('.story').forEach(function (sec) {
        made.push(gsap.fromTo(sec, { '--draw': 0 }, { '--draw': 1, ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top 80%', end: 'bottom 70%', scrub: 0.6 } }));
        made.push(gsap.from(sec.querySelectorAll('h2, p'), { x: -24, opacity: 0, duration: 0.7, stagger: 0.12,
          ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 85%', once: true } }));
      });
      ScrollTrigger.refresh();
    }
    build();
    document.addEventListener('cms:gallery', build);
    /* tinggi halaman berubah setelah foto selesai dimuat */
    var wait;
    document.addEventListener('load', function () {
      clearTimeout(wait); wait = setTimeout(function () { ScrollTrigger.refresh(); }, 200);
    }, true);
  }

  /* hati 3D melayang */
  function hearts() {
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch (e) { return; }
    var el = renderer.domElement;
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:1;opacity:.4';
    document.body.appendChild(el);
    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    cam.position.z = 12;

    var s = new THREE.Shape();
    s.moveTo(0, -0.9);
    s.bezierCurveTo(-1.6, 0.2, -0.9, 1.3, 0, 0.5);
    s.bezierCurveTo(0.9, 1.3, 1.6, 0.2, 0, -0.9);
    var geo = new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 });
    geo.center();
    var mats = [0xf4a6b8, 0xe88aa0, 0xffc9d5].map(function (c) { return new THREE.MeshLambertMaterial({ color: c }); });
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    var sun = new THREE.DirectionalLight(0xffffff, 0.45);
    sun.position.set(3, 5, 8); scene.add(sun);

    var list = [];
    for (var i = 0; i < 16; i++) {
      var m = new THREE.Mesh(geo, mats[i % 3]);
      m.position.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 14, -Math.random() * 6);
      m.scale.setScalar(0.15 + Math.random() * 0.25);
      m.userData.v = 0.004 + Math.random() * 0.008;
      m.rotation.y = Math.random() * 6;
      scene.add(m); list.push(m);
    }
    function size() {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setSize(innerWidth, innerHeight);
      cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    }
    size(); addEventListener('resize', size);
    var mx = 0;
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; }, { passive: true });
    (function frame() {
      requestAnimationFrame(frame);
      list.forEach(function (m) {
        m.position.y += m.userData.v;
        m.rotation.y += m.userData.v;
        if (m.position.y > 8) m.position.y = -8;
      });
      cam.position.x += (mx * 1.5 - cam.position.x) * 0.04;
      renderer.render(scene, cam);
    })();
  }

  function start() {
    if (document.querySelector('#all-grid')) {
      load('gsap/3.12.5/gsap.min.js')
        .then(function () { return load('gsap/3.12.5/ScrollTrigger.min.js'); })
        .then(function () { gsap.registerPlugin(ScrollTrigger); timeline(); })
        .catch(function () {});
    }
    /* HP lemah dilewati supaya tetap lancar */
    if (!document.documentElement.classList.contains('lite')) {
      (window.THREE ? Promise.resolve() : load('three.js/r128/three.min.js')).then(hearts).catch(function () {});
    }
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();


/* ============ UI v2: menu bawah, paragraf surat, lompat bulan ============ */
(function () {
  'use strict';
  function init() {
    if (document.body.id !== 'main-body') return;
    document.body.classList.add('has-dock');
    var page = document.getElementById('you-stage') ? 3 : document.getElementById('all-grid') ? 1 : document.getElementById('playlists-container') ? 2 : 0;
    var nav = document.createElement('nav');
    nav.className = 'dock';
    [['index.html', 'Surat'], ['memories.html', 'Kenangan'], ['playlist.html', 'Playlist'], ['you.html', 'You!']].forEach(function (x, i) {
      var a = document.createElement('a');
      a.href = x[0]; a.textContent = x[1];
      if (i === page) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });
    if (!EMBED) document.body.appendChild(nav);

    /* surat panjang dibagi jadi paragraf pendek; kata-katanya tidak diubah */
    var p = document.querySelector('.wishes-card p');
    if (p) {
      var lines = p.textContent.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var out = [];
      for (var i = 0; i < lines.length; i += 4) out.push(lines.slice(i, i + 4).join(' '));
      p.textContent = out.join('\n\n');
    }

    var grid = document.getElementById('all-grid');
    if (!grid) return;
    var chips = document.createElement('div');
    chips.className = 'month-chips';
    grid.parentNode.insertBefore(chips, grid);
    function build() {
      chips.textContent = '';
      grid.querySelectorAll('.story').forEach(function (s) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = s.querySelector('h2').textContent;
        b.addEventListener('click', function () { s.scrollIntoView({ behavior: 'smooth' }); });
        chips.appendChild(b);
      });
    }
    build();
    document.addEventListener('cms:gallery', build);
  }
  /* jalan setelah galeri selesai dirender */
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();


/* ============ MUSIK: pemutar YouTube / Spotify ============ */
(function () {
  'use strict';
  /* TEMPEL LINK PLAYLIST YOUTUBE / YT MUSIC DI ANTARA TANDA KUTIP
     contoh: 'https://music.youtube.com/playlist?list=PLxxxxxxxx' */
  var YT_PLAYLIST = '';

  /* video YouTube harus tetap terlihat, jadi panel hanya dikecilkan (200x200) */
  function pemutarYouTube(btn, panel, id) {
    panel.classList.add('yt');
    var stop = document.createElement('button');
    stop.type = 'button'; stop.className = 'yt-stop'; stop.textContent = 'Matikan musik';
    function label(besar) {
      btn.setAttribute('aria-expanded', String(besar));
      btn.setAttribute('aria-label', besar ? 'Kecilkan pemutar' : 'Buka pemutar musik');
    }
    btn.addEventListener('click', function () {
      if (!panel.firstChild) {
        var f = document.createElement('iframe');
        f.title = 'Pemutar YouTube';
        f.allow = 'autoplay; encrypted-media';
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        /* mulai dari lagu yang ada di link (v=...), lalu lanjut ke playlist */
        var v = (YT_PLAYLIST.match(/[?&]v=([\w-]{11})/) || [])[1] || 'videoseries';
        f.src = 'https://www.youtube.com/embed/' + v + '?list=' + id + '&autoplay=1&playsinline=1&enablejsapi=1' +
          (location.protocol.indexOf('http') === 0 ? '&origin=' + encodeURIComponent(location.origin) : '');
        panel.appendChild(f); panel.appendChild(stop);
        lompatiYangDiblokir(f);
        panel.classList.add('on'); panel.classList.remove('mini');
        label(true);
        return;
      }
      label(!panel.classList.toggle('mini'));
    });
    /* lagu yang tidak bisa diputar dilewati (maksimal 5 kali berturut-turut) */
    function lompatiYangDiblokir(f) {
      function pasang() {
        var gagal = 0;
        if (!f.isConnected) return;
        new YT.Player(f, { events: {
          onError: function (e) { if (gagal++ < 5) setTimeout(function () { e.target.nextVideo(); }, 800); },
          onStateChange: function (e) { if (e.data === 1) gagal = 0; }
        } });
      }
      if (window.YT && window.YT.Player) return pasang();
      window.onYouTubeIframeAPIReady = pasang;
      if (!document.getElementById('yt-api')) {
        var t = document.createElement('script');
        t.id = 'yt-api'; t.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(t);
      }
    }
    stop.addEventListener('click', function () {
      panel.textContent = ''; panel.classList.remove('on', 'mini'); label(false);
    });
  }
  function init() {
    var old = document.querySelector('.audio-player-float');
    if (!old) return;
    var audio = document.getElementById('bg-audio');
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); audio.remove(); }
    old.remove();

    if (EMBED) return; /* pemutar hanya ada di halaman induk */

    var cfg = window.CMS && window.CMS.config;
    var pl = (cfg && cfg.playlists && cfg.playlists[0]) || { type: 'playlist', id: '2IpBaEcc2hZHxP75Ym9AR4' };

    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sp-btn'; btn.textContent = '♫ Pilih lagu';
    btn.setAttribute('aria-expanded', 'false');
    var panel = document.createElement('div');
    panel.className = 'sp-panel';
    document.body.appendChild(panel);
    document.body.appendChild(btn);

    /* pakai YouTube kalau link sudah diisi; kalau kosong tetap Spotify */
    var yt = (YT_PLAYLIST.match(/[?&]list=([\w-]+)/) || YT_PLAYLIST.match(/^([\w-]{12,})$/) || [])[1];
    if (yt) return pemutarYouTube(btn, panel, yt);

    btn.addEventListener('click', function () {
      /* dimuat saat pertama dibuka; setelah ditutup lagunya tetap jalan */
      if (!panel.firstChild) {
        var f = document.createElement('iframe');
        f.src = 'https://open.spotify.com/embed/' + encodeURIComponent(pl.type) + '/' + encodeURIComponent(pl.id);
        f.title = 'Pemutar Spotify';
        f.allow = 'autoplay; encrypted-media';
        panel.appendChild(f);
      }
      var open = panel.classList.toggle('on');
      btn.textContent = open ? 'Tutup' : '♫ Pilih lagu';
      btn.setAttribute('aria-expanded', String(open));
    });
  }
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();


/* ============ MUSIK TIDAK PUTUS: halaman lain dibuka di atas index.html ============ */
(function () {
  'use strict';
  var HALAMAN = /^(index|memories|playlist|you)\.html$/;

  /* tangkap klik menu lebih dulu daripada efek transisi halaman */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.ctrlKey || e.metaKey) return;
    var href = a.getAttribute('href');
    if (!HALAMAN.test(href)) return;
    if (EMBED) {
      e.preventDefault(); e.stopPropagation();
      parent.postMessage({ buka: href }, '*');
    } else if (document.querySelector('.wishes-card')) {
      e.preventDefault(); e.stopPropagation();
      if (href !== sekarang) { history.pushState({ hal: href }, ''); tampil(href); }
    }
  }, true);

  if (EMBED) {
    /* sembunyikan menu bawah saat foto/video dibuka penuh */
    document.addEventListener('DOMContentLoaded', function () {
      var lb = document.getElementById('lightbox');
      if (lb) new MutationObserver(function () {
        parent.postMessage({ penuh: lb.classList.contains('active') }, '*');
      }).observe(lb, { attributes: true, attributeFilter: ['class'] });
    });
    return;
  }

  var sekarang = 'index.html', bingkai = null;
  var css = document.createElement('style');
  css.textContent =
    '.shell{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1002;background:var(--bg-base)}' +
    'body.shell-open{overflow:hidden}' +
    'body.shell-open .dock{z-index:1003}' +
    'body.shell-open .sp-panel{z-index:1004}body.shell-open .sp-btn{z-index:1005}' +
    'body.shell-full .dock,body.shell-full .sp-btn,body.shell-full .sp-panel{display:none}';
  document.head.appendChild(css);

  function tampil(href) {
    sekarang = href;
    if (bingkai) { bingkai.remove(); bingkai = null; }
    document.body.classList.remove('shell-full');
    document.body.classList.toggle('shell-open', href !== 'index.html');
    if (href !== 'index.html') {
      bingkai = document.createElement('iframe');
      bingkai.className = 'shell';
      bingkai.title = 'Halaman';
      bingkai.allow = 'autoplay; encrypted-media; fullscreen';
      bingkai.src = href;
      document.body.appendChild(bingkai);
    }
    var menu = document.querySelectorAll('.dock a');
    Array.prototype.forEach.call(menu, function (a) {
      if (a.getAttribute('href') === href) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  addEventListener('popstate', function (e) {
    if (document.querySelector('.wishes-card')) tampil((e.state && e.state.hal) || 'index.html');
  });
  addEventListener('message', function (e) {
    if (!bingkai || e.source !== bingkai.contentWindow || !e.data) return;
    if (HALAMAN.test(e.data.buka)) { history.pushState({ hal: e.data.buka }, ''); tampil(e.data.buka); }
    if ('penuh' in e.data) document.body.classList.toggle('shell-full', !!e.data.penuh);
  });
})();


/* ============ KUNCI SURAT & PESAN KECIL ============ */
/* - Di luar hari ulang tahun: terkunci, muncul hitung mundur.
   - Saat hari ulang tahun: minta PIN.
   - Login password dev: kolom PIN selalu muncul (untuk tes).
   Catatan: kunci ini di sisi browser, bukan pengaman sungguhan. */
(function () {
  'use strict';
  var PIN_SURAT = '191919'; /* ganti PIN di sini */

  function init() {
    var amplop = function () { return document.querySelector('.envelope'); };
    if (!document.querySelector('.wishes-card')) return;

    var terbuka = false, lanjut = null, timer = null;
    var modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="kc-judul">' +
        '<h3 class="modal-title" id="kc-judul"></h3>' +
        '<p class="modal-text" id="kc-teks"></p>' +
        '<p class="modal-text" id="kc-waktu" style="font-weight:800;font-size:1.25rem;font-variant-numeric:tabular-nums"></p>' +
        '<form id="kc-form" autocomplete="off">' +
          '<input id="kc-pin" type="password" inputmode="numeric" maxlength="6" placeholder="PIN 6 angka" aria-label="PIN" ' +
          'style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:8px;text-align:center;letter-spacing:.3em;font-size:1.1rem;border-radius:14px;border:1px solid var(--surface-border);background:var(--surface);color:var(--text-main)">' +
          '<p class="pass-msg" id="kc-salah" role="alert"></p>' +
          '<button type="submit" class="btn-primary">Buka</button>' +
        '</form>' +
        '<button type="button" class="nav-btn" id="kc-tutup" style="margin-top:10px">Tutup</button>' +
      '</div>';
    document.body.appendChild(modal);
    var $ = function (id) { return modal.querySelector('#' + id); };

    function isi() {
      var s = BirthdayGate.getState(), hari = s.status === 'open';
      $('kc-judul').textContent = hari ? 'Selamat ulang tahun!' : 'Belum bisa dibuka';
      $('kc-teks').textContent = hari ? 'Masukkan PIN untuk membuka.' :
        'Bagian ini terbuka lagi pada ' + BirthdayGate.formatDate(s.target) + '.';
      $('kc-waktu').hidden = hari;
      $('kc-form').hidden = !hari && !BirthdayGate.isDev();
      if (!hari) {
        var d = Math.max(0, s.target - Date.now());
        $('kc-waktu').textContent = Math.floor(d / 864e5) + ' hari ' + Math.floor(d % 864e5 / 36e5) + ' jam ' +
          Math.floor(d % 36e5 / 6e4) + ' menit ' + Math.floor(d % 6e4 / 1e3) + ' detik';
      }
    }
    function tutup() { modal.classList.remove('active'); clearInterval(timer); }
    function minta(aksi) {
      lanjut = aksi;
      $('kc-pin').value = ''; $('kc-salah').textContent = '';
      isi(); clearInterval(timer); timer = setInterval(isi, 1000);
      modal.classList.add('active');
    }

    $('kc-tutup').addEventListener('click', tutup);
    modal.addEventListener('click', function (e) { if (e.target === modal) tutup(); });
    $('kc-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('kc-pin').value !== PIN_SURAT) { $('kc-salah').textContent = 'PIN salah.'; $('kc-pin').value = ''; return; }
      terbuka = true; tutup(); if (lanjut) lanjut();
    });

    /* amplop surat: dicegat sebelum animasi buka jalan */
    document.addEventListener('click', function (e) {
      if (terbuka || !e.target.closest || !e.target.closest('.envelope')) return;
      e.stopPropagation();
      minta(function () { amplop().click(); });
    }, true);

    /* tombol Pesan Kecil */
    var asli = window.showSecretMessage;
    window.showSecretMessage = function () {
      if (terbuka) return asli();
      minta(asli);
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();


/* ============ Tombol About di menu bawah ============ */
(function () {
  'use strict';
  var ISI = [
    ['Nama web', 'birthdaychelsa.vercel.app'],
    ['Untuk', 'Chelsa Jo Agatha (Joee)'],
    ['Dibuat oleh', 'Raihan Akhdan Fadhillah (Hann)'],
    ['Tujuan', 'Kado ulang tahun digital sekaligus arsip ucapan yang bisa dibuka kembali kapan saja.'],
    ['Cerita singkat', 'Bentuk terima kasih atas pertemanan dan hubungan baik selama perkuliahan'],
    ['Kredit', 'Made with ♥ for Chelsa Jo Agatha — Copyright © 2026 by Raihan']
  ];

  function init() {
    var nav = document.querySelector('.dock');
    if (!nav) return;

    var modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML =
      '<div class="modal-card about-card" role="dialog" aria-modal="true" aria-labelledby="about-judul">' +
        '<h3 class="modal-title" id="about-judul">About</h3><dl></dl>' +
        '<button type="button" class="btn-primary">Tutup</button>' +
      '</div>';
    var dl = modal.querySelector('dl');
    ISI.forEach(function (x) {
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = x[0]; dd.textContent = x[1];
      dl.appendChild(dt); dl.appendChild(dd);
    });
    document.body.appendChild(modal);

    var tombol = document.createElement('button');
    tombol.type = 'button'; tombol.textContent = 'About';
    tombol.setAttribute('aria-haspopup', 'dialog');
    nav.appendChild(tombol);

    function tutup() { modal.classList.remove('active'); }
    tombol.addEventListener('click', function () { modal.classList.add('active'); });
    modal.querySelector('.btn-primary').addEventListener('click', tutup);
    modal.addEventListener('click', function (e) { if (e.target === modal) tutup(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });
  }
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
