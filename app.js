// ============================================================================
// 9. CONFIGURATION PROFESSEUR (GOOGLE DRIVE / SHEETS & SEUIL DIPLÔME)
// ============================================================================
// Configuration externe (chargée depuis config.js si présent — AUCUN SECRET ici)
const EXT_CFG = window.SUPER_CSHARP_CONFIG || {};
const APPS_SCRIPT_URL = (EXT_CFG.appsScriptUrl || "").trim();
const API_BASE_URL = EXT_CFG.apiBaseUrl || "";
const SCHOOL_MODE = !!EXT_CFG.schoolMode || !!APPS_SCRIPT_URL; // Option 2: code personnel élève via Google Sheet
const DIPLOMA_MIN_SCORE = 12; // Seuil minimum (/20) de moyenne sur TOUS les sommatifs obligatoires

const FIREBASE_CONFIG = EXT_CFG.firebaseConfig || {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};
const CLASS_ACCESS_CODES = []; // SEC-13: invitations validées uniquement côté serveur

let fbReady = false, fbAuth = null, fbDb = null, fbUid = null, userRole = 'student';
let liveExamConfig = null;
let isSubmittingEval = false; // EVA-11: verrou atomique anti double-soumission
let lastAltTabTs = 0; // EVA-10: déduplication blur/visibilitychange

function getApiBaseUrl() { return (API_BASE_URL || '').replace(/\/+$/, ''); }
function isBackendConfigured() { return !!getApiBaseUrl(); }
function showPersistAlert(msg) {
  const bar = document.getElementById('persist-alert'), txt = document.getElementById('persist-alert-msg');
  if (bar && txt) { txt.textContent = '⚠️ ' + msg; bar.classList.add('show'); }
}
function hidePersistAlert() {
  const bar = document.getElementById('persist-alert');
  if (bar) bar.classList.remove('show');
}
function toggleIdeFullscreen() {
  const ide = document.querySelector('.ide-wrap');
  const btn = document.getElementById('btn-fullscreen-ide');
  if (!ide) return;
  const on = ide.classList.toggle('fullscreen');
  if (btn) btn.textContent = on ? '↙ Quitter plein écran' : '⛶ Plein écran';
  syncSceneCanvasSize(); renderSceneCanvas();
}
function toggleAnimations() {
  animsEnabled = !animsEnabled;
  try { localStorage.setItem('super_csharp_anims', animsEnabled ? '1' : '0'); } catch(e){}
  const btn = document.getElementById('btn-anim-toggle');
  if (btn) btn.textContent = animsEnabled ? '✨ Anim ON' : '⏸ Anim OFF';
  toast(animsEnabled ? 'Animations activées' : 'Animations mises en pause');
}
function closeModalById(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
  if (window._lastFocusEl && typeof window._lastFocusEl.focus === 'function') {
    try { window._lastFocusEl.focus(); } catch(e){}
  }
}
function toggleTopbarMenu(ev) {
  if (ev) ev.stopPropagation();
  const dd = document.getElementById('topbar-dropdown');
  const btn = document.getElementById('btn-topbar-menu');
  if (!dd) return;
  const open = dd.classList.toggle('open');
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}
function closeTopbarMenu() {
  const dd = document.getElementById('topbar-dropdown');
  const btn = document.getElementById('btn-topbar-menu');
  if (dd) dd.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.topbar-menu-wrap')) closeTopbarMenu();
});
function toggleScanlines() {
  const on = document.body.classList.toggle('scanlines-on');
  try { localStorage.setItem('super_csharp_scanlines', on ? '1' : '0'); } catch(e){}
  const btn = document.getElementById('btn-scanlines-toggle');
  if (btn) btn.textContent = on ? '📺 Scanlines ON' : '📺 Scanlines OFF';
}
// P1-2 & UX: Unified Escape + Ctrl+K (quick Doc search)
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    if (state && (!activeEval || activeEval.kind !== 'sommatif')) {
      e.preventDefault();
      switchSideTab('doc');
      const inp = document.getElementById('doc-search-inp');
      if (inp) { inp.focus(); inp.select(); }
    }
    return;
  }
  if (e.key === 'Escape') {
    closeTopbarMenu();
    const confirmModal = document.getElementById('exam-confirm-modal');
    if (confirmModal && confirmModal.style.display === 'flex') { closeExamConfirmModal(); return; }
    const qm = document.getElementById('quiz-modal');
    if (qm && qm.style.display === 'flex') {
      if (typeof activeEval !== 'undefined' && activeEval && activeEval.kind === 'sommatif') {
        e.preventDefault();
        return;
      }
      closeEvalModal();
      return;
    }
    ['teacher-modal', 'card-modal', 'vault-modal', 'diploma-modal'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.style.display === 'flex') closeModalById(id);
    });
  }
});

function isFirebaseConfigured() {
  return !!(FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
}

function loadScriptOnce(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}

async function initFirebaseIfConfigured() {
  const badge = document.getElementById('auth-cloud-badge');
  if (CLASS_ACCESS_CODES.length > 0) {
    document.getElementById('class-code-wrap')?.classList.remove('hidden');
  }
  if (!isFirebaseConfigured()) {
    if (badge) badge.textContent = "💾 Mode Local (hors-ligne + export .json)";
    return;
  }
  if (badge) badge.textContent = "☁️ Connexion Firebase Spark...";
  try {
    const base = "https://www.gstatic.com/firebasejs/10.12.2/";
    await loadScriptOnce(base + "firebase-app-compat.js");
    await loadScriptOnce(base + "firebase-auth-compat.js");
    await loadScriptOnce(base + "firebase-firestore-compat.js");
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    fbAuth = firebase.auth();
    fbDb = firebase.firestore();
    fbReady = true;
    if (badge) badge.textContent = "☁️ Comptes Cloud actifs (Firebase Spark)";
    try {
      const cfgSnap = await fbDb.collection('config').doc('exams').get();
      if (cfgSnap.exists) liveExamConfig = cfgSnap.data();
    } catch (e) {}
  } catch (e) {
    fbReady = false;
    if (badge) badge.textContent = "⚠️ Cloud indisponible — bascule en Mode Local";
  }
}

function makeStudentEmail(fname, lname, cls) {
  const clean = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const f = clean(fname) || 'cadet', l = clean(lname) || 'eleve', c = clean(cls);
  return `${f}.${l}${c ? '.' + c : ''}@supercsharp.local`;
}

let cloudSyncTimer = null;
function syncStateToFirebase(immediate = false) {
  if (!fbReady || !fbDb || !fbUid || !state) return;
  const doWrite = () => {
    fbDb.collection('students').doc(fbUid).set({
      fname: state.fname,
      lname: state.lname,
      cls: state.cls || '',
      updatedAt: state.updatedAt,
      stateJson: JSON.stringify(state)
    }, { merge: true }).catch(() => {});
  };
  if (immediate) { if (cloudSyncTimer) clearTimeout(cloudSyncTimer); doWrite(); return; }
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(doWrite, 1800);
}
window.addEventListener('DOMContentLoaded', () => {
  if (APPS_SCRIPT_URL) {
    document.getElementById('code-auth-box')?.classList.remove('hidden');
    document.getElementById('local-auth-box')?.classList.add('hidden');
    const sub = document.getElementById('auth-submit');
    if (sub) sub.textContent = '🔑 SE CONNECTER AVEC MON CODE';
    const badge = document.getElementById('auth-cloud-badge');
    if (badge) badge.textContent = '🛡️ Mode Classe Vérifié (Google Sheet Professeur — 0 €)';
    return;
  }
  initFirebaseIfConfigured();
  if (SCHOOL_MODE) {
    const tabNew = document.getElementById('tab-new');
    if (tabNew) tabNew.classList.add('hidden');
    switchAuthTab('login');
  }
});

// ============================================================================
// 10. ÉTAT GLOBAL, AUTHENTIFICATION, MIGRATION & SAUVEGARDE SÉCURISÉE
// ============================================================================
let state = null;
let authMode = 'new';
let pendingImportData = null;
let mapHitboxes = [];
let mapA11yMode = false;
let autosaveTimer = null;

function simpleHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}
function saltedHash(secret, salt) {
  return simpleHash(salt + '::' + secret + '::' + salt.split('').reverse().join(''));
}
function escapeHTML(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function generateImpVault() {
  const a = 2 + Math.floor(Math.random() * 5);
  const b = 3 + Math.floor(Math.random() * 4);
  const lim = 4 + Math.floor(Math.random() * 3);
  let s = 0;
  for (let i = 1; i <= lim; i++) { if (i % 2 === 0) s += i * a; else s += b; }
  const code = `using System;\nnamespace ChambreForte {\n    class Program {\n        static void Main() {\n            int s = 0;\n            for (int i = 1; i <= ${lim}; i++) {\n                if (i % 2 == 0) s += i * ${a};\n                else s += ${b};\n            }\n            Console.WriteLine(s);\n        }\n    }\n}`;
  const salt = 'vImp_' + Math.random().toString(36).slice(2, 8);
  return { code, salt, answerHash: saltedHash(String(s), salt), solved: false, attempts: 0 };
}

function generatePooVault() {
  const baseVal = 5 + Math.floor(Math.random() * 6);
  const mult = 2 + Math.floor(Math.random() * 3);
  const bonus = 3 + Math.floor(Math.random() * 5);
  const ans = baseVal + (baseVal * mult + bonus);
  const code = `using System;\nnamespace ChambreFortePoo {\n    class A {\n        public virtual int Val() { return ${baseVal}; }\n    }\n    class B : A {\n        public override int Val() { return base.Val() * ${mult} + ${bonus}; }\n    }\n    class Program {\n        static void Main() {\n            A x = new A();\n            A y = new B();\n            Console.WriteLine(x.Val() + y.Val());\n        }\n    }\n}`;
  const salt = 'vPoo_' + Math.random().toString(36).slice(2, 8);
  return { code, salt, answerHash: saltedHash(String(ans), salt), solved: false, attempts: 0 };
}

function makeNewCampState(camp) {
  const firstId = camp === 'imp' ? 'i_1_1' : 'p_1_1';
  const starterCard = camp === 'imp' ? { i_cosmo: { shiny: false } } : { p_cosmo: { shiny: false } };
  return {
    currentMissionId: firstId,
    done: {},         // missionId -> true
    shiny: {},        // missionId -> true
    errors: {},       // missionId -> count
    drafts: {},       // missionId -> current draft string
    bestCode: {},     // missionId -> last certified passing code (A13)
    hintTiers: {},    // missionId -> unlocked hint tier (0..3)
    cards: starterCard,
    crystals: 0,      // per-campaign crystals (A14)
    bossDmg: 0,       // damage taken in final sector (A17)
    testScore: undefined,     // best score
    lastTestScore: undefined, // last score (A19)
    testAttempts: 0,
    evals: {},        // evalId -> { best, last, attempts, locked, altTabs, unlocked }
    vault: camp === 'imp' ? generateImpVault() : generatePooVault(),
    lastDriveSnap: null
  };
}

function makeNewState(fname, lname, cls, passSalt, passHash) {
  return {
    saveVersion: 2,
    updatedAt: new Date().toISOString(),
    fname, lname, cls: cls || '', passSalt, passHash,
    activeCamp: 'imp',
    hp: 3, maxHp: 3, score: 0, coins: 30,
    streak: 0, bestStreak: 0, lastLevel: 1,
    daily: null,
    notes: '', theme: 'default',
    shop: { jukebox: false, cyber: false, buys: 0, crystalImpBought: false, crystalPooBought: false },
    camp: { imp: makeNewCampState('imp'), poo: makeNewCampState('poo') }
  };
}

function getStorageKey(fname, lname, cls = '') {
  const norm = (fname.trim() + '|' + lname.trim() + '|' + (cls || '').trim()).toLowerCase();
  return 'super_csharp_v2_' + norm.replace(/[^a-z0-9]/g, '_').slice(0, 28) + '_' + simpleHash(norm).slice(0, 6);
}
function getLegacyStorageKey(fname, lname) {
  const norm = (fname.trim() + '|' + lname.trim()).toLowerCase();
  return 'super_csharp_v1_' + norm.replace(/[^a-z0-9]/g, '_').slice(0, 24) + '_' + simpleHash(norm).slice(0, 6);
}

function setSaveIndicator(saved, errMsg = null) {
  const el = document.getElementById('save-indicator');
  if (!el) return;
  if (errMsg) { el.textContent = '⚠️ ' + errMsg; el.style.color = '#f87171'; }
  else if (saved) { el.textContent = '💾 Sauvegardé'; el.style.color = '#4ade80'; }
  else { el.textContent = '✎ Modifié...'; el.style.color = '#facc15'; }
}

let lastCloudSyncFail = false;
function retryCloudSyncIfNeeded() {
  if (lastCloudSyncFail && APPS_SCRIPT_URL && state && state.studentCode) {
    toast("☁️ Nouvelle tentative de synchronisation...");
    uploadToTeacherServer(true, false);
  }
}
function saveState() {
  if (!state) return false;
  state.updatedAt = new Date().toISOString();
  try {
    const { studentCode: _sc, ...toPersist } = state; // P1-6: never store studentCode in localStorage
    localStorage.setItem(getStorageKey(state.fname, state.lname, state.cls), JSON.stringify(toPersist));
    syncStateToFirebase(false);
    if (!lastCloudSyncFail) setSaveIndicator(true);
    return true;
  } catch (e) {
    setSaveIndicator(false, 'Stockage bloqué (.json conseillé)');
    return false;
  }
}

function scheduleAutosave() {
  setSaveIndicator(false);
  if (autosaveTimer) clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => { saveCurrentDraft(); saveState(); }, 600);
}

window.addEventListener('pagehide', () => {
  if (state) { saveCurrentDraft(); saveState(); }
});

function validateAndMigrateSave(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.fname !== 'string' || !raw.fname.trim()) return null;
  if (typeof raw.lname !== 'string' || !raw.lname.trim()) return null;
  if (!raw.camp || typeof raw.camp !== 'object') return null;

  const migrated = JSON.parse(JSON.stringify(raw));
  migrated.passHash = typeof raw.passHash === 'string' ? raw.passHash : '';
  delete migrated.studentCode;
  migrated.cls = typeof migrated.cls === 'string' ? migrated.cls : '';
  migrated.activeCamp = migrated.activeCamp === 'poo' ? 'poo' : 'imp';
  migrated.hp = Math.max(1, Math.min(5, Number(migrated.hp) || 3));
  migrated.maxHp = Math.max(3, Math.min(5, Number(migrated.maxHp) || 3));
  migrated.score = Math.max(0, Number(migrated.score) || 0);
  migrated.coins = Math.max(0, Number(migrated.coins) || 0);
  migrated.streak = Math.max(0, Number(migrated.streak) || 0);
  migrated.bestStreak = Math.max(migrated.streak, Number(migrated.bestStreak) || 0);
  migrated.lastLevel = Math.max(1, Number(migrated.lastLevel) || 1);
  migrated.notes = typeof migrated.notes === 'string' ? migrated.notes : '';
  migrated.theme = ['default','gb','amber','lava','cyber'].includes(migrated.theme) ? migrated.theme : 'default';
  if (!migrated.shop || typeof migrated.shop !== 'object') migrated.shop = { jukebox:false, cyber:false, buys:0, crystalImpBought:false, crystalPooBought:false };

  for (const c of ['imp', 'poo']) {
    const def = makeNewCampState(c);
    const cur = (migrated.camp[c] && typeof migrated.camp[c] === 'object') ? migrated.camp[c] : def;
    cur.done = (cur.done && typeof cur.done === 'object') ? cur.done : {};
    cur.shiny = (cur.shiny && typeof cur.shiny === 'object') ? cur.shiny : {};
    cur.errors = (cur.errors && typeof cur.errors === 'object') ? cur.errors : {};
    cur.drafts = (cur.drafts && typeof cur.drafts === 'object') ? cur.drafts : {};
    cur.bestCode = (cur.bestCode && typeof cur.bestCode === 'object') ? cur.bestCode : {};
    cur.hintTiers = (cur.hintTiers && typeof cur.hintTiers === 'object') ? cur.hintTiers : {};
    cur.cards = (cur.cards && typeof cur.cards === 'object') ? cur.cards : def.cards;
    cur.crystals = Number.isFinite(cur.crystals) ? Math.max(0, cur.crystals) : (c === 'imp' ? Math.max(0, Number(migrated.crystals) || 0) : 0);
    cur.bossDmg = Math.max(0, Number(cur.bossDmg) || 0);
    cur.testAttempts = Math.max(0, Number(cur.testAttempts) || 0);
    cur.evals = (cur.evals && typeof cur.evals === 'object') ? cur.evals : {};
    if (!cur.vault || typeof cur.vault !== 'object' || !cur.vault.answerHash) {
      // Migrate v1 plaintext vault answer to salted hash
      if (cur.vault && typeof cur.vault.answer === 'string') {
        const salt = 'mig_' + Math.random().toString(36).slice(2, 8);
        cur.vault = { code: cur.vault.code, salt, answerHash: saltedHash(cur.vault.answer, salt), solved: !!cur.vault.solved, attempts: Number(cur.vault.attempts) || 0 };
      } else {
        cur.vault = def.vault;
      }
    }
    migrated.camp[c] = cur;
  }
  migrated.saveVersion = 2;
  return migrated;
}

function verifyPassword(savedObj, rawPass) {
  if (savedObj.passSalt) return savedObj.passHash === saltedHash(rawPass, savedObj.passSalt);
  return savedObj.passHash === simpleHash(rawPass); // v1 legacy support
}

function switchAuthTab(mode) {
  authMode = mode;
  document.getElementById('tab-new').classList.toggle('active', mode === 'new');
  document.getElementById('tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('pw-warning').style.display = mode === 'new' ? 'block' : 'none';
  document.getElementById('auth-submit').textContent = mode === 'new' ? 'DÉCOLLER (NOUVELLE PARTIE)' : 'REPRENDRE MA MISSION';
  document.getElementById('auth-error').textContent = '';
}

function cancelPendingImport() {
  pendingImportData = null;
  document.getElementById('btn-cancel-import').classList.add('hidden');
  document.getElementById('auth-error').textContent = '';
}

async function handleAuth() {
  const errEl = document.getElementById('auth-error');
  if (APPS_SCRIPT_URL) {
    const code = (document.getElementById('inp-student-code')?.value || '').trim().toUpperCase();
    if (code.length < 4) {
      errEl.style.color = '#f87171';
      errEl.textContent = "Entre ton code personnel élève (fourni par ton professeur).";
      return;
    }
    errEl.style.color = '#38bdf8';
    errEl.textContent = "Vérification de ton code élève...";
    try {
      const resp = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'login', code })
      });
      const data = await resp.json();
      if (!data || data.status !== 'ok' || !data.student) {
        throw new Error((data && data.message) || "Code élève invalide ou désactivé.");
      }
      const { fname, lname, cls } = data.student;
      const key = getStorageKey(fname, lname, cls);
      let localLoaded = null, cloudLoaded = null;
      try {
        const raw = localStorage.getItem(key);
        if (raw) localLoaded = validateAndMigrateSave(JSON.parse(raw));
      } catch(e) {}
      try {
        if (data.savedState) cloudLoaded = validateAndMigrateSave(JSON.parse(data.savedState));
      } catch(e) {}
      // Prise en compte d'un Reset COMPLET déclenché par le professeur dans Google Sheets
      if (data.resetAt) {
        const tReset = Date.parse(data.resetAt) || 0;
        const tLoc = localLoaded ? (Date.parse(localLoaded.updatedAt || 0) || 0) : 0;
        if (!localLoaded || tLoc <= tReset) {
          localLoaded = null;
          cloudLoaded = null;
          try { localStorage.removeItem(key); } catch(e) {}
        }
      }
      let loaded = null;
      if (localLoaded && cloudLoaded) {
        const tLoc = Date.parse(localLoaded.updatedAt || 0) || 0;
        const tCld = Date.parse(cloudLoaded.updatedAt || 0) || 0;
        loaded = tCld >= tLoc ? cloudLoaded : localLoaded;
      } else {
        loaded = cloudLoaded || localLoaded;
      }
      if (pendingImportData) {
        const sameName = pendingImportData.fname.trim().toLowerCase() === fname.trim().toLowerCase()
          && pendingImportData.lname.trim().toLowerCase() === lname.trim().toLowerCase();
        const sameCls = !pendingImportData.cls || !cls || pendingImportData.cls.trim().toLowerCase() === cls.trim().toLowerCase();
        if (!sameName || !sameCls) {
          throw new Error(`Le fichier importé appartient à ${pendingImportData.fname} ${pendingImportData.lname}, pas à ${fname} ${lname}.`);
        }
        const tImp = Date.parse(pendingImportData.updatedAt || 0) || 0;
        const tCur = loaded ? (Date.parse(loaded.updatedAt || 0) || 0) : 0;
        loaded = (!loaded || tImp >= tCur) ? pendingImportData : loaded;
        cancelPendingImport();
      }
      if (loaded) {
        state = loaded;
        state.fname = fname; state.lname = lname; state.cls = cls;
      } else {
        const salt = 'code_' + Math.random().toString(36).slice(2, 10);
        state = makeNewState(fname, lname, cls, salt, saltedHash(code, salt));
      }
      // Réconciliation des Sommatifs avec le Google Sheet (prise en compte d'un Reset Sommatif prof)
      if (Array.isArray(data.submittedSommatifs)) {
        const submittedSet = new Set(data.submittedSommatifs.map(s => String(s).toLowerCase()));
        ['imp', 'poo'].forEach(c => {
          const evs = state.camp && state.camp[c] && state.camp[c].evals;
          if (!evs) return;
          (EVALUATIONS_DB[c] || []).forEach(ev => {
            if (ev.kind === 'sommatif' && evs[ev.id] && !submittedSet.has(ev.id.toLowerCase())) {
              delete evs[ev.id];
            }
          });
        });
      }
      state.studentCode = code;
      saveState();
      launchGame();
      return;
    } catch (e) {
      errEl.style.color = '#f87171';
      errEl.textContent = "❌ " + e.message;
      return;
    }
  }
  const fname = document.getElementById('inp-fname').value.trim();
  const lname = document.getElementById('inp-lname').value.trim();
  const cls = document.getElementById('inp-class').value.trim();
  const pass = document.getElementById('inp-pass').value;
  const classCode = (document.getElementById('inp-class-code')?.value || '').trim().toUpperCase();
  const minLen = fbReady ? 6 : 4;
  if (!fname || !lname || pass.length < minLen) {
    errEl.textContent = `Remplis Prénom, Nom et un code de partie (${minLen} caractères min.).`;
    return;
  }
  const key = getStorageKey(fname, lname, cls);
  const legacyKey = getLegacyStorageKey(fname, lname);

  if (pendingImportData) {
    const passOk = !pendingImportData.passHash || verifyPassword(pendingImportData, pass);
    if (pendingImportData.fname.toLowerCase() !== fname.toLowerCase() ||
        pendingImportData.lname.toLowerCase() !== lname.toLowerCase() ||
        !passOk) {
      errEl.textContent = "ACCÈS REFUSÉ : Identifiants ou code différents du fichier importé.";
      return;
    }
    if (!pendingImportData.passHash) {
      const salt = 'sc_' + Math.random().toString(36).slice(2, 10);
      pendingImportData.passSalt = salt;
      pendingImportData.passHash = saltedHash(pass, salt);
    }
    state = pendingImportData;
    cancelPendingImport();
    saveState();
    launchGame();
    return;
  }

  // --- CLOUD AUTH (FIREBASE SPARK) ---
  if (fbReady && fbAuth && fbDb) {
    const email = makeStudentEmail(fname, lname, cls);
    errEl.style.color = '#38bdf8';
    errEl.textContent = "Connexion au compte élève...";
    try {
      if (authMode === 'new') {
        if (SCHOOL_MODE) {
          errEl.style.color = '#f87171';
          errEl.textContent = "Inscription libre désactivée en mode scolaire. Utilise le compte fourni par ton professeur.";
          return;
        }
        if (CLASS_ACCESS_CODES.length > 0 && !CLASS_ACCESS_CODES.map(c => c.toUpperCase()).includes(classCode)) {
          errEl.style.color = '#f87171';
          errEl.textContent = "Code classe invalide ! Demande le code à ton professeur.";
          return;
        }
        const cred = await fbAuth.createUserWithEmailAndPassword(email, pass);
        fbUid = cred.user.uid;
        const salt = 'sc_' + Math.random().toString(36).slice(2, 10);
        state = makeNewState(fname, lname, cls, salt, saltedHash(pass, salt));
        saveState();
        syncStateToFirebase(true);
        launchGame();
        return;
      } else {
        const cred = await fbAuth.signInWithEmailAndPassword(email, pass);
        fbUid = cred.user.uid;
        try {
          const tokRes = await cred.user.getIdTokenResult(true);
          userRole = (tokRes && tokRes.claims && tokRes.claims.role) ? tokRes.claims.role : 'student';
          document.getElementById('btn-teacher-dash')?.classList.toggle('hidden', userRole !== 'teacher');
        } catch(e) { userRole = 'student'; }
        const snap = await fbDb.collection('students').doc(fbUid).get();
        if (snap.exists && snap.data().stateJson) {
          const parsed = validateAndMigrateSave(JSON.parse(snap.data().stateJson));
          if (parsed) { state = parsed; saveState(); launchGame(); return; }
        }
        const salt = 'sc_' + Math.random().toString(36).slice(2, 10);
        state = makeNewState(fname, lname, cls, salt, saltedHash(pass, salt));
        saveState(); syncStateToFirebase(true); launchGame(); return;
      }
    } catch (e) {
      errEl.style.color = '#f87171';
      if (e.code === 'auth/email-already-in-use') errEl.textContent = "Ce compte existe déjà ! Passe sur 'Continuer / Connexion'.";
      else if (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') errEl.textContent = "Identifiants ou code incorrect !";
      else if (e.code === 'auth/weak-password') errEl.textContent = "Code trop court (6 caractères min. en mode Cloud).";
      else errEl.textContent = "Erreur connexion Cloud : " + (e.message || e.code);
      return;
    }
  }

  // --- LOCAL AUTH (HORS-LIGNE) ---
  errEl.style.color = '#f87171';
  let existingRaw = null;
  try { existingRaw = localStorage.getItem(key) || localStorage.getItem(legacyKey); }
  catch (e) { errEl.textContent = "Stockage local bloqué par le navigateur. Utilise l'export/import .json."; }

  if (authMode === 'new') {
    if (CLASS_ACCESS_CODES.length > 0 && !CLASS_ACCESS_CODES.map(c => c.toUpperCase()).includes(classCode)) {
      errEl.textContent = "Code classe invalide ! Demande le code à ton professeur.";
      return;
    }
    if (existingRaw) { errEl.textContent = "Un compte existe déjà pour cet élève ! Passe sur 'Continuer / Connexion'."; return; }
    const salt = 'sc_' + Math.random().toString(36).slice(2, 10);
    state = makeNewState(fname, lname, cls, salt, saltedHash(pass, salt));
    saveState();
    launchGame();
  } else {
    if (!existingRaw) { errEl.textContent = "Aucune sauvegarde locale trouvée. Utilise 'Nouvelle Partie' ou 'Importer'."; return; }
    let parsed;
    try { parsed = validateAndMigrateSave(JSON.parse(existingRaw)); } catch (e) { parsed = null; }
    if (!parsed) { errEl.textContent = "Sauvegarde locale corrompue. Utilise 'Importer (.json)'."; return; }
    if (!verifyPassword(parsed, pass)) { errEl.textContent = "CODE DE PARTIE INCORRECT !"; return; }
    state = parsed;
    saveState();
    launchGame();
  }
}

function exportSaveFile() {
  saveCurrentDraft(); saveState();
  const safeExport = JSON.parse(JSON.stringify(state));
  delete safeExport.passHash;
  delete safeExport.studentCode; // P1-6: never include studentCode in export
  const blob = new Blob([JSON.stringify(safeExport, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `SuperCSharp_${state.lname}_${state.fname}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast("Sauvegarde .json téléchargée !");
}

function importSaveFile(ev, fromAuth) {
  const file = ev.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const validated = validateAndMigrateSave(JSON.parse(reader.result));
      if (!validated) throw new Error("Format invalide");
      pendingImportData = validated;
      if (!fromAuth) logout();
      document.getElementById('btn-cancel-import').classList.remove('hidden');
      if (APPS_SCRIPT_URL) {
        const codeInp = document.getElementById('inp-student-code');
        if (codeInp) { codeInp.value = ''; codeInp.focus(); }
        document.getElementById('auth-error').innerHTML = `<span style='color:#4ade80'>Fichier de ${escapeHTML(validated.fname)} ${escapeHTML(validated.lname)} prêt ! Entre ton code personnel élève pour fusionner.</span>`;
      } else {
        switchAuthTab('login');
        document.getElementById('inp-fname').value = validated.fname;
        document.getElementById('inp-lname').value = validated.lname;
        document.getElementById('inp-class').value = validated.cls || '';
        document.getElementById('inp-pass').value = '';
        document.getElementById('auth-error').innerHTML = "<span style='color:#4ade80'>Fichier validé ! Entre ton code de partie puis clique sur REPRENDRE.</span>";
      }
    } catch (e) { alert("Fichier de sauvegarde invalide, tronqué ou malformé."); }
  };
  reader.readAsText(file); ev.target.value = '';
}

function logout() {
  cancelRunningWorker();
  if (autosaveTimer) { clearTimeout(autosaveTimer); autosaveTimer = null; }
  if (state) {
    saveCurrentDraft();
    saveState();
    if (APPS_SCRIPT_URL && state.studentCode) uploadToTeacherServer(true, false); // P1-7: flush on logout
    syncStateToFirebase(true);
  }
  if (fbAuth) fbAuth.signOut().catch(()=>{});
  fbUid = null; state = null; jukeboxForced = null; lastCloudSyncFail = false;
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  if (sceneAnimTimer) { clearInterval(sceneAnimTimer); sceneAnimTimer = null; }
  ['diploma-modal','quiz-modal','card-modal','vault-modal','exam-confirm-modal'].forEach(id => {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });
  document.getElementById('game-screen').style.display = 'none';
  document.getElementById('auth-screen').style.display = 'flex';
  const passInp = document.getElementById('inp-pass'); if (passInp) passInp.value = '';
  const codeInp = document.getElementById('inp-student-code'); if (codeInp) codeInp.value = ''; // P1-6
  const errEl = document.getElementById('auth-error'); if (errEl) errEl.textContent = ''; // P1-6 & P3-2
}

// ============================================================================
// 11. ACCESSEURS CAMPAGNE & ÉLIGIBILITÉ DIPLÔME (A18 & A30)
// ============================================================================
function getCamp() { return state.activeCamp || 'imp'; }
function getCampState() { return state.camp[getCamp()]; }
function getMissionsList() { return getCamp() === 'imp' ? MISSIONS_IMP : MISSIONS_POO; }
function getSectorsList() { return getCamp() === 'imp' ? SECTORS_IMP : SECTORS_POO; }
function getCardsCatalog() { return getCamp() === 'imp' ? CARDS_IMP : CARDS_POO; }
function getEvalList() { return EVALUATIONS_DB[getCamp()] || []; }
function getCurrentMission() {
  const list = getMissionsList();
  return list.find(m => m.id === getCampState().currentMissionId) || list[0];
}
function getMainMissions(camp = getCamp()) {
  const mList = camp === 'imp' ? MISSIONS_IMP : MISSIONS_POO;
  const sList = camp === 'imp' ? SECTORS_IMP : SECTORS_POO;
  return mList.filter(m => !sList.find(s => s.id === m.sector).secret);
}
function getSecretMissions(camp = getCamp()) {
  const mList = camp === 'imp' ? MISSIONS_IMP : MISSIONS_POO;
  const sList = camp === 'imp' ? SECTORS_IMP : SECTORS_POO;
  return mList.filter(m => !!sList.find(s => s.id === m.sector).secret);
}
function isMainCampaignComplete(camp = getCamp()) {
  const cs = state.camp[camp];
  return getMainMissions(camp).every(m => !!cs.done[m.id]);
}
function getFinalSommatifScore(camp = getCamp()) {
  const cs = state.camp[camp];
  const somms = (EVALUATIONS_DB[camp] || []).filter(e => e.kind === 'sommatif');
  const scores = somms.map(e => cs.evals?.[e.id]?.best).filter(v => v !== undefined);
  if (scores.length === 0) return cs.testScore;
  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
}
function isDiplomaEligible(camp = getCamp()) {
  const cs = state.camp[camp];
  const somms = (EVALUATIONS_DB[camp] || []).filter(e => e.kind === 'sommatif');
  const allSommsOfficial = somms.length > 0 && somms.every(e => cs.evals && cs.evals[e.id] && cs.evals[e.id].official === true && cs.evals[e.id].best !== undefined);
  const score = getFinalSommatifScore(camp);
  return isMainCampaignComplete(camp) && allSommsOfficial && score !== undefined && score >= DIPLOMA_MIN_SCORE;
}

function isMissionUnlocked(m) {
  const cs = getCampState();
  if (m.sector === 1 && m.code.endsWith('.1')) return true;
  if (cs.done[m.id]) return true;
  const list = getMissionsList();
  const idx = list.findIndex(x => x.id === m.id);
  if (idx <= 0) return true;
  const sec = getSectorsList().find(s => s.id === m.sector);
  if (sec && sec.secret) {
    // A14: uses per-campaign crystals ONLY!
    if (m.code.endsWith('.1')) return cs.crystals >= 6 || isMainCampaignComplete();
    return !!cs.done[list[idx - 1].id];
  }
  return !!cs.done[list[idx - 1].id];
}

function switchCampaign(camp) {
  if (!state || state.activeCamp === camp) return;
  cancelRunningWorker();
  saveCurrentDraft();
  state.activeCamp = camp;
  document.getElementById('btn-camp-imp').classList.toggle('active', camp === 'imp');
  document.getElementById('btn-camp-poo').classList.toggle('active', camp === 'poo');
  loadCurrentMissionIntoEditor();
  clearConsole();
  printConsole(`=== CAMPAGNE : ${camp === 'imp' ? '⚡ IMPÉRATIF (100 exercices + 3 ★)' : '🧬 POO ONLY (80 exercices + 2 ★)'} ===`, 'c-cyan c-bold');
  saveState();
  updateAllUI();
}


// ============================================================================
// 11b. MOTEUR DE GAMIFICATION (NIVEAUX XP, COMBO STREAK & QUÊTES DU JOUR)
// ============================================================================
const ACADEMY_RANKS = [
  { lvl: 1, xp: 0,    title: 'Cadet' },
  { lvl: 2, xp: 250,  title: 'Apprenti C#' },
  { lvl: 3, xp: 600,  title: 'Pilote' },
  { lvl: 4, xp: 1100, title: 'Ingénieur' },
  { lvl: 5, xp: 1800, title: 'Capitaine' },
  { lvl: 6, xp: 2700, title: 'Commandant' },
  { lvl: 7, xp: 3800, title: 'Amiral C#' },
  { lvl: 8, xp: 5200, title: 'Légende Auralis' }
];
function getLevelInfo(score) {
  let cur = ACADEMY_RANKS[0], next = ACADEMY_RANKS[1];
  for (let i = 0; i < ACADEMY_RANKS.length; i++) {
    if (score >= ACADEMY_RANKS[i].xp) {
      cur = ACADEMY_RANKS[i];
      next = ACADEMY_RANKS[i + 1] || null;
    }
  }
  const pct = next ? Math.min(100, Math.round(((score - cur.xp) / (next.xp - cur.xp)) * 100)) : 100;
  return { cur, next, pct };
}
function getStreakMultiplier(streak) {
  if (streak >= 5) return 2.0;
  if (streak >= 3) return 1.5;
  if (streak >= 2) return 1.2;
  return 1.0;
}
function getLocalDateISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
function ensureDailyQuests() {
  if (!state) return null;
  const today = getLocalDateISO();
  if (!state.daily || state.daily.date !== today) {
    state.daily = {
      date: today,
      missions: 0,
      shinies: 0,
      maxStreak: 0,
      claimed: { q1: false, q2: false, q3: false }
    };
  }
  return state.daily;
}
function updateDailyProgress(isShinyNow, isFirstTime = true) {
  const d = ensureDailyQuests();
  if (!d) return;
  if (isFirstTime) d.missions++;
  if (isShinyNow) d.shinies++;
  if ((state.streak || 0) > d.maxStreak) d.maxStreak = state.streak || 0;
  const defs = [
    { id: 'q1', ok: d.missions >= 3, reward: 30, label: '3 missions réussies' },
    { id: 'q2', ok: d.shinies >= 1,  reward: 40, label: '1 code ★ SHINY' },
    { id: 'q3', ok: d.maxStreak >= 3, reward: 50, label: 'Combo 🔥 x3 atteint' }
  ];
  for (const q of defs) {
    if (q.ok && !d.claimed[q.id]) {
      d.claimed[q.id] = true;
      state.coins += q.reward;
      state.score += 50;
      sfx('coin');
      toast(`🎯 QUÊTE DU JOUR VALIDÉE : ${q.label} (+${q.reward} cr) !`);
    }
  }
}
function checkLevelUp() {
  if (!state) return;
  const info = getLevelInfo(state.score);
  if (info.cur.lvl > (state.lastLevel || 1)) {
    state.lastLevel = info.cur.lvl;
    state.coins += 35;
    sfx('win');
    triggerSceneConfetti(42);
    toast(`🚀 LEVEL UP ! Niveau ${info.cur.lvl} — ${info.cur.title} (+35 cr) !`);
  }
}

function launchGame() {
  initAudio();
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'flex';
  const scanOn = safeGetStorage('super_csharp_scanlines', '0') === '1';
  document.body.className = (state.theme === 'default' ? '' : 'theme-' + state.theme) + (scanOn ? ' scanlines-on' : '');
  const scanBtn = document.getElementById('btn-scanlines-toggle');
  if (scanBtn) scanBtn.textContent = scanOn ? '📺 Scanlines ON' : '📺 Scanlines OFF';
  if (safeGetStorage('super_csharp_scene_compact', '0') === '1') {
    const sb = document.getElementById('scene-banner'), bt = document.getElementById('btn-scene-toggle');
    if (sb && !sb.classList.contains('compact')) { sb.classList.add('compact'); if (bt) bt.textContent = '▼ Agrandir'; }
  }
  document.getElementById('notes-area').value = state.notes || '';
  document.getElementById('btn-camp-imp').classList.toggle('active', getCamp() === 'imp');
  document.getElementById('btn-camp-poo').classList.toggle('active', getCamp() === 'poo');
  syncAudioControlsUI();
  loadCurrentMissionIntoEditor();
  clearConsole();
  printConsole(`Bienvenue à bord, Cadet ${state.fname} ! Écris ton code C# puis appuie sur Ctrl+Entrée.`, 'c-cyan');
  printConsole(`Objectif Diplôme : terminer toutes les missions principales + réussir tous les Sommatifs (moyenne >= ${DIPLOMA_MIN_SCORE}/20).`, 'c-muted');
  startSceneAnimator();
  if (musicMode > 0) startMusicLoop();
  updateAllUI();
}

// ============================================================================
// 12. ÉDITEUR DE CODE (T31: TAB / SHIFT+TAB / BLOC / ÉCHAP) & EXÉCUTION
// ============================================================================
const editorEl = document.getElementById('code-editor');
const lineNumEl = document.getElementById('line-numbers');
const highlightEl = document.getElementById('code-highlight');

function highlightCSharpHTML(code) {
  const esc = escapeHTML(code);
  const tokens = [];
  const keep = (html) => { const idx = tokens.length; tokens.push(html); return `\u0000T${idx}\u0000`; };
  let out = esc
    .replace(/\/\*[\s\S]*?\*\//g, m => keep(`<span class="hl-cmt">${m}</span>`))
    .replace(/\/\/[^\n]*/g, m => keep(`<span class="hl-cmt">${m}</span>`))
    .replace(/\$?&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;/g, m => keep(`<span class="hl-str">${m}</span>`))
    .replace(/&#39;(?:\\.|[^&]|&(?!#39;))*?&#39;/g, m => keep(`<span class="hl-str">${m}</span>`))
    .replace(/\b(using|namespace|class|struct|interface|abstract|sealed|static|public|private|protected|virtual|override|readonly|const|new|return|if|else|switch|case|default|break|continue|for|foreach|in|while|do|ref|out|this|base|true|false|null|is|get|set|value)\b/g, '<span class="hl-kw">$1</span>')
    .replace(/\b(void|int|double|float|string|bool|char|var|List|Console|Math|Convert|Array)\b/g, '<span class="hl-type">$1</span>')
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="hl-num">$1</span>');
  out = out.replace(/\u0000T(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
  return out + (code.endsWith('\n') ? ' ' : '');
}

let editorErrorLine = null;
function insertEditorText(text, selStart, selEnd) {
  editorEl.focus();
  editorEl.setSelectionRange(selStart, selEnd);
  let ok = false;
  try { ok = document.execCommand('insertText', false, text); } catch(e) { ok = false; }
  if (!ok) editorEl.setRangeText(text, selStart, selEnd, 'end');
}
function updateLineNumbers() {
  const count = editorEl.value.split('\n').length;
  let html = '';
  for (let i = 1; i <= count; i++) {
    html += (editorErrorLine === i) ? `<span class="ln-err">${i}</span>\n` : `${i}\n`;
  }
  lineNumEl.innerHTML = html;
  if (highlightEl) highlightEl.innerHTML = highlightCSharpHTML(editorEl.value);
}
function jumpToEditorLine(lineNo) {
  const lines = editorEl.value.split('\n');
  const target = Math.max(1, Math.min(lines.length, lineNo));
  let pos = 0;
  for (let i = 0; i < target - 1; i++) pos += lines[i].length + 1;
  editorEl.focus();
  editorEl.selectionStart = pos;
  editorEl.selectionEnd = pos + (lines[target - 1] || '').length;
  const lineH = parseFloat(getComputedStyle(editorEl).lineHeight) || 20;
  editorEl.scrollTop = Math.max(0, (target - 4) * lineH);
  lineNumEl.scrollTop = editorEl.scrollTop;
  if (highlightEl) { highlightEl.scrollTop = editorEl.scrollTop; highlightEl.scrollLeft = editorEl.scrollLeft; }
}
editorEl.addEventListener('input', () => { editorErrorLine = null; updateLineNumbers(); saveCurrentDraft(); scheduleAutosave(); });
editorEl.addEventListener('scroll', () => {
  lineNumEl.scrollTop = editorEl.scrollTop;
  if (highlightEl) { highlightEl.scrollTop = editorEl.scrollTop; highlightEl.scrollLeft = editorEl.scrollLeft; }
});
editorEl.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); editorEl.blur(); return; }
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    runCurrentCode();
    return;
  }
  const val = editorEl.value, s = editorEl.selectionStart, end = editorEl.selectionEnd;
  if (e.key === 'Tab') {
    e.preventDefault();
    if (s === end && !e.shiftKey) {
      insertEditorText('    ', s, end);
    } else {
      const lineStart = val.lastIndexOf('\n', s - 1) + 1;
      const block = val.slice(lineStart, end);
      const lines = block.split('\n');
      const updated = e.shiftKey ? lines.map(l => l.replace(/^ {1,4}/, '')) : lines.map(l => '    ' + l);
      const joined = updated.join('\n');
      insertEditorText(joined, lineStart, end);
      editorEl.setSelectionRange(lineStart, lineStart + joined.length);
    }
    updateLineNumbers(); saveCurrentDraft(); scheduleAutosave();
  } else if (e.key === 'Enter' && s === end && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const lineStart = val.lastIndexOf('\n', s - 1) + 1;
    const curLine = val.slice(lineStart, s);
    const indent = (curLine.match(/^\s*/) || [''])[0];
    const extra = curLine.trimEnd().endsWith('{') ? '    ' : '';
    e.preventDefault();
    insertEditorText('\n' + indent + extra, s, end);
    updateLineNumbers(); saveCurrentDraft(); scheduleAutosave();
  } else if (s === end && ({ '{': '}', '(': ')', '"': '"' })[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const close = ({ '{': '}', '(': ')', '"': '"' })[e.key];
    const nextCh = val[s] || '';
    if (!nextCh || /[\s;,)\]}]/.test(nextCh)) {
      e.preventDefault();
      insertEditorText(e.key + close, s, end);
      editorEl.setSelectionRange(s + 1, s + 1);
      updateLineNumbers(); saveCurrentDraft(); scheduleAutosave();
    }
  }
});

// Resizable console handle
(function initConsoleResizer() {
  const resizer = document.getElementById('console-resizer');
  const term = document.getElementById('term-output');
  if (!resizer || !term) return;
  let dragging = false, startY = 0, startH = 0;
  resizer.addEventListener('mousedown', (e) => {
    dragging = true; startY = e.clientY; startH = term.getBoundingClientRect().height;
    resizer.classList.add('dragging'); document.body.style.userSelect = 'none';
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const newH = Math.max(62, Math.min(window.innerHeight * 0.55, startH + (startY - e.clientY)));
    term.style.flex = `0 0 ${Math.round(newH)}px`;
    term.style.maxHeight = '55%';
  });
  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false; resizer.classList.remove('dragging'); document.body.style.userSelect = '';
  });
})();

// (P1-2: Escape handling unified in top-level listener)

function saveCurrentDraft() {
  if (!state) return;
  const m = getCurrentMission();
  if (m) getCampState().drafts[m.id] = editorEl.value;
}

function updateHintButtonLabel() {
  const btn = document.getElementById('btn-mission-hint');
  const m = state ? getCurrentMission() : null;
  if (!btn || !m) return;
  const cs = getCampState();
  const tier = (cs.hintTiers && cs.hintTiers[m.id]) || 0;
  if (tier === 0) btn.textContent = '💡 Indice 1/3 (Gratuit)';
  else if (tier === 1) btn.textContent = '💡 Indice 2/3 (-5 cr)';
  else if (tier === 2) btn.textContent = '💡 Indice 3/3 (-15 cr)';
  else btn.textContent = '💡 Indice 3/3 (Revoir)';
}
function loadCurrentMissionIntoEditor() {
  const m = getCurrentMission(); if (!m) return;
  const cs = getCampState();
  editorErrorLine = null;
  editorEl.value = cs.drafts[m.id] !== undefined ? cs.drafts[m.id] : m.starter;
  updateLineNumbers();
  updateHintButtonLabel();
  document.getElementById('btn-next-mission').classList.toggle('hidden', !cs.done[m.id]);
  document.getElementById('btn-load-certified').classList.toggle('hidden', !cs.bestCode[m.id]);
}

function loadCertifiedCode() {
  const m = getCurrentMission(), cs = getCampState();
  if (!m || !cs.bestCode[m.id]) return;
  editorEl.value = cs.bestCode[m.id];
  cs.drafts[m.id] = cs.bestCode[m.id];
  updateLineNumbers(); saveState();
  toast("📜 Code certifié rechargé !");
}

function resetCurrentCode() {
  const m = getCurrentMission(); if (!m) return;
  if (editorEl.value !== m.starter && !confirm("Réinitialiser ton code au modèle de départ ? (Tes modifications actuelles seront perdues)")) return;
  getCampState().drafts[m.id] = m.starter;
  editorEl.value = m.starter;
  updateLineNumbers();
  saveState();
  toast("Code réinitialisé et sauvegardé.");
}

function selectMission(missionId, skipSaveDraft = false) {
  const m = getMissionsList().find(x => x.id === missionId);
  if (!m || !isMissionUnlocked(m)) { toast("🔒 Termine la mission précédente pour débloquer celle-ci !"); return; }
  cancelRunningWorker();
  if (!skipSaveDraft) saveCurrentDraft();
  getCampState().currentMissionId = m.id;
  loadCurrentMissionIntoEditor();
  clearConsole();
  printConsole(`Mission ${m.code} — ${m.title} chargée.`, 'c-cyan');
  updateAllUI();
}

function goNextMission() {
  const list = getMissionsList();
  const idx = list.findIndex(m => m.id === getCampState().currentMissionId);
  if (idx >= 0 && idx + 1 < list.length && isMissionUnlocked(list[idx + 1])) {
    selectMission(list[idx + 1].id);
  } else {
    toast("🎉 Campagne terminée ! Passe tous les Sommatifs (moyenne >= " + DIPLOMA_MIN_SCORE + "/20) pour obtenir ton diplôme !");
  }
}

function clearConsole() {
  document.getElementById('term-output').innerHTML = '';
  document.getElementById('console-status').textContent = 'Prêt';
}
function printConsole(text, cls='') {
  const out = document.getElementById('term-output');
  const div = document.createElement('div');
  if (cls) div.className = cls;
  div.textContent = text;
  out.appendChild(div);
  out.scrollTop = out.scrollHeight;
}
function printDocJumpButton(docId, customLabel) {
  const doc = DOCS_DB.find(d => d.id === docId); if (!doc) return;
  const out = document.getElementById('term-output');
  const btn = document.createElement('button');
  btn.className = 'doc-jump-btn';
  btn.textContent = customLabel || `📖 Ouvrir la fiche Doc : ${doc.title}`;
  btn.onclick = () => openDocSheet(docId);
  out.appendChild(btn);
  out.scrollTop = out.scrollHeight;
}
function showMissionHint() {
  const m = getCurrentMission(); if (!m || !state) return;
  const cs = getCampState();
  if (!cs.hintTiers) cs.hintTiers = {};
  const curTier = cs.hintTiers[m.id] || 0;
  if (curTier === 0) {
    cs.hintTiers[m.id] = 1;
    printConsole(`💡 INDICE 1/3 (Gratuit) : Consulte la notion '${getDocTitle(m.docId)}' et relis bien le type de retour / format attendu.`, 'c-yellow');
    printDocJumpButton(m.docId, `📖 Ouvrir la fiche : ${getDocTitle(m.docId)}`);
    saveState(); updateHintButtonLabel();
  } else if (curTier === 1) {
    if (state.coins < 5) { toast("Il faut 5 cr pour l'indice niveau 2 !"); return; }
    state.coins -= 5; cs.hintTiers[m.id] = 2;
    printConsole(`💡 INDICE 2/3 (-5 cr) : ${m.hint}`, 'c-yellow c-bold');
    saveState(); updateAllUI(); updateHintButtonLabel();
  } else {
    if (curTier === 2) {
      if (state.coins < 15) { toast("Il faut 15 cr pour l'indice niveau 3 !"); return; }
      state.coins -= 15; cs.hintTiers[m.id] = 3;
      saveState(); updateAllUI(); updateHintButtonLabel();
    }
    const reqs = (m.mustHave || []).map(r => r.msg).join(' • ');
    printConsole(`💡 INDICE 3/3 (Clé) : ${m.shinyRule}${reqs ? ' — Contraintes : ' + reqs : ''}`, 'c-cyan c-bold');
  }
}
async function reportSimulatorBug(missionId, errMsg, codeSnap) {
  if (!APPS_SCRIPT_URL || !state || !state.studentCode) {
    toast("Signalement réservé au mode classe connecté.");
    return;
  }
  toast("⏳ Envoi du signalement au professeur...");
  try {
    const resp = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'report_bug',
        code: state.studentCode,
        campaign: getCamp() === 'imp' ? 'IMPERATIF' : 'POO',
        missionId,
        errorMsg: errMsg,
        studentSource: codeSnap
      })
    });
    const d = await resp.json();
    if (d && d.status === 'ok') toast("🚩 Signalement transmis au professeur !");
    else throw new Error((d && d.message) || "Refus serveur");
  } catch (e) { toast("❌ Échec signalement : " + e.message); }
}
function printReportBugButton(m, errMsg, codeSnap) {
  if (!APPS_SCRIPT_URL || !state || !state.studentCode) return;
  const out = document.getElementById('term-output');
  const btn = document.createElement('button');
  btn.className = 'report-bug-btn';
  btn.textContent = '🚩 Je pense que mon code est juste (signaler au prof)';
  btn.onclick = () => { btn.disabled = true; reportSimulatorBug(m.id, errMsg, codeSnap); };
  out.appendChild(btn);
  out.scrollTop = out.scrollHeight;
}
function openDocForCurrentMission() { const m = getCurrentMission(); if (m) openDocSheet(m.docId); }

function runCurrentCode() {
  const m = getCurrentMission(); if (!m) return;
  const cs = getCampState();
  const codeSnapshot = editorEl.value; // GAM-04: instantané immuable
  saveCurrentDraft();
  clearConsole();
  document.getElementById('console-status').textContent = 'Compilation...';

  executeCSharpMissionAsync(codeSnapshot, m, (res) => {
    if (!state) return;
    if (res.compilerError) {
      cs.errors[m.id] = (cs.errors[m.id] || 0) + 1;
      sfx('err'); triggerSceneFlash('rgba(239,68,68,0.28)');
      document.getElementById('console-status').innerHTML = '<span class="c-red">Erreur de compilation</span>';
      if (!cs.done[m.id]) state.streak = 0;
      const lineMatch = res.compilerError.match(/ligne\s+(\d+)/i);
      if (lineMatch) {
        const lineNo = parseInt(lineMatch[1], 10);
        editorErrorLine = lineNo; updateLineNumbers();
        const div = document.createElement('div');
        div.className = 'c-red c-bold err-jump-link';
        div.textContent = `❌ ${res.compilerError} (cliquer pour aller ligne ${lineNo})`;
        div.onclick = () => jumpToEditorLine(lineNo);
        const outEl = document.getElementById('term-output');
        outEl.appendChild(div); outEl.scrollTop = outEl.scrollHeight;
      } else {
        printConsole(`❌ ${res.compilerError}`, 'c-red c-bold');
      }
      if (cs.done[m.id]) printConsole(`ℹ️ Ton précédent code certifié reste sauvegardé (bouton '📜 Code certifié').`, 'c-muted');
      printDocJumpButton(res.docId, `📖 Consulter la doc pour corriger : ${getDocTitle(res.docId)}`);
      if ((cs.errors[m.id] || 0) >= 2) printReportBugButton(m, res.compilerError, codeSnapshot);
      saveState();
      updateAllUI();
      return;
    }

    if (res.logs && res.logs.length > 0) printConsole(`--- Sortie Console ---\n${res.logs.join('\n')}`, 'c-cyan');

    const out = document.getElementById('term-output');
    let hitInfiniteLoop = false;
    for (const tr of res.testResults) {
      const row = document.createElement('div');
      row.className = 'test-row ' + (tr.pass ? 'pass' : 'fail');
      row.textContent = `${tr.pass ? '✅' : '❌'} [Test] ${tr.label} — ${tr.detail}`;
      out.appendChild(row);
      if (tr.infiniteLoop) hitInfiniteLoop = true;
    }

    if (!res.ok) {
      cs.errors[m.id] = (cs.errors[m.id] || 0) + 1;
      sfx('err'); triggerSceneFlash('rgba(239,68,68,0.28)');
      document.getElementById('console-status').innerHTML = '<span class="c-red">Tests échoués</span>';
      if (hitInfiniteLoop || m.kind === 'boss') {
        state.hp--;
        const finalSecId = getCamp() === 'imp' ? 10 : 8;
        if (m.sector === finalSecId) cs.bossDmg = (cs.bossDmg || 0) + 1;
        printConsole(`💔 ${hitInfiniteLoop ? 'Boucle infinie / Timeout' : 'Défense du Gardien'} : -1 ♥ !`, 'c-red c-bold');
        if (state.hp <= 0) { state.hp = state.maxHp; printConsole(`Boucliers rechargés à ${state.maxHp} ♥.`, 'c-yellow'); }
      }
      if (cs.done[m.id]) printConsole(`ℹ️ Ton précédent code certifié reste sauvegardé (bouton '📜 Code certifié').`, 'c-muted');
      if (!cs.done[m.id]) state.streak = 0;
      printDocJumpButton(m.docId, `📖 Revoir la notion dans la Doc : ${getDocTitle(m.docId)}`);
      if ((cs.errors[m.id] || 0) >= 2) {
        const errSummary = res.testResults.filter(t => !t.pass).map(t => `${t.label}: ${t.detail}`).join(' | ');
        printReportBugButton(m, errSummary, codeSnapshot);
      }
      saveState();
      updateAllUI();
      return;
    }

    // SUCCESS!
    editorErrorLine = null; updateLineNumbers();
    const firstTime = !cs.done[m.id];
    const wasShiny = !!cs.shiny[m.id];
    const hadErrors = (cs.errors[m.id] || 0) > 0;
    const isShinyNow = res.perfect && !hadErrors;

    cs.done[m.id] = true;
    cs.bestCode[m.id] = codeSnapshot; // P2-3: preserve exact tested code snapshot
    if (isShinyNow) cs.shiny[m.id] = true;

    if (isShinyNow && firstTime) {
      state.streak = (state.streak || 0) + 1;
      if (state.streak > (state.bestStreak || 0)) state.bestStreak = state.streak;
    } else if (firstTime) {
      state.streak = 0;
    }
    const mult = getStreakMultiplier(state.streak || 0);

    triggerSceneFlash(isShinyNow ? 'rgba(250,204,21,0.26)' : 'rgba(74,222,128,0.25)');
    if (isShinyNow || m.kind === 'boss') triggerSceneConfetti(m.kind === 'boss' ? 38 : 22);
    if (firstTime) {
      const basePts = isShinyNow ? 150 : 100;
      const baseCoins = isShinyNow ? 25 : 12;
      state.score += Math.round(basePts * mult);
      state.coins += Math.round(baseCoins * mult);
      if (m.kind === 'boss') cs.crystals = (cs.crystals || 0) + 1;
      if (mult > 1) printConsole(`🔥 COMBO x${state.streak} ! Bonus multiplicateur ×${mult} appliqué !`, 'c-yellow c-bold');
      updateDailyProgress(isShinyNow, true);
      checkLevelUp();
    } else if (isShinyNow && !wasShiny) {
      updateDailyProgress(true, false);
      checkLevelUp();
    }

    if (isShinyNow) {
      sfx('win');
      document.getElementById('console-status').innerHTML = '<span class="c-yellow">★ CODE PARFAIT (SHINY)</span>';
      printConsole(`✨ MISSION ${m.code} RÉUSSIE — CODE PARFAIT (★ SHINY) !`, 'c-yellow c-bold');
    } else {
      sfx('ok');
      document.getElementById('console-status').innerHTML = '<span class="c-green">Validé (Standard)</span>';
      const box = document.createElement('div');
      box.className = 'warn-box';
      const reason = res.shinyIssue
        ? `Qualité à améliorer : ${res.shinyIssue.msg}`
        : `Tu as eu ${cs.errors[m.id]} erreur(s) avant de réussir.`;
      box.innerHTML = `<b>✅ Mission ${m.code} validée (Standard, non Shiny)</b><br>${escapeHTML(reason)}<br>Consulte la doc ci-dessous puis utilise <b>★ Rejouer</b> dans l'onglet SHINY pour obtenir la version parfaite !`;
      out.appendChild(box);
      printDocJumpButton(res.docId, `📖 Améliorer mon code : ${getDocTitle(res.docId)}`);
    }

    checkCardUnlocks(m);
    document.getElementById('btn-next-mission').classList.remove('hidden');
    document.getElementById('btn-load-certified').classList.remove('hidden');
    saveState();
    updateAllUI();
    if (APPS_SCRIPT_URL) uploadToTeacherServer(false, false); // P1-7: throttled sync (max 1 / 60s)
  });
}

function checkCardUnlocks(m) {
  const cs = getCampState();
  const sectorMissions = getMissionsList().filter(x => x.sector === m.sector);
  const allDone = sectorMissions.every(x => cs.done[x.id]);
  const allShiny = sectorMissions.every(x => cs.shiny[x.id]);
  if (allDone) unlockCard(m.cardId, allShiny);

  const doneList = getMissionsList().filter(x => cs.done[x.id]);
  const shinyDebugCount = doneList.filter(x => x.kind === 'debug' && cs.shiny[x.id]).length;
  const shinyTotalMissions = doneList.filter(x => cs.shiny[x.id]).length;

  if (getCamp() === 'imp') {
    if (shinyDebugCount >= 5) unlockCard('i_debug', true);
    if (cs.shiny['i_9_4'] && cs.shiny['i_9_5']) unlockCard('i_ref', true);
    if (cs.shiny['i_7_5']) unlockCard('i_mat', true);
    if (cs.shiny['i_8_5']) unlockCard('i_struct', true);
    if (shinyTotalMissions >= 15) unlockCard('i_clean', true);
    if (cs.done['i_10_10']) unlockCard('i_kryx', (cs.bossDmg || 0) === 0); // A17: real boss damage!
  } else {
    if (shinyDebugCount >= 4) unlockCard('p_debug', true);
    if (cs.shiny['p_3_2'] && cs.shiny['p_3_5']) unlockCard('p_encap', true);
    if (cs.shiny['p_2_4'] && cs.shiny['p_2_5']) unlockCard('p_ctor', true);
    if (cs.shiny['p_7_4'] && cs.shiny['p_7_5']) unlockCard('p_poly', true);
    if (cs.shiny['p_5_5']) unlockCard('p_comp', true);
    if (cs.done['p_8_10']) unlockCard('p_kryx', (cs.bossDmg || 0) === 0); // A17: real boss damage!
  }
}

function unlockCard(cardId, makeShiny=false) {
  const cs = getCampState();
  const meta = getCardsCatalog().find(c => c.id === cardId); if (!meta) return;
  const existing = cs.cards[cardId];
  if (!existing) {
    cs.cards[cardId] = { shiny: !!makeShiny };
    if (makeShiny) { state.coins += 50; state.score += 250; sfx('win'); toast(`✨ CARTE SHINY : ${meta.name} (+50 cr) !`); }
    else { state.score += 80; sfx('coin'); toast(`🃏 NOUVELLE CARTE : ${meta.name} (Standard)`); }
  } else if (makeShiny && !existing.shiny) {
    existing.shiny = true; state.coins += 50; state.score += 250; sfx('win');
    toast(`✨ UPGRADE SHINY : ${meta.name} (+50 cr) !`);
  }
  const shinyCount = Object.values(cs.cards).filter(c => c.shiny).length;
  const heroId = getCamp() === 'imp' ? 'i_cosmo' : 'p_cosmo';
  const need = getCamp() === 'imp' ? 5 : 4;
  if (shinyCount >= need && (!cs.cards[heroId] || !cs.cards[heroId].shiny)) {
    cs.cards[heroId] = { shiny: true };
    state.coins += 50; state.score += 250;
    toast(`✨ CARTE HÉROS SHINY DÉBLOQUÉE (+50 cr) !`);
  }
}

// A12 FIXED: Save old mission ONLY if switching, reset target mission AFTER, and skipSaveDraft!
function replayMissionForShiny(missionId) {
  const cs = getCampState();
  const m = getMissionsList().find(x => x.id === missionId); if (!m) return;
  if (cs.currentMissionId !== missionId) saveCurrentDraft();
  cs.errors[missionId] = 0;
  cs.drafts[missionId] = m.starter;
  selectMission(missionId, true);
  saveState();
  printConsole(`★ MODE DÉFI SHINY : réussis '${m.code} ${m.title}' du 1er coup sans erreur !`, 'c-yellow c-bold');
}

// ============================================================================
// 13. DOC, SHOP, CARTES, CHAMBRE FORTE & CARTE TREE (+ MODE CLAVIER A11Y)
// ============================================================================
function getDocTitle(docId) { const d = DOCS_DB.find(x => x.id === docId); return d ? d.title : 'Documentation C#'; }
function switchSideTab(tab) {
  ['doc','cards','shop','notes','shiny'].forEach(t => {
    document.getElementById('stab-'+t).classList.toggle('active', t === tab);
    document.getElementById('scontent-'+t).classList.toggle('hidden', t !== tab);
  });
}

const DOC_LEARN_LINKS = {
  imp_ns: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/fundamentals/program-structure/',
  imp_vars: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/language-reference/builtin-types/built-in-types',
  imp_if: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/language-reference/statements/selection-statements',
  imp_bool: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/language-reference/operators/boolean-logical-operators',
  imp_loops: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/language-reference/statements/iteration-statements',
  imp_arr1d: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/language-reference/builtin-types/arrays',
  imp_arr2d: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/language-reference/builtin-types/arrays#multidimensional-arrays',
  imp_struct: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/language-reference/builtin-types/struct',
  imp_func: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/programming-guide/classes-and-structs/methods',
  imp_refout: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/language-reference/keywords/method-parameters',
  poo_class: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/fundamentals/types/classes',
  poo_ctor: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/programming-guide/classes-and-structs/constructors',
  poo_prop: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/programming-guide/classes-and-structs/properties',
  poo_methods: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/programming-guide/classes-and-structs/how-to-override-the-tostring-method',
  poo_comp: 'https://learn.microsoft.com/fr-fr/dotnet/api/system.collections.generic.list-1',
  poo_inh: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/fundamentals/object-oriented/inheritance',
  poo_poly: 'https://learn.microsoft.com/fr-fr/dotnet/csharp/fundamentals/object-oriented/polymorphism'
};

function copyDocSnippet(docId, kind) {
  const d = DOCS_DB.find(x => x.id === docId);
  if (!d) return;
  const txt = kind === 'example' ? d.example : d.syntax;
  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('📋 Extrait copié !'));
}

function renderDocSpace(highlightId = null) {
  const camp = getCamp();
  const container = document.getElementById('scontent-doc');
  let inp = document.getElementById('doc-search-inp');
  let listWrap = document.getElementById('doc-list-wrap');
  if (!inp || !listWrap) {
    container.innerHTML = `<input type="text" id="doc-search-inp" class="doc-search" autocomplete="off"><div id="doc-list-wrap"></div>`;
    inp = document.getElementById('doc-search-inp');
    listWrap = document.getElementById('doc-list-wrap');
    inp.addEventListener('input', () => renderDocSpace());
  }
  if (highlightId) inp.value = '';
  inp.placeholder = `🔍 Chercher dans la doc ${camp === 'imp' ? 'Impératif' : 'POO'} (titre, syntaxe, exemples, pièges)...`;
  const q = inp.value.toLowerCase();
  const list = DOCS_DB.filter(d => {
    if (highlightId && d.id === highlightId) return true;
    if (d.camp !== camp) return false;
    if (!q) return true;
    return d.title.toLowerCase().includes(q) || d.syntax.toLowerCase().includes(q) ||
           d.example.toLowerCase().includes(q) || d.pitfalls.toLowerCase().includes(q) || d.tag.toLowerCase().includes(q);
  });
  listWrap.innerHTML = list.length
    ? list.map(d => `
      <div class="doc-card ${highlightId === d.id ? 'highlight' : ''}" id="doc_${d.id}">
        <h3><span>📖 ${escapeHTML(d.title)}</span><span class="doc-tag">${escapeHTML(d.tag)}</span></h3>
        <div class="doc-code"><button class="doc-copy-btn" onclick="copyDocSnippet('${d.id}','syntax')">📋 Copier</button>${escapeHTML(d.syntax)}</div>
        <div style="font-size:0.71rem;color:#94a3b8;margin-top:4px;"><b>Exemple complet :</b></div>
        <div class="doc-code" style="border-left-color:#38bdf8;"><button class="doc-copy-btn" onclick="copyDocSnippet('${d.id}','example')">📋 Copier</button>${escapeHTML(d.example)}</div>
        <div class="doc-pitfall"><b>⚠️ Pièges classiques :</b><br>${escapeHTML(d.pitfalls).replace(/\n/g,'<br>')}</div>
        ${DOC_LEARN_LINKS[d.id] ? `<a class="doc-learn-link" href="${DOC_LEARN_LINKS[d.id]}" target="_blank" rel="noopener noreferrer">📚 Microsoft Learn — Documentation C# officielle ↗</a>` : ''}
      </div>
    `).join('')
    : `<p class="c-muted" style="padding:8px 4px;">Aucune fiche trouvée pour « ${escapeHTML(inp.value)} ».</p>`;
  if (highlightId) {
    const el = document.getElementById('doc_' + highlightId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
function openDocSheet(docId) { switchSideTab('doc'); renderDocSpace(docId); }

function openCardModal(cardId) {
  const meta = getCardsCatalog().find(c => c.id === cardId), owned = getCampState().cards[cardId]; if (!meta) return;
  const box = document.getElementById('card-full-box');
  box.className = 'card-full' + (owned && owned.shiny ? ' shiny' : '');
  document.getElementById('card-full-rarity').textContent = owned ? (owned.shiny ? `★ ${meta.type} — SHINY ★` : `${meta.type} — STANDARD`) : `🔒 VERROUILLÉE (${meta.type})`;
  document.getElementById('card-full-name').textContent = owned ? meta.name : '???';
  document.getElementById('card-full-svg').innerHTML = owned ? makeSVG(SPRITES[meta.sprite] || SPRITES.cosmo, 88) : `<div style="font-size:2.5rem;opacity:0.35;padding:12px;">?</div>`;
  document.getElementById('card-full-lore').textContent = owned ? meta.lore : "Complète le secteur ou défi correspondant.";
  document.getElementById('card-full-hint').textContent = (owned && owned.shiny) ? "✅ Version Shiny obtenue !" : `Objectif Shiny (+50 cr) : ${meta.shinyHint}`;
  document.getElementById('card-full-doc-wrap').innerHTML = (!owned || !owned.shiny) && meta.docId
    ? `<button class="doc-jump-btn" onclick="document.getElementById('card-modal').style.display='none';openDocSheet('${meta.docId}')">📖 Ouvrir la fiche Doc liée</button>` : '';
  document.getElementById('card-modal').style.display = 'flex';
}

function buyShopItem(id) {
  const sh = state.shop, cs = getCampState();
  const registerBuy = () => { sh.buys = (sh.buys || 0) + 1; if (getCamp() === 'imp') unlockCard('i_bot7', sh.buys >= 3); };
  if (id === 'heal') {
    if (state.hp >= state.maxHp) return toast("Ta vie est déjà au maximum !"); // A17 FIXED
    if (state.coins < 30) return toast("Pas assez de crédits (30 cr) !");
    state.coins -= 30; state.hp = Math.min(state.maxHp, state.hp + 1); registerBuy(); sfx('coin'); toast("♥ +1 Vie restaurée !");
  } else if (id === 'jukebox') {
    if (sh.jukebox) return toast("Déjà acheté !");
    if (state.coins < 50) return toast("Pas assez de crédits (50 cr) !");
    state.coins -= 50; sh.jukebox = true; registerBuy(); sfx('win'); toast("🎛️ Jukebox débloqué !");
  } else if (id === 'cyber') {
    if (sh.cyber) return toast("Déjà acheté !");
    if (state.coins < 60) return toast("Pas assez de crédits (60 cr) !");
    state.coins -= 60; sh.cyber = true; registerBuy(); setIdeTheme('cyber'); sfx('win'); toast("🎨 Thème Cyber activé !");
  } else if (id === 'armor') {
    if (state.maxHp >= 5) return toast("Armure déjà max (5 ♥) !");
    if (state.coins < 70) return toast("Pas assez de crédits (70 cr) !");
    state.coins -= 70; state.maxHp++; state.hp = state.maxHp; registerBuy(); sfx('win'); toast(`🛡️ Vie max : ${state.maxHp} ♥ !`);
  } else if (id === 'crystal') {
    const key = getCamp() === 'imp' ? 'crystalImpBought' : 'crystalPooBought';
    if (sh[key]) return toast("Unique Cristal Bonus de cette campagne déjà acheté !");
    if (state.coins < 80) return toast("Pas assez de crédits (80 cr) !");
    state.coins -= 80; sh[key] = true; cs.crystals = (cs.crystals || 0) + 1; registerBuy(); sfx('coin'); toast("★ +1 Cristal (campagne active) !");
  } else if (id === 'booster') {
    if (state.coins < 90) return toast("Pas assez de crédits (90 cr) !");
    // A15 FIXED: Boosters ONLY give COSMÉTIQUE cards, NEVER skill/EXPERT/BOSS/SECTEUR cards!
    const pool = getCardsCatalog().filter(c => c.type === 'COSMÉTIQUE' && !cs.cards[c.id]);
    if (pool.length === 0) return toast("Tu possèdes déjà toutes les cartes cosmétiques de cette campagne !");
    state.coins -= 90; registerBuy();
    const pick = pool[Math.floor(Math.random() * pool.length)];
    unlockCard(pick.id, false);
  }
  saveState();
  updateAllUI();
}

function setIdeTheme(t) { state.theme = t; document.body.className = t === 'default' ? '' : 'theme-' + t; saveState(); toast(`Thème IDE : ${t}`); }

function openVaultModal() {
  const v = getCampState().vault;
  document.getElementById('vault-body').innerHTML = `
    <p style="font-size:0.8rem;color:#cbd5e1;margin-bottom:7px;">Trace de tête ce programme C# compilable et indique la sortie exacte de <code>Console.WriteLine</code> :</p>
    <div class="doc-code" style="font-size:0.84rem;padding:10px;">${escapeHTML(v.code)}</div>
    <input type="text" id="vault-inp" class="quiz-input" style="margin-top:9px;" placeholder="Tape la sortie exacte (nombre)..." ${v.solved ? 'disabled' : ''}>
  `;
  document.getElementById('vault-status').textContent = v.solved
    ? "✅ Défi bonus déjà réussi !"
    : "Bonus non certifiant : +150 cr, +2 ★ (campagne active) et Carte secrète (SHINY au 1er essai).";
  document.getElementById('vault-modal').style.display = 'flex';
}

function submitVaultAnswer() {
  const cs = getCampState(), v = cs.vault;
  if (v.solved) return;
  const val = (document.getElementById('vault-inp').value || '').trim();
  if (!val) return; // P2-4: empty answer must not count as an attempt
  v.attempts++;
  if (saltedHash(val, v.salt) === v.answerHash) {
    v.solved = true; state.coins += 150; cs.crystals = (cs.crystals || 0) + 2; state.score += 300;
    const isFirst = v.attempts === 1;
    unlockCard(getCamp() === 'imp' ? 'i_vault' : 'p_vault', isFirst);
    sfx('win');
    document.getElementById('vault-status').innerHTML = `<span style="color:#4ade80">✨ BRAVO ! +150 cr, +2 ★ ${isFirst ? '(CARTE SHINY !)' : '(Standard)'}</span>`;
    saveState();
    updateAllUI();
  } else {
    sfx('err');
    saveState();
    document.getElementById('vault-status').innerHTML = `<span style="color:#f87171">❌ Incorrect (essai ${v.attempts}). Utilise le panneau NOTES pour tracer les variables !</span>`;
  }
}

// ============================================================================
// 14. CARTE ARBORESCENTE (CANVAS + LISTE ACCESSIBLE CLAVIER T31)
// ============================================================================
function toggleMapA11y() {
  mapA11yMode = !mapA11yMode;
  document.getElementById('galaxy-map-canvas').classList.toggle('hidden', mapA11yMode);
  document.getElementById('a11y-map-list').classList.toggle('hidden', !mapA11yMode);
  document.getElementById('btn-map-mode').textContent = mapA11yMode ? 'Vue Carte' : 'Liste clavier';
  if (mapA11yMode) renderA11yMapList(); else drawGalaxyMapFrame();
}

function renderA11yMapList() {
  const container = document.getElementById('a11y-map-list'), cs = getCampState();
  let html = '';
  for (const s of getSectorsList()) {
    const sMissions = getMissionsList().filter(m => m.sector === s.id);
    if (!sMissions.some(m => isMissionUnlocked(m)) && s.id > 1) continue;
    const doneCnt = sMissions.filter(m => cs.done[m.id]).length;
    html += `<div class="a11y-sec-hdr">${escapeHTML(s.title)} (${doneCnt}/${sMissions.length})</div>`;
    for (const m of sMissions) {
      if (!isMissionUnlocked(m)) continue;
      const isCur = cs.currentMissionId === m.id, st = cs.shiny[m.id] ? '★' : (cs.done[m.id] ? '✓' : '•');
      html += `<button class="a11y-m-btn ${isCur ? 'active' : ''}" onclick="selectMission('${m.id}')"><span>${m.code} ${escapeHTML(m.title)}</span><span>${st}</span></button>`;
    }
  }
  container.innerHTML = html;
}

function fitCanvasText(ctx, str, maxW) {
  if (ctx.measureText(str).width <= maxW) return str;
  let out = str;
  while (out.length > 3 && ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
  return out + '…';
}

function drawGalaxyMapFrame() {
  if (mapA11yMode) return;
  const cv = document.getElementById('galaxy-map-canvas'); if (!cv || !state) return;
  const body = cv.parentElement;
  const targetW = body ? Math.max(260, Math.floor(body.clientWidth - 8)) : 350;
  const sectors = getSectorsList(), missions = getMissionsList(), cs = getCampState();
  const rows = [];
  for (const s of sectors) {
    const sMissions = missions.filter(m => m.sector === s.id);
    if (!sMissions.some(m => isMissionUnlocked(m)) && s.id > 1) continue;
    const secIdx = rows.length;
    rows.push({ kind:'sector', s, sMissions, lastMissionY: null });
    if (!window._collapsedSectors) window._collapsedSectors = {};
    const isActiveSec = getCurrentMission()?.sector === s.id;
    const isExpanded = isActiveSec ? (window._collapsedSectors[s.id] !== true) : (window._collapsedSectors[s.id] === false);
    if (isExpanded) {
      for (const m of sMissions) {
        if (isMissionUnlocked(m)) rows.push({ kind:'mission', m, s, secIdx });
      }
    }
  }
  const rowH = 30;
  const desiredH = Math.max(260, 18 + rows.length * rowH + 14);
  if (cv.width !== targetW) cv.width = targetW;
  if (cv.height !== desiredH) cv.height = desiredH;

  // Assign Y coordinates & record each sector's last visible mission Y for continuous vertical trunk
  let yCursor = 20;
  for (const r of rows) {
    r.y = yCursor;
    if (r.kind === 'mission') rows[r.secIdx].lastMissionY = yCursor;
    yCursor += rowH;
  }

  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, W, H);
  mapHitboxes = [];
  ctx.font = 'bold 11px Consolas, "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // 1. Draw continuous vertical trunk lines on the left for every sector with visible missions
  for (const r of rows) {
    if (r.kind === 'sector' && r.lastMissionY !== null) {
      const isCurSec = getCurrentMission()?.sector === r.s.id;
      ctx.strokeStyle = isCurSec ? '#38bdf8' : '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, r.y + 11);
      ctx.lineTo(20, r.lastMissionY);
      ctx.stroke();
    }
  }

  // 2. Draw sector headers & mission pills
  for (const r of rows) {
    const y = r.y;
    if (r.kind === 'sector') {
      const doneCnt = r.sMissions.filter(m => cs.done[m.id]).length;
      const shinyCnt = r.sMissions.filter(m => cs.shiny[m.id]).length;
      ctx.fillStyle = '#0e1b38'; ctx.fillRect(8, y - 11, W - 16, 22);
      ctx.strokeStyle = doneCnt === r.sMissions.length ? (shinyCnt === r.sMissions.length ? '#facc15' : '#4ade80') : '#38bdf8';
      ctx.lineWidth = 1; ctx.strokeRect(8.5, y - 10.5, W - 17, 21);
      const countTxt = `${doneCnt}/${r.sMissions.length}`;
      ctx.fillStyle = '#94a3b8';
      const cw = ctx.measureText(countTxt).width;
      ctx.fillText(countTxt, W - 16 - cw, y);
      ctx.fillStyle = '#facc15';
      ctx.fillText(fitCanvasText(ctx, r.s.title, W - 44 - cw), 16, y);
      mapHitboxes.push({ x: 8, y: y - 11, w: W - 16, h: 22, toggleSector: r.s.id });
    } else {
      const m = r.m, isCur = cs.currentMissionId === m.id, isDone = !!cs.done[m.id], isShiny = !!cs.shiny[m.id];
      // Horizontal branch from continuous trunk at x=20 to mission box at x=34
      ctx.strokeStyle = isCur ? '#38bdf8' : '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(34, y); ctx.stroke();

      const boxX = 34, boxW = W - 42, boxH = 22;
      ctx.fillStyle = isCur ? 'rgba(56,189,248,0.22)' : 'rgba(15,23,42,0.82)';
      ctx.fillRect(boxX, y - 11, boxW, boxH);
      ctx.strokeStyle = isCur ? '#facc15' : (isShiny ? '#facc15' : (isDone ? '#4ade80' : '#334155'));
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 0.5, y - 10.5, boxW - 1, boxH - 1);

      // Status dot
      ctx.fillStyle = isShiny ? '#facc15' : (isDone ? '#4ade80' : (isCur ? '#38bdf8' : '#ef4444'));
      ctx.beginPath(); ctx.arc(boxX + 10, y, 4, 0, Math.PI * 2); ctx.fill();

      // Right-side badge / Cosmo sprite
      const rightReserve = isCur ? 46 : 26;
      ctx.fillStyle = isCur ? '#fef08a' : '#e2e8f0';
      const label = fitCanvasText(ctx, `${m.code} ${m.title}`, boxW - 22 - rightReserve);
      ctx.fillText(label, boxX + 20, y);

      if (isShiny) { ctx.fillStyle = '#facc15'; ctx.fillText('★', W - 22, y); }
      else if (isDone) { ctx.fillStyle = '#4ade80'; ctx.fillText('✓', W - 22, y); }
      if (isCur) drawSpriteOnCtx(ctx, SPRITES.cosmo, W - 42, y - 8 + (sceneAnimTick % 2), 1);

      mapHitboxes.push({ x: boxX, y: y - 11, w: boxW, h: boxH, id: m.id });
    }
  }
}

document.getElementById('galaxy-map-canvas').addEventListener('click', e => {
  const cv = e.target, rect = cv.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (cv.width / rect.width), my = (e.clientY - rect.top) * (cv.height / rect.height);
  for (const hb of mapHitboxes) {
    if (mx >= hb.x && mx <= hb.x + hb.w && my >= hb.y && my <= hb.y + hb.h) {
      if (hb.toggleSector !== undefined) {
        if (!window._collapsedSectors) window._collapsedSectors = {};
        const isAct = getCurrentMission()?.sector === hb.toggleSector;
        const curOpen = isAct ? (window._collapsedSectors[hb.toggleSector] !== true) : (window._collapsedSectors[hb.toggleSector] === false);
        window._collapsedSectors[hb.toggleSector] = curOpen ? true : false;
        drawGalaxyMapFrame();
        return;
      }
      selectMission(hb.id); return;
    }
  }
});

// ============================================================================
// 15. MISE À JOUR INTERFACE
// ============================================================================
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3200); }
function toggleSceneSize() {
  const b = document.getElementById('scene-banner'), btn = document.getElementById('btn-scene-toggle');
  const isCompact = b.classList.toggle('compact');
  btn.textContent = isCompact ? '▼ Agrandir' : '▲ Réduire';
  try { localStorage.setItem('super_csharp_scene_compact', isCompact ? '1' : '0'); } catch(e){}
  setTimeout(() => { syncSceneCanvasSize(); renderSceneCanvas(); }, 220);
}
document.getElementById('notes-area').addEventListener('input', e => { if (state) { state.notes = e.target.value; scheduleAutosave(); } });

function updateAllUI() {
  if (!state) return;
  const camp = getCamp(), cs = getCampState(), m = getCurrentMission();
  const sec = getSectorsList().find(s => s.id === m.sector) || getSectorsList()[0];

  const mb = document.getElementById('engine-mode-badge'); if (mb) { if (isBackendConfigured() && fbReady) { mb.textContent = '⚙️ Mode Serveur .NET/Roslyn (Officiel)'; mb.classList.add('official'); } else { mb.textContent = '🧪 Simulateur local (Entraînement — Non certifiant)'; mb.classList.remove('official'); } }
  document.getElementById('hud-name').textContent = `${state.fname} ${state.lname}` + (state.cls ? ` (${state.cls})` : '');
  document.getElementById('hud-hp').textContent = '♥'.repeat(state.hp) + '♡'.repeat(Math.max(0, state.maxHp - state.hp));
  document.getElementById('hud-score').textContent = state.score;
  document.getElementById('hud-coins').textContent = state.coins;
  document.getElementById('hud-stars').textContent = cs.crystals || 0;
  const stEl = document.getElementById('hud-streak');
  if (stEl) {
    const sk = state.streak || 0;
    stEl.classList.toggle('hidden', sk < 2);
    stEl.classList.toggle('hot', sk >= 3);
    stEl.textContent = `🔥 x${sk} (×${getStreakMultiplier(sk)})`;
  }
  const lv = getLevelInfo(state.score || 0);
  const rankEl = document.getElementById('xp-rank-pill');
  const fillEl = document.getElementById('xp-fill');
  const txtEl = document.getElementById('xp-text');
  if (rankEl) rankEl.textContent = `Niv. ${lv.cur.lvl} • ${lv.cur.title}`;
  if (fillEl) fillEl.style.width = lv.pct + '%';
  if (txtEl) txtEl.textContent = lv.next ? `${state.score} / ${lv.next.xp} XP` : `${state.score} XP (MAX ★)`;

  const dipBtn = document.getElementById('btn-diploma');
  const elig = isDiplomaEligible();
  dipBtn.textContent = elig ? '🎓 Diplôme' : '🔒 Diplôme';
  dipBtn.style.opacity = elig ? '1' : '0.6';

  document.getElementById('ide-title').textContent = `SUPER C# — ${camp === 'imp' ? '⚡ Impératif' : '🧬 POO Only'} • ${sec.title}`;
  document.getElementById('scene-title').textContent = `${m.code} — ${m.title}`;
  document.getElementById('scene-desc').textContent = sec.title;
  document.getElementById('scene-folder-tag').textContent = `${camp === 'imp' ? '⚡ Impératif' : '🧬 POO'} • ${m.code}`;

  const badges = [];
  if (m.kind === 'debug') badges.push(`<span class="mission-badge debug">🐞 DEBUG</span>`);
  else if (m.kind === 'boss') badges.push(`<span class="mission-badge boss">⚔️ GARDIEN / BOSS</span>`);
  else badges.push(`<span class="mission-badge">⚡ MISSION ${m.code}</span>`);
  if (cs.shiny[m.id]) badges.push(`<span class="mission-badge shiny-ok">★ SHINY OBTENU</span>`);
  else if (cs.done[m.id]) badges.push(`<span class="mission-badge">✅ VALIDÉ (STANDARD)</span>`);
  document.getElementById('mission-badges').innerHTML = badges.join(' ');
  document.getElementById('mission-objective').textContent = m.objective;
  document.getElementById('mission-shiny-rule').textContent = `★ Objectif Shiny : ${m.shinyRule}`;

  if (!jukeboxForced) setMusicTheme(m.biome);
  renderSceneCanvas();

  // A30: separate main & secret counters
  const mainList = getMainMissions(), secList = getSecretMissions();
  const mainDone = mainList.filter(x => cs.done[x.id]).length;
  const secDone = secList.filter(x => cs.done[x.id]).length;
  document.getElementById('map-counter').textContent = `${mainDone}/${mainList.length} (+${secDone}/${secList.length}★)`;
  if (mapA11yMode) renderA11yMapList(); else drawGalaxyMapFrame();

  renderDocSpace();

  const catalog = getCardsCatalog();
  const ownedCount = Object.keys(cs.cards).length;
  const shinyCount = Object.values(cs.cards).filter(c => c.shiny).length;
  let cardsHTML = `<div class="cards-summary"><span>Cartes : <b class="c-cyan">${ownedCount}/${catalog.length}</b></span><span>Shiny : <b class="c-yellow">★ ${shinyCount}/${catalog.length}</b></span></div>`;
  cardsHTML += `<button class="btn-primary" style="margin:0 0 8px 0;padding:7px;font-size:0.78rem;" onclick="openEvalHub()">📝 ÉVALUATIONS (FORMATIFS & SOMMATIFS)</button>`;
  cardsHTML += `<div class="cards-grid">` + catalog.map(c => {
    const own = cs.cards[c.id], cls = !own ? 'locked' : (own.shiny ? 'shiny' : '');
    const svg = own ? makeSVG(SPRITES[c.sprite] || SPRITES.cosmo, 36) : `<div style="height:36px;line-height:36px;font-size:1.15rem;">?</div>`;
    return `<div class="card-mini ${cls}" onclick="openCardModal('${c.id}')">${svg}<div class="card-mini-title">${own ? c.name : '???'}</div><div class="card-mini-tag">${!own ? 'Verrouillée' : (own.shiny ? '★ SHINY ★' : c.type)}</div></div>`;
  }).join('') + `</div>`;
  document.getElementById('scontent-cards').innerHTML = cardsHTML;

  const crysBought = camp === 'imp' ? state.shop.crystalImpBought : state.shop.crystalPooBought;
  document.getElementById('scontent-shop').innerHTML = `
    <div class="shop-row"><div class="shop-row-info"><b>❤️ Kit Soin (+1 ♥)</b><span>Restaure 1 vie (si blessé)</span></div><button class="btn-buy" onclick="buyShopItem('heal')">30 cr</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>🎛️ Jukebox 11 Pistes</b><span>Change la musique librement</span></div><button class="btn-buy" onclick="buyShopItem('jukebox')">${state.shop.jukebox ? 'Acquis' : '50 cr'}</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>🎨 Thème IDE Cyber</b><span>Style néon exclusif</span></div><button class="btn-buy" onclick="buyShopItem('cyber')">${state.shop.cyber ? 'Acquis' : '60 cr'}</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>🛡️ Armure Max (+1 ♥ max)</b><span>Jusqu'à 5 vies max</span></div><button class="btn-buy" onclick="buyShopItem('armor')">70 cr</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>★ Cristal Bonus (${camp === 'imp' ? 'Imp.' : 'POO'})</b><span>Aide à ouvrir la Voie Astrale</span></div><button class="btn-buy" onclick="buyShopItem('crystal')">${crysBought ? 'Acquis' : '80 cr'}</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>🃏 Booster Cosmétique</b><span>Débloque une carte cosmétique (hors compétences)</span></div><button class="btn-buy" onclick="buyShopItem('booster')">90 cr</button></div>
    <div style="margin-top:8px;font-size:0.73rem;color:#94a3b8;">Thèmes IDE :
      <button class="btn-sec" onclick="setIdeTheme('default')">Bleu</button>
      <button class="btn-sec" onclick="setIdeTheme('gb')">GB</button>
      <button class="btn-sec" onclick="setIdeTheme('amber')">Ambre</button>
      <button class="btn-sec" onclick="setIdeTheme('lava')">Lave</button>
      ${state.shop.cyber ? `<button class="btn-sec" onclick="setIdeTheme('cyber')">Cyber</button>` : ''}
    </div>
  `;

  const dq = ensureDailyQuests();
  let shHTML = dq ? `
    <div class="quest-box">
      <h4><span>🎯 QUÊTES DU JOUR</span><span style="color:#38bdf8;">Meilleur combo : 🔥 ${state.bestStreak || 0}</span></h4>
      <div class="quest-row ${dq.claimed.q1 ? 'done' : ''}"><span>${dq.claimed.q1 ? '✅' : '⬜'} Réussir 3 missions (${Math.min(3, dq.missions)}/3)</span><b>+30 cr</b></div>
      <div class="quest-row ${dq.claimed.q2 ? 'done' : ''}"><span>${dq.claimed.q2 ? '✅' : '⬜'} Obtenir 1 code ★ SHINY (${Math.min(1, dq.shinies)}/1)</span><b>+40 cr</b></div>
      <div class="quest-row ${dq.claimed.q3 ? 'done' : ''}"><span>${dq.claimed.q3 ? '✅' : '⬜'} Atteindre un combo 🔥 x3 (${Math.min(3, dq.maxStreak)}/3)</span><b>+50 cr</b></div>
    </div>` : '';
  const doneMissions = getMissionsList().filter(x => cs.done[x.id]);
  shHTML += `<p class="c-muted" style="font-size:0.72rem;margin-bottom:6px;">Rejoue une mission validée en Standard avec <b>0 erreur</b> pour obtenir ★ SHINY :</p>`;
  if (!doneMissions.length) shHTML += `<p class="c-muted">Aucune mission terminée dans cet onglet pour l'instant.</p>`;
  else {
    shHTML += doneMissions.map(x => `<div class="map-node ${cs.shiny[x.id] ? 'done' : ''}"><span>${x.code} ${escapeHTML(x.title)}</span>${cs.shiny[x.id] ? '<span class="c-yellow">★ SHINY</span>' : `<button class="btn-replay" onclick="replayMissionForShiny('${x.id}')">★ Rejouer</button>`}</div>`).join('');
  }
  document.getElementById('scontent-shiny').innerHTML = shHTML;
}

// ============================================================================
// 16. CENTRE D'ÉVALUATIONS (FORMATIFS + SOMMATIFS VERROUILLÉS), DIPLÔME & DRIVE
// ============================================================================
let activeEval = null;
let activeEvalQuestions = [];
let examTimerInterval = null;
let examRemainingSec = 0;
let examAltTabs = 0;
let examPastes = 0;

function shuffleList(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function stopExamGuards() {
  if (examTimerInterval) { clearInterval(examTimerInterval); examTimerInterval = null; }
  document.getElementById('exam-banner').classList.add('hidden');
  document.getElementById('exam-pills-bar')?.classList.add('hidden');
  document.querySelector('.side-column')?.classList.remove('hidden');
}
function renderExamProgressPills() {
  const bar = document.getElementById('exam-pills-bar');
  if (!bar || !activeEval) return;
  bar.classList.remove('hidden');
  bar.innerHTML = activeEvalQuestions.map((q, idx) => {
    let answered = false;
    if (q.type === 'mcq') answered = !!document.querySelector(`input[name="qq_${q.id}"]:checked`);
    else if (q.type === 'text') answered = !!(document.getElementById('qt_' + q.id)?.value || '').trim();
    else if (q.type === 'code') {
      const st = document.getElementById('qcode_st_' + q.id)?.textContent || '';
      answered = st !== 'Non testé' && st.length > 0;
    }
    const cls = `exam-pill${answered ? ' answered' : ''}${q.type === 'code' ? ' code-pill' : ''}`;
    return `<button type="button" class="${cls}" onclick="document.getElementById('qbox_${q.id}')?.scrollIntoView({behavior:'smooth',block:'center'})" title="Question ${idx + 1}">${idx + 1}</button>`;
  }).join('');
}
function closeExamConfirmModal() {
  const m = document.getElementById('exam-confirm-modal');
  if (m) m.style.display = 'none';
}
function confirmAndSubmitSommatif() {
  closeExamConfirmModal();
  submitActiveEval(false, true);
}

function handleExamVisibilityLeave() {
  if (!activeEval || activeEval.kind !== 'sommatif') return;
  const nowTs = Date.now();
  if (nowTs - lastAltTabTs < 1500) return; // EVA-10: déduplication blur/visibilitychange
  lastAltTabTs = nowTs;
  examAltTabs++;
  const el = document.getElementById('exam-alttab');
  if (el) el.textContent = `👁️ Sorties d'onglet (signal indicatif) : ${examAltTabs}`;
  toast(`ℹ️ Signal sortie d'onglet enregistré (${examAltTabs}) — indicatif uniquement.`);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) handleExamVisibilityLeave(); });
window.addEventListener('blur', () => { handleExamVisibilityLeave(); });

function closeEvalModal() {
  if (activeEval && activeEval.kind === 'sommatif') {
    if (!confirm("Quitter un examen sommatif en cours ? Ta tentative reste ouverte côté serveur jusqu'à l'heure de fin.")) return;
  }
  activeEval = null;
  stopExamGuards();
  closeModalById('quiz-modal');
}

function backToEvalHub() {
  if (activeEval && activeEval.kind === 'sommatif') {
    if (!confirm("Quitter cet examen sommatif sans soumettre ?")) return;
  }
  activeEval = null;
  stopExamGuards();
  openEvalHub();
}

function openQuizModal() { openEvalHub(); }

function getSectorProgress(chapter) {
  const cs = getCampState();
  const list = getMissionsList().filter(m => m.sector === chapter);
  const done = list.filter(m => !!cs.done[m.id]).length;
  return { done, total: list.length, complete: list.length > 0 && done >= list.length };
}

async function startServerSommatif(evalId) {
  // Mode 0 € (GitHub Pages + Google Sheet Professeur)
  if (APPS_SCRIPT_URL && state && state.studentCode) {
    toast("⏳ Vérification de l'ouverture du sommatif...");
    try {
      const reqStart = async (sessionCode = "") => {
        const resp = await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'start_sommatif',
            code: state.studentCode,
            evalId,
            sessionCode,
            userAgent: navigator.userAgent || ''
          })
        });
        return await resp.json();
      };
      let data = await reqStart("");
      if (data && data.status === 'need_session_code') {
        const entered = prompt(data.message || "Entre le code séance affiché au tableau par le professeur :");
        if (!entered || !entered.trim()) { toast("🔒 Code séance requis."); return; }
        toast("⏳ Vérification du code séance...");
        data = await reqStart(entered.trim().toUpperCase());
      }
      if (!data || data.status !== 'ok' || !data.evaluation) {
        throw new Error((data && data.message) || "Sommatif fermé par le professeur.");
      }
      const sheetEval = {
        ...data.evaluation,
        viaAppsScript: true,
        attemptId: data.attemptId || ('gs_' + Date.now()),
        serverRemainingSec: typeof data.remainingSec === 'number' ? data.remainingSec : null,
        serverEndsAt: data.serverEndsAt || null
      };
      startEvaluation(evalId, sheetEval);
      return;
    } catch (err) {
      toast('🔒 ' + err.message);
      return;
    }
  }
  if (!isBackendConfigured() || !fbAuth || !fbAuth.currentUser) {
    toast("🔒 Sommatifs réservés au mode classe connecté (Google Sheet ou serveur).");
    return;
  }
  try {
    const token = await fbAuth.currentUser.getIdToken();
    const resp = await fetch(getApiBaseUrl() + '/api/exams/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ evalId })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || ('HTTP ' + resp.status));
    const serverEval = {
      ...data.evaluation,
      attemptId: data.attemptId,
      serverEndsAt: data.endsAt
    };
    startEvaluation(evalId, serverEval);
  } catch (err) {
    showPersistAlert('Impossible de démarrer le sommatif : ' + err.message);
    toast('❌ ' + err.message);
  }
}

async function openSommatifFeedback(evalId) {
  if (!APPS_SCRIPT_URL || !state || !state.studentCode) return;
  document.getElementById('quiz-score-banner').textContent = "⏳ Chargement de ton feedback...";
  try {
    const resp = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'get_sommatif_feedback', code: state.studentCode, evalId })
    });
    const data = await resp.json();
    if (!data || data.status === 'locked') {
      const msg = (data && data.message) || "La correction n'est pas encore ouverte par le professeur.";
      toast("🔒 " + msg);
      document.getElementById('quiz-score-banner').textContent = "🔒 " + msg;
      return;
    }
    if (data.status !== 'ok' || !data.feedback) {
      toast("❌ " + ((data && data.message) || "Feedback indisponible."));
      return;
    }
    const fb = data.feedback;
    document.getElementById('quiz-title').textContent = `📋 FEEDBACK — ${fb.title || evalId}`;
    document.getElementById('quiz-sub').textContent = `Copie du ${fb.date || ''} • Note : ${fb.score}/${fb.maxPts} (QCM : ${fb.mcqPts} pts • Code : ${fb.codePts} pts)`;
    document.getElementById('btn-eval-back').classList.remove('hidden');
    document.getElementById('btn-quiz-submit').classList.add('hidden');
    document.getElementById('exam-banner').classList.add('hidden');

    const body = document.getElementById('quiz-body');
    const wrongs = (fb.mcq || []).filter(m => !m.ok);
    const rights = (fb.mcq || []).filter(m => m.ok);
    let out = `<div class="info-box" style="margin-bottom:10px;"><b>Bilan :</b> ${fb.score}/${fb.maxPts} — <b>${rights.length}/${(fb.mcq || []).length}</b> QCM réussis et <b>${(fb.code || []).filter(c => c.ok).length}/${(fb.code || []).length}</b> défis code validés.</div>`;

    if (wrongs.length === 0) {
      out += `<div class="quiz-q" style="border-color:#4ade80;"><div class="quiz-corr-ok">✅ Aucune erreur sur les QCM ! Bravo.</div></div>`;
    } else {
      out += `<div class="eval-section-title">❌ Erreurs aux QCM (${wrongs.length})</div>`;
      wrongs.forEach(m => {
        out += `<div class="quiz-q" style="border-color:#f87171;">
          <div class="quiz-q-title">Q${m.id}. ${escapeHTML(m.q)}</div>
          <div class="quiz-corr-err">❌ Ta réponse : ${escapeHTML(m.chosen)}</div>
          <div class="quiz-corr-ok">✅ Bonne réponse : ${escapeHTML(m.correct)}</div>
        </div>`;
      });
    }

    if ((fb.code || []).length > 0) {
      out += `<div class="eval-section-title">💻 Défis Code C#</div>`;
      fb.code.forEach(c => {
        out += `<div class="quiz-q" style="border-color:${c.ok ? '#4ade80' : '#f87171'};">
          <div class="quiz-q-title">Q${c.id}. ${escapeHTML(c.q)}</div>
          <div class="${c.ok ? 'quiz-corr-ok' : 'quiz-corr-err'}">${c.ok ? '✅ Validé (4/4 pts)' : '❌ Non validé (0/4 pts)' + (c.errMsg ? ' — ' + escapeHTML(c.errMsg) : '')}</div>
          <pre class="doc-code" style="margin-top:6px;">${escapeHTML(c.code || '(vide)')}</pre>
        </div>`;
      });
    }

    body.innerHTML = out;
    document.getElementById('quiz-score-banner').textContent = `Feedback chargé : ${fb.score}/${fb.maxPts}`;
  } catch (e) {
    toast("❌ Impossible de charger le feedback.");
  }
}

function openEvalHub() {
  window._lastFocusEl = document.activeElement;
  activeEval = null;
  stopExamGuards();
  const camp = getCamp(), cs = getCampState(), evals = getEvalList();
  const campLabel = camp === 'imp' ? 'IMPÉRATIF' : 'POO ONLY';
  const sheetOnline = !!(APPS_SCRIPT_URL && state && state.studentCode);
  const serverOnline = sheetOnline || (isBackendConfigured() && fbReady && !!(fbAuth && fbAuth.currentUser));
  document.getElementById('quiz-title').textContent = `📝 CENTRE D'ÉVALUATIONS — ${campLabel}`;
  document.getElementById('quiz-sub').textContent = serverOnline
    ? "Formatifs = débloqués dès que tous les exercices du chapitre sont réussis. Sommatifs = ouverts par le professeur pour toute la classe (1 essai)."
    : "Mode local hors-ligne : termine les exercices d'un chapitre pour débloquer son formatif.";
  document.getElementById('btn-eval-back').classList.add('hidden');
  document.getElementById('btn-quiz-submit').classList.add('hidden');
  document.getElementById('btn-quiz-diploma').classList.toggle('hidden', !isDiplomaEligible());

  const formatifs = evals.filter(e => e.kind === 'formatif');
  const sommatifs = evals.filter(e => e.kind === 'sommatif');

  const renderCard = (ev) => {
    const rec = (cs.evals && cs.evals[ev.id]) || {};
    const isSomm = ev.kind === 'sommatif';
    const isOfficialDone = isSomm && !!rec.submitted && !!rec.official;
    const scoreTxt = rec.best !== undefined ? `${rec.best}/${ev.maxPts}` : 'Non passé';
    const pill = isOfficialDone
      ? `<span class="eval-pill ok">✅ OFFICIEL (${scoreTxt})</span>`
      : (isSomm
          ? (serverOnline ? `<span class="eval-pill somm">🛡️ SESSION SERVEUR</span>` : `<span class="eval-pill locked">🔒 SERVEUR REQUIS</span>`)
          : `<span class="eval-pill form">${rec.best !== undefined ? 'Meilleur : ' + scoreTxt : 'Entraînement'}</span>`);

    let actionHTML = '';
    if (!isSomm) {
      const prog = getSectorProgress(ev.chapter);
      if (!prog.complete) {
        actionHTML = `<button class="btn-sec" disabled style="width:100%;opacity:0.65;cursor:not-allowed;">🔒 Termine les exercices du Ch.${ev.chapter} (${prog.done}/${prog.total})</button>`;
      } else {
        actionHTML = `<button class="btn-primary" style="padding:6px;font-size:0.78rem;margin:0;" onclick="startEvaluation('${ev.id}')">${rec.best !== undefined ? '🔄 Refaire le formatif' : '▶ Commencer'}</button>`;
      }
    } else if (isOfficialDone) {
      const syncTag = rec.driveSynced ? '☁️ Synchronisé Drive' : '⏳ Enregistré serveur';
      const fbBtn = sheetOnline
        ? `<button class="btn-sec" style="width:100%;margin-top:6px;border-color:#38bdf8;color:#7dd3fc;" onclick="openSommatifFeedback('${ev.id}')">📋 Voir mon feedback / erreurs</button>`
        : '';
      actionHTML = `<div style="font-size:0.72rem;color:#4ade80;">Note officielle : <b>${rec.best}/${ev.maxPts}</b> (${syncTag})${fbBtn}</div>`;
    } else if (serverOnline) {
      actionHTML = `<button class="btn-primary" style="padding:6px;font-size:0.78rem;margin:0;background:#c084fc;color:#fff;" onclick="startServerSommatif('${ev.id}')">🛡️ Démarrer le Sommatif (${ev.durationMin} min)</button>`;
    } else {
      actionHTML = `<div style="font-size:0.72rem;color:#fca5a5;">🔒 Connexion serveur &amp; ouverture professeur requises pour passer un sommatif.</div>`;
    }

    return `<div class="eval-card ${isSomm ? 'sommatif' : ''} ${rec.best !== undefined ? 'done' : ''}">
      <div>
        <h4><span>${ev.code} — ${escapeHTML(ev.title)}</span>${pill}</h4>
        <p style="margin-top:4px;">${escapeHTML(ev.scope)}</p>
      </div>
      <div>${actionHTML}</div>
    </div>`;
  };

  const chapters = getSectorsList().filter(s => !s.secret);
  const byChapterHTML = chapters.map(sec => {
    const f = formatifs.find(e => e.chapter === sec.id);
    const s = sommatifs.find(e => e.chapter === sec.id);
    return `
      <div class="eval-section-title">📂 ${escapeHTML(sec.title)}</div>
      <div class="eval-grid">
        ${f ? renderCard(f) : ''}
        ${s ? renderCard(s) : ''}
      </div>`;
  }).join('');
  document.getElementById('quiz-body').innerHTML = byChapterHTML;
  document.getElementById('quiz-score-banner').textContent = serverOnline
    ? `Campagne ${campLabel} — Mode officiel connecté au serveur.`
    : `Campagne ${campLabel} — Mode entraînement local (non certifiant).`;
  document.getElementById('quiz-modal').style.display = 'flex';
}

function startEvaluation(evalId, serverEval = null) {
  const ev = serverEval || getEvalList().find(x => x.id === evalId); if (!ev) return;
  const cs = getCampState();
  const rec = (cs.evals && cs.evals[evalId]) || {};
  if (ev.kind === 'formatif') {
    const prog = getSectorProgress(ev.chapter);
    if (!prog.complete) { toast(`🔒 Termine d'abord les ${prog.total} exercices du Chapitre ${ev.chapter} (${prog.done}/${prog.total}).`); return; }
  }
  if (ev.kind === 'sommatif') {
    if (!serverEval) { toast("🔒 Ce sommatif doit être ouvert par le professeur."); return; }
    if (rec.submitted && rec.official) { toast("🔒 Ce sommatif a déjà été soumis."); return; }
  }
  activeEval = ev;
  examAltTabs = 0;
  examPastes = 0;

  // Shuffle QCM questions for sommatifs while keeping code challenges at the end
  const nonCode = ev.questions.filter(q => q.type !== 'code');
  const codeQs = ev.questions.filter(q => q.type === 'code');
  activeEvalQuestions = (ev.kind === 'sommatif' ? shuffleList(nonCode) : nonCode).concat(codeQs);

  document.getElementById('quiz-title').textContent = `${ev.kind === 'sommatif' ? '🛡️ SOMMATIF' : '📘 FORMATIF'} ${ev.code} — ${ev.title} (/${ev.maxPts})`;
  document.getElementById('quiz-sub').textContent = ev.scope;
  document.getElementById('btn-eval-back').classList.remove('hidden');
  document.getElementById('btn-quiz-submit').classList.remove('hidden');
  document.getElementById('btn-quiz-submit').disabled = false;
  document.getElementById('btn-quiz-diploma').classList.add('hidden');

  if (ev.kind === 'sommatif') {
    if (typeof ev.serverRemainingSec === 'number' && ev.serverRemainingSec <= 0) {
      activeEval = null;
      toast("⏱️ Temps écoulé côté serveur pour ce sommatif.");
      return;
    }
    document.getElementById('exam-banner').classList.remove('hidden');
    document.querySelector('.side-column')?.classList.add('hidden');
    examRemainingSec = (typeof ev.serverRemainingSec === 'number' && ev.serverRemainingSec > 0)
      ? Math.min(ev.serverRemainingSec, (ev.durationMin || 30) * 60)
      : (ev.durationMin || 30) * 60;
    document.getElementById('exam-alttab').textContent = `👁️ Sorties d'onglet : 0`;
    const pasteEl = document.getElementById('exam-pastes');
    if (pasteEl) pasteEl.textContent = `📋 Collages : 0`;
    const endLabel = (() => {
      if (!ev.serverEndsAt) return '';
      const d = new Date(ev.serverEndsAt);
      if (isNaN(d.getTime())) return '';
      return ` (fin ${String(d.getHours()).padStart(2,'0')}h${String(d.getMinutes()).padStart(2,'0')})`;
    })();
    const updateClock = () => {
      const m = Math.floor(examRemainingSec / 60), s = examRemainingSec % 60;
      document.getElementById('exam-timer').textContent = `⏱️ ${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}${endLabel}`;
      if (examRemainingSec <= 0) {
        clearInterval(examTimerInterval);
        toast("⏱️ Temps écoulé ! Soumission automatique de ton sommatif...");
        submitActiveEval(true);
      }
      examRemainingSec--;
    };
    updateClock();
    examTimerInterval = setInterval(updateClock, 1000);
  }

  document.getElementById('quiz-body').innerHTML = activeEvalQuestions.map((item, idx) => {
    if (item.type === 'mcq') {
      const indexedOpts = item.opts.map((o, oi) => ({ text: o, origIdx: oi }));
      const displayOpts = ev.kind === 'sommatif' ? shuffleList(indexedOpts) : indexedOpts;
      const opts = displayOpts.map(o => `<label class="quiz-opt"><input type="radio" name="qq_${item.id}" value="${o.origIdx}" onchange="renderExamProgressPills()"> ${escapeHTML(o.text)}</label>`).join('');
      return `<div class="quiz-q" id="qbox_${item.id}"><div class="quiz-q-title">${idx + 1}. (${item.pts} pt) ${escapeHTML(item.q)}</div>${opts}<div id="qfb_${item.id}"></div></div>`;
    }
    if (item.type === 'text') {
      return `<div class="quiz-q" id="qbox_${item.id}"><div class="quiz-q-title">${idx + 1}. (${item.pts} pt) ${escapeHTML(item.q)}</div><input type="text" class="quiz-input" id="qt_${item.id}" oninput="renderExamProgressPills()" placeholder="Écris la ligne C#..." autocomplete="off"><div id="qfb_${item.id}"></div></div>`;
    }
    // Live C# code challenge inside Sommatif!
    return `<div class="quiz-q" id="qbox_${item.id}" style="border-color:#c084fc;">
      <div class="quiz-q-title">${idx + 1}. (${item.pts} pts) ${escapeHTML(item.q)}</div>
      <textarea class="exam-code-area" id="qc_${item.id}" spellcheck="false">${escapeHTML(item.starter)}</textarea>
      <div class="exam-code-bar">
        <button class="btn-sec" style="border-color:#4ade80;color:#4ade80;" onclick="testExamCodeQuestion(${item.id})">▶ Tester mon code C#</button>
        <span id="qcode_st_${item.id}" class="c-muted" style="font-size:0.74rem;">Non testé</span>
      </div>
      <div id="qfb_${item.id}"></div>
    </div>`;
  }).join('');
  document.getElementById('btn-quiz-submit').textContent = 'Valider mes réponses';
  renderExamProgressPills();

  // Enable Tab indentation & paste detection inside exam code textareas
  for (const cq of codeQs) {
    const ta = document.getElementById('qc_' + cq.id);
    if (!ta) continue;
    if (ev.kind === 'sommatif') {
      ta.addEventListener('paste', () => {
        examPastes++;
        const pe = document.getElementById('exam-pastes');
        if (pe) pe.textContent = `📋 Collages : ${examPastes}`;
        toast(`⚠️ Collage détecté et journalisé (${examPastes})`);
      });
    }
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart, end = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(end);
        ta.selectionStart = ta.selectionEnd = s + 4;
      }
    });
  }

  document.getElementById('quiz-score-banner').textContent = `${activeEvalQuestions.length} questions — Total sur ${ev.maxPts} points`;
  document.getElementById('quiz-body').scrollTop = 0;
}

function runExamCodeQuestionPromise(item, rawCode) {
  return new Promise(resolve => {
    executeCSharpMissionAsync(rawCode, { docId: item.docId || 'imp_func', mustHave: item.mustHave || [], tests: item.tests }, resolve);
  });
}

async function testExamCodeQuestion(qId) {
  const item = activeEvalQuestions.find(x => x.id === qId); if (!item) return;
  const ta = document.getElementById('qc_' + qId);
  const st = document.getElementById('qcode_st_' + qId);
  const fb = document.getElementById('qfb_' + qId);
  st.textContent = "Exécution des tests...";
  const res = await runExamCodeQuestionPromise(item, ta.value);
  if (res.compilerError) {
    st.innerHTML = `<span class="c-red">Erreur de compilation</span>`;
    fb.innerHTML = `<div class="quiz-corr-err">❌ ${escapeHTML(res.compilerError)}</div>`;
    return;
  }
  const passed = res.testResults.filter(t => t.pass).length;
  const total = res.testResults.length;
  st.innerHTML = res.ok ? `<span class="c-green">✅ ${passed}/${total} tests réussis</span>` : `<span class="c-yellow">${passed}/${total} tests réussis</span>`;
  fb.innerHTML = res.testResults.map(t => `<div class="test-row ${t.pass ? 'pass' : 'fail'}">${t.pass ? '✅' : '❌'} ${escapeHTML(t.label)} — ${escapeHTML(t.detail)}</div>`).join('');
  renderExamProgressPills();
}

async function submitActiveEval(forcedByTimer = false, skipConfirm = false) {
  if (!activeEval || isSubmittingEval) return;
  const ev = activeEval;
  if (ev.kind === 'sommatif' && !forcedByTimer && !skipConfirm) {
    const mcqs = activeEvalQuestions.filter(q => q.type === 'mcq');
    const codes = activeEvalQuestions.filter(q => q.type === 'code');
    const mcqDone = mcqs.filter(q => !!document.querySelector(`input[name="qq_${q.id}"]:checked`)).length;
    const codeTested = codes.filter(q => {
      const st = document.getElementById('qcode_st_' + q.id)?.textContent || '';
      return st !== 'Non testé' && st.length > 0;
    }).length;
    const warn = (mcqDone < mcqs.length || codeTested < codes.length)
      ? `<div class="warn-box">⚠️ Certaines questions ne sont pas encore complétées ou testées !</div>`
      : `<div class="info-box">✅ Toutes les questions ont été abordées.</div>`;
    document.getElementById('exam-confirm-body').innerHTML =
      `<p>Tu es sur le point d'envoyer <b>définitivement</b> ce sommatif (1 seul essai).</p>` +
      `<ul style="margin:8px 0 8px 18px;"><li>QCM répondues : <b>${mcqDone} / ${mcqs.length}</b></li><li>Défis code testés : <b>${codeTested} / ${codes.length}</b></li></ul>` + warn;
    document.getElementById('exam-confirm-modal').style.display = 'flex';
    return;
  }
  isSubmittingEval = true;
  const btnSub = document.getElementById('btn-quiz-submit');
  if (btnSub) btnSub.disabled = true;

  if (ev.kind === 'sommatif' && ev.viaAppsScript && APPS_SCRIPT_URL && state && state.studentCode) {
    if (forcedByTimer) {
      document.querySelectorAll('#quiz-body input, #quiz-body textarea').forEach(el => { el.disabled = true; });
    }
    try {
      document.getElementById('quiz-score-banner').textContent = "⏳ Correction et envoi vers le carnet professeur...";
      const mcqAnswers = {};
      let codePts = 0;
      const codeDetails = [];
      const codeSubmissions = [];
      for (const q of ev.questions) {
        if (q.type === 'mcq') {
          const sel = document.querySelector(`input[name="qq_${q.id}"]:checked`);
          if (sel) mcqAnswers[q.id] = parseInt(sel.value, 10);
        } else if (q.type === 'code') {
          const ta = document.getElementById(`qc_${q.id}`);
          const userCode = ta ? ta.value : '';
          let passed = false;
          let errMsg = '';
          if (userCode.trim()) {
            const r = await runExamCodeQuestionPromise(q, userCode); // P1-3: identical rules to test button!
            passed = !!(r && r.ok);
            if (!passed && r) {
              if (r.compilerError) errMsg = r.compilerError;
              else if (Array.isArray(r.testResults)) {
                errMsg = r.testResults.filter(t => !t.pass).map(t => `${t.label}: ${t.detail}`).join(' | ');
              }
            }
          } else {
            errMsg = 'Aucun code saisi.';
          }
          if (passed) codePts += (q.pts || 4);
          codeDetails.push(`Q${q.id}:${passed ? 'OK' : 'KO'}`);
          codeSubmissions.push({ qId: q.id, passed, errMsg: errMsg.slice(0, 600), code: userCode.slice(0, 12000) });
        }
      }
      const resp = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'submit_sommatif',
          code: state.studentCode,
          evalId: ev.id,
          mcqAnswers,
          codePts,
          codeDetails: codeDetails.join(', '),
          codeSubmissions,
          altTabs: examAltTabs || 0,
          pastes: examPastes || 0
        })
      });
      const data = await resp.json();
      if (!data || data.status !== 'ok') throw new Error((data && data.message) || "Refus Google Sheet");
      stopExamGuards(); // P1-4: stop guards ONLY after confirmed server acceptance
      const cs = getCampState();
      if (!cs.evals) cs.evals = {};
      cs.evals[ev.id] = { best: data.score, last: data.score, official: true, submitted: true, driveSynced: true, altTabs: examAltTabs || 0 };
      saveState();
      sfx(data.score >= (data.maxPts || 20) * 0.6 ? 'win' : 'ok');
      const mcqMax = data.mcqMax ?? ev.questions.filter(q => q.type === 'mcq').reduce((s, q) => s + (q.pts || 1), 0); // P2-2
      const codeMax = data.codeMax ?? ev.questions.filter(q => q.type === 'code').reduce((s, q) => s + (q.pts || 4), 0); // P2-2
      const htTag = data.horsTemps && data.horsTemps !== 'NON' ? ` • <span style="color:#fb923c">⏱️ Dépassement : ${escapeHTML(data.horsTemps)}</span>` : '';
      document.getElementById('quiz-score-banner').innerHTML = `✅ Sommatif enregistré dans le carnet professeur : <b style="color:#4ade80">${data.score} / ${data.maxPts}</b> (QCM : ${data.mcqPts}/${mcqMax} • Code : ${data.codePts}/${codeMax}${htTag})`;
      if (btnSub) btnSub.classList.add('hidden');
      if (isDiplomaEligible()) document.getElementById('btn-quiz-diploma').classList.remove('hidden');
      activeEval = null;
      isSubmittingEval = false;
      if (btnSub) { btnSub.disabled = false; btnSub.textContent = 'Valider mes réponses'; }
      updateAllUI();
      return;
    } catch (err) {
      showPersistAlert("Erreur réseau à la soumission : " + err.message + " — Clique sur 'Réessayer l'envoi'.");
      document.getElementById('quiz-score-banner').innerHTML = `<span style="color:#f87171">❌ Échec d'envoi réseau. Tes réponses sont conservées : clique sur Réessayer.</span>`;
      isSubmittingEval = false;
      if (btnSub) { btnSub.disabled = false; btnSub.textContent = "🔄 Réessayer l'envoi"; }
      return;
    }
  }
  document.getElementById('quiz-score-banner').textContent = "Correction automatique en cours...";

  let score = 0;
  for (const item of activeEvalQuestions) {
    const fb = document.getElementById('qfb_' + item.id);
    if (item.type === 'mcq') {
      const sel = document.querySelector(`input[name="qq_${item.id}"]:checked`);
      const val = sel ? parseInt(sel.value, 10) : -1;
      if (val === item.ans) { score += item.pts; fb.innerHTML = `<div class="quiz-corr-ok">✅ Correct (+${item.pts} pt)</div>`; }
      else fb.innerHTML = `<div class="quiz-corr-err">❌ ${ev.kind === 'formatif' ? 'Attendu : <b>' + escapeHTML(item.opts[item.ans]) + '</b>' : 'Incorrect (0 pt)'}</div>`;
    } else if (item.type === 'text') {
      const val = (document.getElementById('qt_' + item.id)?.value || '').trim().replace(/\s+/g, ' ');
      if (item.check(val)) { score += item.pts; fb.innerHTML = `<div class="quiz-corr-ok">✅ Correct (+${item.pts} pt)</div>`; }
      else fb.innerHTML = `<div class="quiz-corr-err">❌ ${ev.kind === 'formatif' ? 'Attendu : <b>' + escapeHTML(item.sol) + '</b>' : 'Incorrect (0 pt)'}</div>`;
    } else if (item.type === 'code') {
      const rawCode = document.getElementById('qc_' + item.id)?.value || '';
      const res = await runExamCodeQuestionPromise(item, rawCode);
      if (res.compilerError) {
        fb.innerHTML = `<div class="quiz-corr-err">❌ Erreur de compilation (0/${item.pts} pts) : ${escapeHTML(res.compilerError)}</div>`;
      } else {
        const passed = res.testResults.filter(t => t.pass).length;
        const total = Math.max(1, res.testResults.length);
        const earned = Math.round((passed / total) * item.pts * 2) / 2; // demi-points possibles
        score += earned;
        fb.innerHTML = `<div class="${earned === item.pts ? 'quiz-corr-ok' : 'quiz-corr-err'}">${earned === item.pts ? '✅' : '⚠️'} Code C# : ${passed}/${total} tests passés (+${earned}/${item.pts} pts)</div>`;
      }
    }
  }

  const cs = getCampState();
  if (!cs.evals) cs.evals = {};
  const prev = cs.evals[ev.id] || {};
  const attempts = (prev.attempts || 0) + 1;
  const best = (prev.best === undefined || score > prev.best) ? score : prev.best;
  cs.evals[ev.id] = {
    code: ev.code,
    kind: ev.kind,
    best,
    last: score,
    maxPts: ev.maxPts,
    attempts,
    unlocked: true,
    locked: ev.kind === 'sommatif',
    altTabs: ev.kind === 'sommatif' ? examAltTabs : 0,
    submittedAt: new Date().toISOString()
  };

  if (ev.kind === 'sommatif') {
    cs.testAttempts = (cs.testAttempts || 0) + 1;
    cs.lastTestScore = score;
    if (cs.testScore === undefined || score > cs.testScore) cs.testScore = score;
    if (score >= 16) unlockCard(getCamp() === 'imp' ? 'i_lyra' : 'p_lyra', true);
  }

  stopExamGuards();
  activeEval = null;
  saveState();
  syncStateToFirebase(true);
  sfx(score >= ev.maxPts * 0.6 ? 'win' : 'ok');

  const elig = isDiplomaEligible();
  document.getElementById('quiz-score-banner').innerHTML =
    `RÉSULTAT ${ev.code} : <span style="color:#4ade80;font-size:1.02rem;">${score} / ${ev.maxPts}</span>` +
    (ev.kind === 'sommatif' ? ` (Verrouillé • Alt-Tab : ${cs.evals[ev.id].altTabs})` : ` (Meilleure : ${best}/${ev.maxPts})`);
  document.getElementById('btn-quiz-submit').classList.add('hidden');
  document.getElementById('btn-quiz-diploma').classList.toggle('hidden', !elig);
  document.getElementById('quiz-body').scrollTop = 0;
  isSubmittingEval = false;
  if (btnSub) btnSub.disabled = false;
  updateAllUI();

  // Auto-upload updated scores to teacher's Google Sheet (+ PDF if diploma eligible)
  uploadToTeacherServer(true, elig);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h); ctx.lineTo(x+r,y+h);
  ctx.quadraticCurveTo(x,y+h,x,y+h-r); ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
}

function renderDiplomaCanvas() {
  const W = 1684, H = 1190, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  const camp = getCamp(), cs = getCampState(), catalog = getCardsCatalog();
  const ownedCards = Object.keys(cs.cards).length, shinyCards = Object.values(cs.cards).filter(c => c.shiny).length;
  const mainList = getMainMissions(), secList = getSecretMissions();
  const mainDone = mainList.filter(x => cs.done[x.id]).length, secDone = secList.filter(x => cs.done[x.id]).length;
  const campLabel = camp === 'imp' ? 'IMPÉRATIF' : 'POO ONLY';
  const s1 = cs.evals?.[camp + '_s1']?.best, s2 = cs.evals?.[camp + '_s2']?.best;
  const finalScore = getFinalSommatifScore();
  const certCode = `SUPERCS-${camp.toUpperCase()}-${state.fname.toUpperCase().slice(0,4)}-${finalScore}N-${shinyCards}SH-${simpleHash(state.fname+state.score+shinyCards+camp).slice(0,4).toUpperCase()}`;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#070d1d'); bg.addColorStop(0.5, '#0e1b38'); bg.addColorStop(1, '#172546');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 24); ctx.lineWidth = 6; ctx.strokeStyle = '#facc15'; ctx.stroke();
  drawRoundedRect(ctx, 50, 50, W - 100, H - 100, 18); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(250,204,21,0.75)'; ctx.stroke();
  drawSpriteOnCtx(ctx, SPRITES.cosmo, W / 2 - 125, 76, 6);
  drawSpriteOnCtx(ctx, SPRITES.lyra, W / 2 + 30, 94, 6);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 21px Consolas, monospace';
  ctx.fillText(`ACADÉMIE SPATIALE AURALIS — BILAN & DIPLÔME SUPER C# (${campLabel})`, W / 2, 208);
  ctx.fillStyle = '#facc15'; ctx.font = 'bold 48px Consolas, monospace';
  ctx.fillText(`DIPLÔME SUPER C# : ${campLabel}`, W / 2, 268);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '24px Consolas, monospace';
  ctx.fillText('Décerné à', W / 2, 312);
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 44px Consolas, monospace';
  ctx.fillText(`${state.fname} ${state.lname}${state.cls ? ' (' + state.cls + ')' : ''}`.toUpperCase().slice(0, 42), W / 2, 370);

  const noteBadge = `MOYENNE SOMMATIFS ${campLabel} : ${finalScore ?? '-'} / 20`;
  ctx.font = 'bold 26px Consolas, monospace';
  const nw = Math.max(600, ctx.measureText(noteBadge).width + 60);
  drawRoundedRect(ctx, W / 2 - nw / 2, 396, nw, 54, 12);
  ctx.fillStyle = '#064e3b'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#4ade80'; ctx.stroke();
  ctx.fillStyle = '#4ade80'; ctx.fillText(noteBadge, W / 2, 432);

  ctx.fillStyle = '#e2e8f0'; ctx.font = '21px Consolas, monospace';
  ctx.fillText(`Missions : ${mainDone}/${mainList.length} (+${secDone}/${secList.length} ★)  |  Score : ${state.score} pts  |  Cartes : ${ownedCards}/${catalog.length} (★ ${shinyCards} Shiny)`, W / 2, 488);

  ctx.font = 'bold 22px Consolas, monospace';
  const cw = Math.max(620, ctx.measureText(certCode).width + 60);
  drawRoundedRect(ctx, W / 2 - cw / 2, 510, cw, 46, 10);
  ctx.fillStyle = '#050a14'; ctx.fill();
  ctx.save(); ctx.setLineDash([8, 6]); ctx.lineWidth = 2.5; ctx.strokeStyle = '#4ade80'; ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#4ade80'; ctx.fillText('ID SUIVI : ' + certCode, W / 2, 541);

  const cols = 8, padX = 76, startY = 584, gapX = 12, gapY = 14;
  const cardW = Math.floor((W - padX * 2 - gapX * (cols - 1)) / cols), cardH = 152;
  catalog.slice(0, 24).forEach((c, idx) => {
    const x = padX + (idx % cols) * (cardW + gapX), y = startY + Math.floor(idx / cols) * (cardH + gapY);
    const own = cs.cards[c.id], isSh = !!(own && own.shiny);
    drawRoundedRect(ctx, x, y, cardW, cardH, 10);
    if (!own) {
      ctx.fillStyle = 'rgba(9,18,36,0.45)'; ctx.fill();
      ctx.save(); ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeStyle = '#475569'; ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#64748b'; ctx.font = 'bold 30px Consolas, monospace'; ctx.fillText('?', x + cardW / 2, y + 78);
      ctx.font = '13px Consolas, monospace'; ctx.fillText(c.name.slice(0, 15), x + cardW / 2, y + 128);
    } else {
      ctx.fillStyle = isSh ? '#1c1638' : '#091224'; ctx.fill();
      ctx.lineWidth = isSh ? 3 : 2; ctx.strokeStyle = isSh ? '#facc15' : '#38bdf8'; ctx.stroke();
      const grid = SPRITES[c.sprite] || SPRITES.cosmo, sc = grid.length > 12 ? 4 : 5;
      drawSpriteOnCtx(ctx, grid, x + (cardW - grid[0].length * sc) / 2, y + 18, sc);
      ctx.fillStyle = isSh ? '#fef08a' : '#e2e8f0'; ctx.font = `${isSh ? 'bold ' : ''}13px Consolas, monospace`;
      ctx.fillText(((isSh ? '★ ' : '') + c.name).slice(0, 16), x + cardW / 2, y + 130);
    }
  });

  ctx.fillStyle = '#64748b'; ctx.font = '16px Consolas, monospace';
  ctx.fillText(`SUPER C# — Émis le ${new Date().toLocaleDateString('fr-BE')} (sous réserve de validation enseignant)`, W / 2, H - 60);
  return { cv, certCode };
}

function jpegBytesToA4LandscapePDF(jpegBytes, imgW, imgH) {
  const enc = new TextEncoder(), pw = '841.89', ph = '595.28';
  const contentStream = enc.encode(`q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q\n`);
  const chunks = [], offsets = []; let pos = 0;
  const pushBytes = u8 => { chunks.push(u8); pos += u8.length; };
  const pushStr = s => pushBytes(enc.encode(s));
  pushBytes(new Uint8Array([0x25,0x50,0x44,0x46,0x2D,0x31,0x2E,0x34,0x0A,0x25,0xE2,0xE3,0xCF,0xD3,0x0A]));
  offsets.push(pos); pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  offsets.push(pos); pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  offsets.push(pos); pushStr(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
  offsets.push(pos); pushStr(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
  pushBytes(jpegBytes); pushStr('\nendstream\nendobj\n');
  offsets.push(pos); pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n`);
  pushBytes(contentStream); pushStr('endstream\nendobj\n');
  const xrefPos = pos;
  pushStr(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  for (const off of offsets) pushStr(String(off).padStart(10, '0') + ' 00000 n \n');
  pushStr(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);
  const out = new Uint8Array(pos); let cursor = 0;
  for (const c of chunks) { out.set(c, cursor); cursor += c.length; }
  return out;
}

function uint8ToBase64(u8) {
  let bin = '';
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(bin);
}

function generateDiplomaPDFBytes() {
  const { cv } = renderDiplomaCanvas();
  const bin = atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]);
  const jpegBytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) jpegBytes[i] = bin.charCodeAt(i);
  return jpegBytesToA4LandscapePDF(jpegBytes, cv.width, cv.height);
}

function downloadDiplomaPDF() {
  if (!isDiplomaEligible()) { toast("🔒 Diplôme non encore débloqué."); return; }
  const pdfBytes = generateDiplomaPDFBytes();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url;
  a.download = `Diplome_SuperCSharp_${getCamp().toUpperCase()}_${state.lname}_${state.fname}.pdf`;
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast("Diplôme PDF téléchargé !");
}

function buildCompactCloudState() {
  if (!state) return "";
  try {
    const { studentCode: _sc, ...cleanState } = state; // P1-6: strip studentCode from stateJson
    let raw = JSON.stringify(cleanState);
    if (raw.length <= 45000) return raw;
    const slim = JSON.parse(raw);
    for (const c of ['imp', 'poo']) {
      if (slim.camp && slim.camp[c]) {
        slim.camp[c].bestCode = {};
        if (JSON.stringify(slim).length > 45000) slim.camp[c].drafts = {};
      }
    }
    raw = JSON.stringify(slim);
    return raw.length <= 48000 ? raw : "";
  } catch (e) { return ""; }
}

let lastTeacherUploadTs = 0;
async function uploadToTeacherServer(force = false, includePdf = false) {
  const statusEl = document.getElementById('diploma-drive-status');
  if (APPS_SCRIPT_URL && state && state.studentCode) {
    const now = Date.now();
    if (!force && (now - lastTeacherUploadTs) < 60000) return; // P1-7: throttle to max 1 / 60s
    lastTeacherUploadTs = now;
    if (statusEl) statusEl.textContent = "☁️ Envoi vérifié vers le Google Sheet professeur...";
    try {
      const camp = getCamp(), cs = getCampState();
      const mainList = getMainMissions(), secList = getSecretMissions();
      const mainDone = mainList.filter(x => cs.done[x.id]).length;
      const secDone = secList.filter(x => cs.done[x.id]).length;
      const shinyCards = Object.values(cs.cards).filter(c => c.shiny).length;
      const evs = cs.evals || {};
      const nbCh = camp === 'imp' ? 10 : 8;
      const formScores = [];
      for (let i = 1; i <= nbCh; i++) {
        const fv = evs[`${camp}_f${i}`]?.best;
        formScores.push(fv !== undefined ? fv : "");
      }
      const resp = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'sync',
          code: state.studentCode,
          campaign: camp === 'imp' ? 'IMPERATIF' : 'POO',
          missionsDone: mainDone,
          missionsTotal: mainList.length,
          secretDone: secDone,
          score: state.score,
          shiny: shinyCards,
          formatifs: formScores,
          currentMission: getCurrentMission()?.code || '',
          currentMissionErrors: cs.errors?.[getCurrentMission()?.id] || 0,
          stateJson: buildCompactCloudState()
        })
      });
      const json = await resp.json();
      if (json && json.status === 'ok') {
        lastCloudSyncFail = false;
        setSaveIndicator(true);
        if (statusEl) statusEl.innerHTML = `<span style="color:#4ade80">✅ Résultats enregistrés dans le Google Sheet professeur (${escapeHTML(json.student || '')}) !</span>`;
        if (force) toast("☁️ Synchronisé dans le carnet professeur !");
      } else {
        throw new Error((json && json.message) || "Refus Google Sheet");
      }
    } catch (err) {
      lastCloudSyncFail = true;
      setSaveIndicator(false, 'Non synchronisé (cliquer)');
      if (statusEl) statusEl.innerHTML = `<span style="color:#f87171">❌ Échec d'envoi (${escapeHTML(err.message)}).</span>`;
    }
    return;
  }
  if (!isBackendConfigured() || !fbAuth || !fbAuth.currentUser) {
    if (statusEl) statusEl.innerHTML = `<span style="color:#fde68a">💾 Mode local : synchronisation Drive officielle réservée au mode serveur authentifié.</span>`;
    return;
  }
  if (statusEl) statusEl.textContent = "☁️ Vérification serveur et synchronisation Google Drive...";
  try {
    const token = await fbAuth.currentUser.getIdToken();
    const camp = getCamp();
    const resp = await fetch(getApiBaseUrl() + '/api/diploma/issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ campaign: camp, force: !!force })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || ('HTTP ' + resp.status));
    const cs = getCampState();
    cs.officialCertId = data.certificateId || cs.officialCertId;
    saveState();
    if (data.driveSynced) {
      if (statusEl) statusEl.innerHTML = `<span style="color:#4ade80">✅ Certificat officiel ${escapeHTML(data.certificateId)} enregistré et synchronisé sur Drive !</span>`;
      toast("☁️ Certificat officiel confirmé sur Drive !");
    } else {
      if (statusEl) statusEl.innerHTML = `<span style="color:#fde68a">⚠️ Résultat officiel enregistré (${escapeHTML(data.certificateId)}), export Drive en file d'attente de reprise.</span>`;
    }
  } catch (err) {
    if (statusEl) statusEl.innerHTML = `<span style="color:#f87171">❌ Synchronisation refusée ou échouée : ${escapeHTML(err.message)}</span>`;
    showPersistAlert("Échec de synchronisation serveur : " + err.message);
  }
}

async function openTeacherDashboard() {
  window._lastFocusEl = document.activeElement;
  document.getElementById('teacher-modal').style.display = 'flex';
  await refreshTeacherDashboard();
}

async function refreshTeacherDashboard() {
  const body = document.getElementById('teacher-body');
  const st = document.getElementById('teacher-status');
  if (!isBackendConfigured() || !fbAuth || !fbAuth.currentUser) {
    body.innerHTML = `<div class="warn-box">Connecte-toi avec un compte Firebase disposant du rôle <b>teacher</b> et un backend configuré (<code>config.js</code>).</div>`;
    return;
  }
  st.textContent = "Chargement des données professeur...";
  try {
    const token = await fbAuth.currentUser.getIdToken();
    const resp = await fetch(getApiBaseUrl() + '/api/teacher/overview', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || ('HTTP ' + resp.status));
    body.innerHTML = `
      <div class="info-box">
        <b>Classes actives :</b> ${(data.classes || []).length} | <b>Élèves :</b> ${(data.students || []).length} | <b>Synchro Drive en attente :</b> ${data.pendingDriveJobs || 0}
        <button class="btn-sec" style="margin-left:10px;" onclick="teacherRetryDriveSync()">🔄 Relancer synchro Drive</button>
      </div>
      <div class="eval-section-title">📂 Ouvrir / Fermer une session Sommative</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
        <input id="t-cls" class="unlock-inp" style="max-width:120px;" placeholder="Classe (ex: 5TTi)">
        <input id="t-eval" class="unlock-inp" style="max-width:120px;" placeholder="ID (ex: imp_s1)">
        <input id="t-dur" class="unlock-inp" style="max-width:90px;" type="number" value="30" placeholder="Min">
        <button class="btn-buy" onclick="teacherOpenSession()">Ouvrir session</button>
      </div>
      <div class="eval-section-title">📊 Tentatives Sommatives Récentes</div>
      <table class="teacher-table">
        <thead><tr><th>Élève</th><th>Classe</th><th>Éval</th><th>Note</th><th>Statut</th><th>Alt-Tab</th><th>Action</th></tr></thead>
        <tbody>
          ${(data.attempts || []).map(a => `
            <tr>
              <td>${escapeHTML(a.studentName || a.uid)}</td>
              <td>${escapeHTML(a.classId || '-')}</td>
              <td>${escapeHTML(a.evalId)}</td>
              <td><b>${a.score ?? '-'} / ${a.maxPts || 20}</b></td>
              <td>${escapeHTML(a.status)}</td>
              <td>${a.altTabs || 0}</td>
              <td><button class="btn-sec" onclick="teacherReopenAttempt('${escapeHTML(a.attemptId)}')">Réautoriser</button></td>
            </tr>`).join('') || '<tr><td colspan="7" class="c-muted">Aucune tentative enregistrée.</td></tr>'}
        </tbody>
      </table>`;
    st.textContent = "✅ Données serveur à jour.";
  } catch (err) {
    body.innerHTML = `<div class="warn-box">❌ Erreur Espace Professeur : ${escapeHTML(err.message)}</div>`;
    st.textContent = "Erreur de chargement.";
  }
}

async function teacherOpenSession() {
  const classId = document.getElementById('t-cls').value.trim();
  const evalId = document.getElementById('t-eval').value.trim();
  const durationMin = parseInt(document.getElementById('t-dur').value, 10) || 30;
  if (!classId || !evalId) return toast("Renseigne la classe et l'ID d'évaluation.");
  const token = await fbAuth.currentUser.getIdToken();
  const r = await fetch(getApiBaseUrl() + '/api/teacher/sessions', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify({ classId, evalId, durationMin, open: true })
  });
  const d = await r.json();
  toast(r.ok ? `✅ Session ${evalId} ouverte pour ${classId}` : `❌ ${d.error}`);
  refreshTeacherDashboard();
}

async function teacherReopenAttempt(attemptId) {
  const reason = prompt("Motif de réautorisation (journalisé) :");
  if (!reason) return;
  const token = await fbAuth.currentUser.getIdToken();
  const r = await fetch(getApiBaseUrl() + '/api/teacher/reopen', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify({ attemptId, reason })
  });
  const d = await r.json();
  toast(r.ok ? "✅ Tentative réautorisée (motif journalisé)." : `❌ ${d.error}`);
  refreshTeacherDashboard();
}

async function teacherRetryDriveSync() {
  const token = await fbAuth.currentUser.getIdToken();
  const r = await fetch(getApiBaseUrl() + '/api/teacher/sync-drive/retry', {
    method: 'POST', headers: { 'Authorization': 'Bearer ' + token }
  });
  const d = await r.json();
  toast(r.ok ? `🔄 Relance effectuée (${d.processed || 0} traités).` : `❌ ${d.error}`);
  refreshTeacherDashboard();
}

function openDiploma() {
  const cs = getCampState(), camp = getCamp(), catalog = getCardsCatalog();
  const mainList = getMainMissions(), secList = getSecretMissions();
  const mainDone = mainList.filter(x => cs.done[x.id]).length;
  if (!isDiplomaEligible(camp)) {
    const missing = [];
    if (mainDone < mainList.length) missing.push(`terminer les missions principales (${mainDone}/${mainList.length})`);
    const somms = (EVALUATIONS_DB[camp] || []).filter(e => e.kind === 'sommatif');
    const missingSomms = somms.filter(e => !(cs.evals && cs.evals[e.id] && cs.evals[e.id].official === true && cs.evals[e.id].best !== undefined)).map(e => e.code);
    if (missingSomms.length > 0) missing.push(`passer tous les sommatifs officiels (manquants : ${missingSomms.join(', ')})`);
    const sc = getFinalSommatifScore(camp);
    if (sc === undefined || sc < DIPLOMA_MIN_SCORE) missing.push(`obtenir une moyenne >= ${DIPLOMA_MIN_SCORE}/20 aux sommatifs (actuel : ${sc ?? 'non passé'})`);
    toast(`🔒 Diplôme verrouillé : il faut ${missing.join(' ET ')}.`);
    return;
  }
  const { certCode } = renderDiplomaCanvas();
  const ownedCards = Object.keys(cs.cards).length, shinyCards = Object.values(cs.cards).filter(c => c.shiny).length;
  const secDone = secList.filter(x => cs.done[x.id]).length;
  const campLabel = camp === 'imp' ? 'IMPÉRATIF' : 'POO ONLY';
  const s1 = cs.evals?.[camp + '_s1']?.best ?? '-';
  const s2 = cs.evals?.[camp + '_s2']?.best ?? '-';
  document.getElementById('diploma-svg').innerHTML = makeSVG(SPRITES.cosmo, 56) + makeSVG(SPRITES.lyra, 56);
  document.getElementById('diploma-title').textContent = `DIPLÔME SUPER C# — ${campLabel}`;
  document.getElementById('diploma-student').textContent = `${state.fname} ${state.lname}` + (state.cls ? ` (${state.cls})` : '');
  document.getElementById('diploma-subtitle').innerHTML = `Moyenne des Sommatifs ${campLabel} : <b style="color:#4ade80;font-size:1.05rem;">${getFinalSommatifScore()}/20</b>`;
  document.getElementById('diploma-stats').textContent = `Missions : ${mainDone}/${mainList.length} (+${secDone}/${secList.length} ★) | Score : ${state.score} pts | Cartes : ${ownedCards}/${catalog.length} (★ ${shinyCards} Shiny)`;
  document.getElementById('diploma-cert').textContent = `ID SUIVI : ${certCode}`;
  document.getElementById('diploma-cards').innerHTML = catalog.map(c => {
    const own = cs.cards[c.id], cls = !own ? 'missing' : (own.shiny ? 'shiny' : '');
    const svg = own ? makeSVG(SPRITES[c.sprite] || SPRITES.cosmo, 24) : '<div>?</div>';
    return `<div class="dip-card ${cls}">${svg}<div>${own && own.shiny ? '★ ' : ''}${escapeHTML(c.name)}</div></div>`;
  }).join('');
  document.getElementById('diploma-modal').style.display = 'flex';
  uploadToTeacherServer(false, true);
}
