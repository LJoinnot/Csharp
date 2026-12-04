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
  if (e.key === 'F9') {
    if (state) { e.preventDefault(); toggleProjectorMode(); }
    return;
  }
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
    if (document.body.classList.contains('projector-mode')) { toggleProjectorMode(); return; }
    const spm = document.getElementById('sprint-modal');
    if (spm && spm.style.display === 'flex') { closeSprintModal(); return; }
    const flm = document.getElementById('flash-modal');
    if (flm && flm.style.display === 'flex') { closeFlashQuizModal(); return; }
    ['teacher-modal', 'card-modal', 'vault-modal', 'diploma-modal', 'booster-modal', 'tracer-modal', 'uml-modal', 'mastery-modal', 'trophies-modal', 'diff-modal', 'sandbox-modal'].forEach(id => {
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
let cloudDirty = false;
function retryCloudSyncIfNeeded() {
  if (lastCloudSyncFail && APPS_SCRIPT_URL && state && state.studentCode) {
    toast("☁️ Nouvelle tentative de synchronisation...");
    uploadToTeacherServer(true, false);
  }
}
function saveState() {
  if (!state) return false;
  state.updatedAt = new Date().toISOString();
  cloudDirty = true;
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
  if (state) {
    saveCurrentDraft();
    saveState();
    flushTeacherSyncKeepalive();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state && APPS_SCRIPT_URL && state.studentCode && cloudDirty) {
    if (!activeEval || activeEval.kind !== 'sommatif') {
      saveCurrentDraft();
      saveState();
      if ((Date.now() - lastTeacherUploadTs) >= 15000) flushTeacherSyncKeepalive();
    }
  }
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

function findMatchingBracketPair(code, caretPos) {
  const opens = { '{': '}', '(': ')', '[': ']' };
  const closes = { '}': '{', ')': '(', ']': '[' };
  const checkIdx = (idx) => idx >= 0 && idx < code.length && (opens[code[idx]] || closes[code[idx]]);
  let idx = checkIdx(caretPos) ? caretPos : (checkIdx(caretPos - 1) ? caretPos - 1 : -1);
  if (idx === -1) return null;
  const ch = code[idx];
  if (opens[ch]) {
    const target = opens[ch];
    let depth = 0;
    for (let i = idx; i < code.length; i++) {
      if (code[i] === ch) depth++;
      else if (code[i] === target) { depth--; if (depth === 0) return [idx, i]; }
    }
  } else if (closes[ch]) {
    const target = closes[ch];
    let depth = 0;
    for (let i = idx; i >= 0; i--) {
      if (code[i] === ch) depth++;
      else if (code[i] === target) { depth--; if (depth === 0) return [i, idx]; }
    }
  }
  return null;
}

function escapeChunkWithMatch(code, start, end, matchSet) {
  if (!matchSet || matchSet.size === 0) return escapeHTML(code.slice(start, end));
  let res = '';
  for (let i = start; i < end; i++) {
    const c = escapeHTML(code[i]);
    res += matchSet.has(i) ? `<span class="hl-brace-match">${c}</span>` : c;
  }
  return res;
}

function highlightCSharpHTML(code, matchPair = null) {
  const matchSet = matchPair ? new Set(matchPair) : null;
  const tokenRe = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|\$?"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:using|namespace|class|struct|interface|abstract|sealed|static|public|private|protected|virtual|override|readonly|const|new|return|if|else|switch|case|default|break|continue|for|foreach|in|while|do|ref|out|this|base|true|false|null|is|get|set|value)\b|\b(?:void|int|double|float|string|bool|char|var|List|Console|Math|Convert|Array)\b|\b\d+(?:\.\d+)?\b/g;
  const kwRe = /^(?:using|namespace|class|struct|interface|abstract|sealed|static|public|private|protected|virtual|override|readonly|const|new|return|if|else|switch|case|default|break|continue|for|foreach|in|while|do|ref|out|this|base|true|false|null|is|get|set|value)$/;
  const typeRe = /^(?:void|int|double|float|string|bool|char|var|List|Console|Math|Convert|Array)$/;
  let out = '', last = 0, m;
  while ((m = tokenRe.exec(code)) !== null) {
    if (m.index > last) out += escapeChunkWithMatch(code, last, m.index, matchSet);
    const tok = m[0];
    const escTok = escapeHTML(tok);
    if (tok.startsWith('//') || tok.startsWith('/*')) out += `<span class="hl-cmt">${escTok}</span>`;
    else if (tok.startsWith('"') || tok.startsWith('$"') || tok.startsWith("'")) out += `<span class="hl-str">${escTok}</span>`;
    else if (kwRe.test(tok)) out += `<span class="hl-kw">${escTok}</span>`;
    else if (typeRe.test(tok)) out += `<span class="hl-type">${escTok}</span>`;
    else out += `<span class="hl-num">${escTok}</span>`;
    last = m.index + tok.length;
  }
  if (last < code.length) out += escapeChunkWithMatch(code, last, code.length, matchSet);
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
function updateIdeStatusBar() {
  if (!editorEl) return;
  const val = editorEl.value;
  const pos = editorEl.selectionStart || 0;
  const before = val.slice(0, pos);
  const curLine = before.split('\n').length;
  const lastNl = before.lastIndexOf('\n');
  const curCol = pos - lastNl;
  const sbPos = document.getElementById('sb-pos');
  if (sbPos) sbPos.textContent = `Ln ${curLine}, Col ${curCol}`;

  // Quick brace balance indicator
  const sbBrace = document.getElementById('sb-brace');
  if (sbBrace) {
    const clean = val.replace(/\/\/.*$/gm, '').replace(/"(?:\\.|[^"\\])*"/g, '');
    const opens = (clean.match(/\{/g) || []).length;
    const closes = (clean.match(/\}/g) || []).length;
    if (opens === closes) {
      sbBrace.textContent = 'Accolades OK';
      sbBrace.className = 'sb-ok';
    } else {
      sbBrace.textContent = `Accolades : ${opens} { / ${closes} }`;
      sbBrace.className = 'sb-warn';
    }
  }
  return curLine;
}

function updateLineNumbers() {
  const val = editorEl.value;
  const curLine = updateIdeStatusBar() || 1;
  const count = val.split('\n').length;
  let html = '';
  for (let i = 1; i <= count; i++) {
    if (editorErrorLine === i) html += `<span class="ln-err">${i}</span>\n`;
    else if (curLine === i) html += `<span class="ln-active">${i}</span>\n`;
    else html += `${i}\n`;
  }
  lineNumEl.innerHTML = html;
  const matchPair = findMatchingBracketPair(val, editorEl.selectionStart || 0);
  if (highlightEl) highlightEl.innerHTML = highlightCSharpHTML(val, matchPair);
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
editorEl.addEventListener('keyup', () => updateLineNumbers());
editorEl.addEventListener('click', () => updateLineNumbers());
['paste', 'copy', 'cut', 'drop'].forEach(evtName => {
  editorEl.addEventListener(evtName, e => {
    e.preventDefault();
    toast("🚫 Copier-coller désactivé dans l'éditeur : tape ton code C# toi-même !");
  });
});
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
  if (e.shiftKey && e.altKey && (e.key === 'F' || e.key === 'f')) {
    e.preventDefault();
    formatCurrentCode();
    return;
  }
  const val = editorEl.value, s = editorEl.selectionStart, end = editorEl.selectionEnd;
  if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.key === ':')) {
    e.preventDefault();
    const lineStart = val.lastIndexOf('\n', s - 1) + 1;
    let lineEnd = val.indexOf('\n', end);
    if (lineEnd === -1) lineEnd = val.length;
    const block = val.slice(lineStart, lineEnd);
    const bLines = block.split('\n');
    const allCommented = bLines.every(l => l.trim() === '' || /^\s*\/\//.test(l));
    const toggled = bLines.map(l => {
      if (l.trim() === '') return l;
      return allCommented ? l.replace(/^(\s*)\/\/ ?/, '$1') : l.replace(/^(\s*)/, '$1// ');
    }).join('\n');
    insertEditorText(toggled, lineStart, lineEnd);
    editorEl.setSelectionRange(lineStart, lineStart + toggled.length);
    updateLineNumbers(); saveCurrentDraft(); scheduleAutosave();
    return;
  }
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
  } else if (s === end && ({ '{': '}', '(': ')', '[': ']', '"': '"' })[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const close = ({ '{': '}', '(': ')', '[': ']', '"': '"' })[e.key];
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
  if (tier === 0) btn.textContent = '💡 Indice 1/3 (-5 cr)';
  else if (tier === 1) btn.textContent = '💡 Indice 2/3 (-10 cr)';
  else if (tier === 2) btn.textContent = '💡 Indice 3/3 (-20 cr)';
  else btn.textContent = '💡 Indices (Revoir)';
}
function loadCurrentMissionIntoEditor() {
  const m = getCurrentMission(); if (!m) return;
  const cs = getCampState();
  editorErrorLine = null;
  editorEl.value = cs.drafts[m.id] !== undefined ? cs.drafts[m.id] : m.starter;
  updateLineNumbers();
  updateHintButtonLabel();
  document.getElementById('btn-next-mission').classList.toggle('hidden', !cs.done[m.id]);
  const inShinyReplay = !!(cs.shinyReplay && cs.shinyReplay[m.id]);
  document.getElementById('btn-load-certified').classList.toggle('hidden', !cs.bestCode[m.id] || inShinyReplay);
}

function loadCertifiedCode() {
  const m = getCurrentMission(), cs = getCampState();
  if (!m || !cs.bestCode[m.id]) return;
  if (cs.shinyReplay && cs.shinyReplay[m.id]) {
    toast("🚫 Code certifié bloqué en mode Défi Shiny : tu dois réécrire le code !");
    return;
  }
  editorEl.value = cs.bestCode[m.id];
  cs.drafts[m.id] = cs.bestCode[m.id];
  // Charger le code certifié empêche d'obtenir le Shiny sans réécrire le code
  cs.errors[m.id] = Math.max(1, cs.errors[m.id] || 0);
  updateLineNumbers(); saveState();
  toast("📜 Code certifié rechargé (non éligible au Shiny).");
}

function formatCSharpCode(raw) {
  const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
  let depth = 0;
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) { out.push(''); continue; }
    const startsClose = trimmed.startsWith('}');
    if (startsClose) depth = Math.max(0, depth - 1);
    out.push('    '.repeat(depth) + trimmed);
    // Count braces outside strings and // comments
    let inStr = false, qCh = '';
    for (let j = 0; j < trimmed.length; j++) {
      const ch = trimmed[j];
      if (!inStr && ch === '/' && trimmed[j + 1] === '/') break;
      if (inStr) {
        if (ch === '\\') { j++; continue; }
        if (ch === qCh) inStr = false;
      } else {
        if (ch === '"' || ch === "'") { inStr = true; qCh = ch; }
        else if (ch === '{') depth++;
        else if (ch === '}' && !(startsClose && j === 0)) depth = Math.max(0, depth - 1);
      }
    }
  }
  return out.join('\n');
}

function formatCurrentCode() {
  if (!editorEl) return;
  const formatted = formatCSharpCode(editorEl.value);
  if (formatted === editorEl.value) {
    toast("Code déjà correctement formaté.");
    return;
  }
  editorEl.value = formatted;
  updateLineNumbers();
  saveCurrentDraft();
  scheduleAutosave();
  if (state) {
    state.stats = state.stats || {};
    state.stats.formatCount = (state.stats.formatCount || 0) + 1;
    checkTrophies();
  }
  toast("Code formaté (Shift+Alt+F).");
}

function analyzeCodeQuality(rawCode) {
  const tips = [];
  const clean = String(rawCode || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/"(?:\\.|[^"\\])*"/g, '""');
  if (/==\s*(true|false)\b|!=\s*(true|false)\b/.test(clean)) {
    tips.push("Condition booléenne redondante : au lieu de 'x == true' ou 'x == false', écris directement 'x' ou '!x'.");
  }
  if (/\bif\s*\([^)]+\)\s*\{?\s*return\s+(?:true|false)\s*;\s*\}?\s*(?:else\s*\{?\s*)?return\s+(?:true|false)\s*;/.test(clean)) {
    tips.push("Retour booléen simplifiable : au lieu de 'if (cond) return true; else return false;', écris directement 'return cond;'.");
  }
  if (/\b(?:if|else|for|while|foreach)\s*(?:\([^)]*\))?\s*\{\s*\}/.test(clean)) {
    tips.push("Bloc de contrôle vide détecté ({ }). Supprime le code inutile.");
  }
  const declRe = /\b(?:int|double|float|string|bool|char)\s+([a-z_][A-Za-z0-9_]*)\s*=/g;
  let dm;
  while ((dm = declRe.exec(clean)) !== null) {
    const vn = dm[1];
    if (vn === 'i' || vn === 'j' || vn === 'k') continue;
    const occurrences = (clean.match(new RegExp('\\b' + vn + '\\b', 'g')) || []).length;
    if (occurrences <= 1) {
      tips.push(`Variable locale '${vn}' déclarée mais jamais utilisée.`);
      break;
    }
  }
  return tips;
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
const HINT_L1_BY_DOC = {
  imp_ns: "Vérifie la casse exacte des méthodes Console, la présence du point-virgule et si l'affichage doit rester sur la même ligne ou passer à la suivante.",
  imp_vars: "Pense au type de chaque variable (int, double, string, bool) : en C#, deux entiers divisés donnent un entier, et un texte doit être converti avant calcul.",
  imp_if: "Identifie dans quel ordre tester les cas (du plus spécifique au plus général) et vérifie l'opérateur de comparaison (== vs =).",
  imp_bool: "Décompose la phrase en conditions simples reliées par && (ET), || (OU) et ! (NON). Utilise des parenthèses dès que && et || se mélangent.",
  imp_loops: "Pose 3 repères avant d'écrire la boucle : la valeur de départ, la condition d'arrêt (borne incluse <= ou exclue <) et la mise à jour à chaque tour.",
  imp_arr1d: "Un tableau commence à l'indice 0 et s'arrête à Length - 1. Initialise ton accumulateur (somme à 0, ou max/min à tab[0], jamais 0 !).",
  imp_arr2d: "Sur une matrice int[,], GetLength(0) donne les lignes (i) et GetLength(1) donne les colonnes (j). L'accès s'écrit toujours grille[i, j].",
  imp_struct: "Une struct regroupe plusieurs champs (marqués public pour être lus) et se copie par valeur lors d'une affectation.",
  imp_func: "Vérifie la signature demandée (type de retour et paramètres) et assure-toi que chaque branche d'exécution retourne bien une valeur.",
  imp_refout: "Avec ref/out, le mot-clé doit figurer dans la signature ET à l'appel. Pour out, chaque paramètre de sortie doit obligatoirement recevoir une valeur.",
  poo_class: "Distingue bien la classe (le plan) des instances créées avec new. Une case de tableau d'objets vaut null tant qu'on n'y place pas un new.",
  poo_ctor: "Un constructeur porte exactement le nom de la classe, sans type de retour (pas de void). Utilise this. si un paramètre a le même nom qu'un champ.",
  poo_prop: "Cache la donnée dans un champ private (_champ) et contrôle toute modification dans le set de la propriété (en modifiant _champ, jamais la propriété elle-même !).",
  poo_methods: "Une méthode d'instance agit sur l'objet courant (sans static). Pour personnaliser l'affichage d'un objet, redéfinis ToString() avec override.",
  poo_comp: "Pense à initialiser la List<T> avec new List<...>() avant d'appeler .Add(). Sa taille s'obtient via .Count (et non .Length).",
  poo_inh: "La classe fille hérite avec ': ClasseMere', transmet les arguments au parent via ': base(...)' et accède aux champs protected.",
  poo_poly: "Le polymorphisme repose sur virtual/abstract dans la classe mère et override dans la classe fille — ou sur l'implémentation de toutes les méthodes d'une interface."
};

function isCodeLikeHint(h) {
  return /[;{}]|return\s|for\s*\(|while\s*\(|if\s*\(|=>|class\s|struct\s|public\s|Console\.Write/.test(h || '');
}

function maskPartialCodeHint(raw) {
  let s = String(raw || '').trim();
  // Mask string literals (keep quotes so structure stays clear)
  s = s.replace(/"[^"]*"/g, '"___"');
  // Mask numeric constants >= 2 or negative (keep 0 and 1 which are structural indices)
  s = s.replace(/(?<![A-Za-z0-9_])-?(?:[2-9]\d*|\d+\.\d+)/g, '___');
  // If nothing was masked yet, mask the RHS of the last assignment or return expression
  if (!s.includes('___')) {
    if (/return\s+[^;]+/.test(s)) {
      s = s.replace(/(return\s+)([^;]+)/, '$1/* complète l\'expression */');
    } else if (/=\s*[^;=]+/.test(s)) {
      s = s.replace(/(=\s*)([^;=]+)(;?)$/, '$1___$3');
    } else {
      s += '  // <-- complète les détails demandés';
    }
  }
  return s;
}

function buildPartialSkeletonFromMission(m) {
  const starter = m.starter || '';
  if (m.docId === 'imp_arr2d') {
    return "for (int i = 0; i < ___.GetLength(0); i++) {\n    for (int j = 0; j < ___.GetLength(1); j++) {\n        // traite ___[i, j]\n    }\n}";
  }
  if (m.docId === 'imp_arr1d') {
    return "for (int i = 0; i < tab.Length; i++) {\n    // utilise tab[i] pour mettre à jour le résultat\n}";
  }
  if (m.docId === 'imp_loops') {
    return "for (int i = ___; i <= ___; i++) {\n    // mets à jour ton accumulateur\n}";
  }
  if (m.docId === 'poo_comp') {
    return "foreach (var item in _liste) {\n    // accumule ou teste item.___\n}";
  }
  if (m.docId === 'poo_inh') {
    return "class Fille : Mere {\n    public Fille(...) : base(___) {\n        // initialise les propriétés propres\n    }\n}";
  }
  if (m.docId === 'poo_poly') {
    return "public override ___ NomMethode() {\n    return ___;\n}";
  }
  const fnMatch = starter.match(/static\s+([\w<>\[\],]+)\s+(\w+)\s*\(([^)]*)\)/);
  if (fnMatch) {
    return `// Dans ${fnMatch[2]}(${fnMatch[3]}) :\n// 1. Calcule le résultat attendu\n// 2. return ___;`;
  }
  return "// Relis le bloc à compléter dans l'éditeur et vérifie le 1er test ci-dessous.";
}

function buildMissionHintTiers(m) {
  const docTitle = getDocTitle(m.docId);
  // Tier 1 (flou / conceptuel — -5 cr)
  const l1Base = HINT_L1_BY_DOC[m.docId] || `Relis bien la notion '${docTitle}' et vérifie le format attendu.`;
  const t1 = m.kind === 'debug'
    ? `Mission Debug : ne réécris pas tout ! Cherche l'anomalie ciblée sur « ${docTitle} ». ${l1Base}`
    : l1Base;

  const rawHint = (m.hint || '').trim();
  const reqs = (m.mustHave || []).map(r => r.msg).filter(Boolean);
  const sampleTest = (m.tests && m.tests[0] && m.tests[0].label) ? m.tests[0].label : '';
  const codeLike = isCodeLikeHint(rawHint);

  // Tier 2 (moins flou / démarche & repères — -10 cr)
  let t2Parts = [];
  if (!codeLike && rawHint) {
    t2Parts.push(rawHint);
  } else {
    if (reqs.length) t2Parts.push("Éléments attendus : " + reqs.join(" • "));
    if (m.kind === 'debug') t2Parts.push("Compare chaque ligne du code de départ avec la syntaxe C# de la fiche Doc.");
    else if (!reqs.length) t2Parts.push("Découpe le problème étape par étape : identifie d'abord les variables utiles, puis le calcul ou la condition à renvoyer.");
  }
  if (sampleTest) t2Parts.push(`Exemple de cas testé : ${sampleTest}`);
  const t2 = t2Parts.join(" — ");

  // Tier 3 (extrait partiel à trous, jamais la solution complète — -20 cr)
  const t3Code = codeLike ? maskPartialCodeHint(rawHint) : buildPartialSkeletonFromMission(m);
  const t3Note = (codeLike && reqs.length)
    ? `Contrainte clé : ${reqs[0]}`
    : (sampleTest ? `Vérifie ton code sur le cas : ${sampleTest}` : "Remplace chaque ___ par l'expression adaptée à la consigne.");

  return { t1, t2, t3Code, t3Note };
}

function renderHintTierToConsole(m, tierNum, hints) {
  const out = document.getElementById('term-output');
  if (tierNum === 1) {
    printConsole(`💡 INDICE 1/3 (Orientation) : ${hints.t1}`, 'c-yellow');
    printDocJumpButton(m.docId, `📖 Ouvrir la fiche : ${getDocTitle(m.docId)}`);
  } else if (tierNum === 2) {
    printConsole(`💡 INDICE 2/3 (Démarche) : ${hints.t2}`, 'c-yellow c-bold');
  } else if (tierNum === 3) {
    printConsole(`💡 INDICE 3/3 (Ébauche partielle à compléter) : ${hints.t3Note}`, 'c-cyan c-bold');
    const pre = document.createElement('pre');
    pre.className = 'hint-code-box';
    pre.textContent = hints.t3Code;
    out.appendChild(pre);
    out.scrollTop = out.scrollHeight;
  }
}

function showMissionHint() {
  const m = getCurrentMission(); if (!m || !state) return;
  const cs = getCampState();
  if (!cs.hintTiers) cs.hintTiers = {};
  const curTier = cs.hintTiers[m.id] || 0;
  const hints = buildMissionHintTiers(m);

  if (curTier === 0) {
    if (state.coins < 5) { toast("Il faut 5 cr pour l'indice 1/3 !"); return; }
    state.coins -= 5; cs.hintTiers[m.id] = 1;
    sfx('coin');
    renderHintTierToConsole(m, 1, hints);
    saveState(); updateAllUI(); updateHintButtonLabel();
  } else if (curTier === 1) {
    if (state.coins < 10) { toast("Il faut 10 cr pour l'indice 2/3 !"); return; }
    state.coins -= 10; cs.hintTiers[m.id] = 2;
    sfx('coin');
    renderHintTierToConsole(m, 2, hints);
    saveState(); updateAllUI(); updateHintButtonLabel();
  } else if (curTier === 2) {
    if (state.coins < 20) { toast("Il faut 20 cr pour l'indice 3/3 !"); return; }
    state.coins -= 20; cs.hintTiers[m.id] = 3;
    sfx('coin');
    renderHintTierToConsole(m, 3, hints);
    saveState(); updateAllUI(); updateHintButtonLabel();
  } else {
    // Already unlocked all 3 tiers: review for free
    printConsole(`--- Rappel des 3 indices débloqués (${m.code}) ---`, 'c-muted');
    renderHintTierToConsole(m, 1, hints);
    renderHintTierToConsole(m, 2, hints);
    renderHintTierToConsole(m, 3, hints);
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
  recordMissionAttempt(m.id, codeSnapshot);
  saveCurrentDraft();
  clearConsole();
  document.getElementById('console-status').textContent = 'Compilation...';

  executeCSharpMissionAsync(codeSnapshot, m, (res) => {
    if (!state) return;
    if (res.compilerError) {
      cs.errors[m.id] = (cs.errors[m.id] || 0) + 1;
      trackErrorCategory(res.compilerError, res.docId);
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
      if (!tr.pass && tr.gotOut !== null && tr.gotOut !== undefined) {
        const diff = document.createElement('div');
        diff.className = 'diff-box';
        if (tr.expOut) {
          const exp = String(tr.expOut), got = String(tr.gotOut);
          let hlGot = '';
          for (let ci = 0; ci < got.length; ci++) {
            const ch = escapeHTML(got[ci]);
            hlGot += (ci >= exp.length || got[ci] !== exp[ci]) ? `<span class="diff-mark">${ch}</span>` : ch;
          }
          let tip = '';
          if (got.toLowerCase() === exp.toLowerCase() && got !== exp) {
            tip = `<div class="diff-tip">💡 Indice : vérifie les majuscules / minuscules !</div>`;
          } else if (got.trim() === exp.trim() && got !== exp) {
            tip = `<div class="diff-tip">💡 Indice : espace en trop ou manquant !</div>`;
          }
          diff.innerHTML = `<div><span class="c-green">Attendu :</span> ${escapeHTML(exp)}</div><div><span class="c-red">Obtenu  :</span> ${hlGot}</div>${tip}`;
        } else {
          diff.innerHTML = `<div><span class="c-red">Sortie obtenue :</span> ${escapeHTML(tr.gotOut)}</div>`;
        }
        row.appendChild(diff);
      }
      out.appendChild(row);
      if (tr.infiniteLoop) hitInfiniteLoop = true;
    }

    if (!res.ok) {
      cs.errors[m.id] = (cs.errors[m.id] || 0) + 1;
      const firstFail = (res.testResults || []).find(t => !t.pass);
      if (firstFail) trackErrorCategory(firstFail.detail || '', m.docId);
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
    const qTips = analyzeCodeQuality(codeSnapshot);
    state.stats = state.stats || {};
    if (qTips.length === 0 && !cs.done[m.id]) state.stats.cleanCount = (state.stats.cleanCount || 0) + 1;
    const usedHintHere = !!(cs.hintTiers && cs.hintTiers[m.id]);
    if (!cs.done[m.id]) {
      state.stats.noHintStreak = usedHintHere ? 0 : ((state.stats.noHintStreak || 0) + 1);
    }
    const qBox = document.createElement('div');
    qBox.className = 'quality-box ' + (qTips.length === 0 ? 'clean' : 'warn');
    qBox.innerHTML = qTips.length === 0
      ? `<b>Qualité du code :</b> Propre — aucune anomalie d'optimisation détectée.`
      : `<b>Optimisation manquante (mission validée, mais non Shiny) :</b><br>• ` + qTips.map(t => escapeHTML(t)).join('<br>• ');
    out.appendChild(qBox);
    const firstTime = !cs.done[m.id];
    const wasShiny = !!cs.shiny[m.id];
    const hadErrors = (cs.errors[m.id] || 0) > 0;
    const isShinyNow = res.perfect && !hadErrors && qTips.length === 0;

    cs.done[m.id] = true;
    cs.bestCode[m.id] = codeSnapshot; // P2-3: preserve exact tested code snapshot
    if (cs.shinyReplay) delete cs.shinyReplay[m.id];
    if (isShinyNow) {
      if (!wasShiny) state.starShards = (state.starShards || 0) + 1;
      cs.shiny[m.id] = true;
    }
    checkTrophies();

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
      const reasons = [];
      if (res.shinyIssue) reasons.push(`Optimisation attendue : ${res.shinyIssue.msg}`);
      qTips.forEach(t => reasons.push(t));
      if (hadErrors) reasons.push(`Tu as eu ${cs.errors[m.id]} erreur(s) avant de réussir.`);
      if (reasons.length === 0) reasons.push("Code fonctionnel mais non éligible au Shiny sur cet essai.");
      box.innerHTML = `<b>✅ Mission ${m.code} validée (Standard — non Shiny)</b><br>• ${reasons.map(r => escapeHTML(r)).join('<br>• ')}<br><button class="btn-replay" style="margin-top:6px;" onclick="replayMissionForShiny('${m.id}')">★ Réessayer pour le Shiny</button>`;
      out.appendChild(box);
      printDocJumpButton(res.docId, `📖 Améliorer mon code : ${getDocTitle(res.docId)}`);
    }

    checkCardUnlocks(m);
    if (firstTime) {
      const secProg = getSectorProgress(m.sector);
      const formEval = getEvalList().find(e => e.kind === 'formatif' && e.chapter === m.sector);
      if (secProg.complete && formEval) {
        const fBox = document.createElement('div');
        fBox.className = 'info-box';
        fBox.innerHTML = `📘 <b>Chapitre ${m.sector} terminé !</b> Le <b>Formatif ${escapeHTML(formEval.code)}</b> est maintenant débloqué dans <b>📝 Évaluations</b>. Lance-le volontairement quand tu as assez de temps devant toi.`;
        out.appendChild(fBox);
        toast(`📘 Formatif ${formEval.code} débloqué dans 📝 Évaluations !`);
      }
    }
    document.getElementById('btn-next-mission').classList.remove('hidden');
    document.getElementById('btn-load-certified').classList.remove('hidden');
    if (remedQueue.length > 0) renderRemediationBar();
    maybeTriggerFlashQuiz(m, codeSnapshot);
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
  if (!cs.shinyReplay) cs.shinyReplay = {};
  cs.shinyReplay[missionId] = true;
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
        <div class="doc-code">${escapeHTML(d.syntax)}</div>
        <div style="font-size:0.71rem;color:#94a3b8;margin-top:4px;"><b>Exemple complet :</b></div>
        <div class="doc-code" style="border-left-color:#38bdf8;">${escapeHTML(d.example)}</div>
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
  const eqWrap = document.getElementById('card-full-equip-wrap');
  if (eqWrap) {
    const isEq = state && state.equippedCard && state.equippedCard.id === cardId;
    eqWrap.innerHTML = owned
      ? `<button class="btn-sec" style="border-color:#facc15;color:#fde68a;font-weight:bold;" onclick="toggleEquipCard('${cardId}')">${isEq ? '✓ Équipé en Avatar (Retirer)' : '⭐ Équiper comme Avatar & Titre'}</button>`
      : '';
  }
  document.getElementById('card-full-doc-wrap').innerHTML = (!owned || !owned.shiny) && meta.docId
    ? `<button class="doc-jump-btn" onclick="document.getElementById('card-modal').style.display='none';openDocSheet('${meta.docId}')">📖 Ouvrir la fiche Doc liée</button>` : '';
  document.getElementById('card-modal').style.display = 'flex';
}

function toggleEquipCard(cardId) {
  if (!state) return;
  const camp = getCamp();
  if (state.equippedCard && state.equippedCard.id === cardId) {
    state.equippedCard = null;
    toast("Avatar retiré.");
  } else {
    state.equippedCard = { camp, id: cardId };
    const meta = getCardsCatalog(camp).find(c => c.id === cardId);
    toast(`⭐ Avatar équipé : ${meta ? meta.name : cardId}`);
  }
  saveState();
  updateAllUI();
  openCardModal(cardId);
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
  } else if (id === 'neon') {
    if (sh.neon) { setIdeTheme('neon'); return; }
    if (state.coins < 40) return toast("Pas assez de crédits (40 cr) !");
    state.coins -= 40; sh.neon = true; registerBuy(); setIdeTheme('neon'); sfx('win'); toast("✨ Thème Néon Rétro (v5.0) activé !");
  } else if (id === 'cyber') {
    if (sh.cyber) { setIdeTheme('cyber'); return; }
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
  } else if (id === 'craft_shiny') {
    const shards = state.starShards || 0;
    if (shards < 3) return toast("Il faut 3 Fragments d'Étoile ✦ (gagnés en réussissant des missions Shiny).");
    const upgradable = getCardsCatalog().filter(c => c.type === 'COSMÉTIQUE' && cs.cards[c.id] && !cs.cards[c.id].shiny);
    if (upgradable.length === 0) return toast("Aucune carte cosmétique à améliorer en Shiny dans cette campagne !");
    state.starShards = shards - 3;
    const pick = upgradable[0];
    cs.cards[pick.id] = { shiny: true };
    state.stats = state.stats || {};
    state.stats.craftCount = (state.stats.craftCount || 0) + 1;
    checkTrophies();
    saveState(); updateAllUI();
    openAstroBoosterModal(pick, true, true);
    return;
  } else if (id === 'booster') {
    if (state.coins < 80) return toast("Pas assez de crédits (80 cr) !");
    // Boosters ONLY give COSMÉTIQUE cards, NEVER skill/EXPERT/BOSS/SECTEUR cards!
    const unowned = getCardsCatalog().filter(c => c.type === 'COSMÉTIQUE' && !cs.cards[c.id]);
    const upgradable = getCardsCatalog().filter(c => c.type === 'COSMÉTIQUE' && cs.cards[c.id] && !cs.cards[c.id].shiny);
    if (unowned.length === 0 && upgradable.length === 0) {
      state.coins -= 80;
      state.starShards = (state.starShards || 0) + 2;
      saveState(); updateAllUI();
      return toast("✦ Toutes tes cartes Astro sont déjà Shiny ! Recyclage : +2 Fragments d'Étoile !");
    }
    state.coins -= 80; registerBuy();
    let pick, makeShiny, isUpgrade = false;
    if (unowned.length > 0) {
      // Weighted pull: rarer cards slightly rarer, 25% direct Holo Shiny chance!
      const weights = { 'COMMUNE': 4, 'RARE': 3, 'ÉPIQUE': 2, 'LÉGENDAIRE': 1 };
      const weighted = [];
      unowned.forEach(c => {
        const w = weights[c.rarity] || 2;
        for (let k = 0; k < w; k++) weighted.push(c);
      });
      pick = weighted[Math.floor(Math.random() * weighted.length)];
      makeShiny = Math.random() < 0.25;
    } else {
      pick = upgradable[Math.floor(Math.random() * upgradable.length)];
      makeShiny = true;
      isUpgrade = true;
    }
    // Grant card silently now so progress is saved even if user closes early, then play animation!
    cs.cards[pick.id] = { shiny: !!makeShiny };
    state.score += makeShiny ? 200 : 80;
    saveState();
    updateAllUI();
    openAstroBoosterModal(pick, makeShiny, isUpgrade);
    return;
  }
  saveState();
  updateAllUI();
}

let activeBooster = null;
function openAstroBoosterModal(cardMeta, isShiny, isUpgrade) {
  activeBooster = { card: cardMeta, isShiny: !!isShiny, isUpgrade: !!isUpgrade, phase: 'sealed' };
  const modal = document.getElementById('booster-modal');
  const pack = document.getElementById('astro-pack');
  const cap = document.getElementById('astro-torn-cap');
  const scene = document.getElementById('booster-card-scene');
  const placeholder = document.getElementById('booster-placeholder');
  const inner = document.getElementById('booster-card-inner');
  const front = document.getElementById('booster-card-front');
  const flash = document.getElementById('booster-flash');
  const parts = document.getElementById('booster-particles');
  const emblem = document.getElementById('astro-pack-emblem');
  const ed = document.getElementById('astro-pack-edition');
  const caption = document.getElementById('booster-pack-caption');

  if (emblem) emblem.innerHTML = makeSVG(SPRITES.cosmo, 56);
  if (ed) ed.textContent = getCamp() === 'imp' ? 'ÉDITION IMPÉRATIF ★' : 'ÉDITION POO ASTRO ★';
  if (caption) caption.textContent = 'Paquet scellé • Clique pour déchirer';
  document.getElementById('booster-title').textContent = '✨ BOOSTER ASTRO AURALIS ✨';
  document.getElementById('booster-sub').textContent = 'Clique sur le paquet pour le déchirer et révéler ta carte collector !';

  if (cap) cap.className = 'astro-torn-cap';
  pack.className = 'astro-pack';
  pack.style.display = 'flex';
  scene.className = 'booster-card-scene';
  if (placeholder) placeholder.style.display = 'flex';
  inner.className = 'booster-card-inner';
  flash.className = 'booster-flash';
  parts.innerHTML = '';

  const rar = cardMeta.rarity || 'COMMUNE';
  const rarClass = rar === 'LÉGENDAIRE' ? 'rar-legendaire' : (rar === 'ÉPIQUE' ? 'rar-epique' : (rar === 'RARE' ? 'rar-rare' : ''));
  const rarColor = rar === 'LÉGENDAIRE' ? '#facc15' : (rar === 'ÉPIQUE' ? '#c084fc' : (rar === 'RARE' ? '#22d3ee' : '#94a3b8'));
  front.className = `booster-card-face booster-card-front ${rarClass}${isShiny ? ' is-shiny' : ''}`;

  const pill = document.getElementById('booster-rar-pill');
  pill.textContent = (isShiny ? '★ HOLO SHINY • ' : '') + rar;
  pill.style.color = isShiny ? '#facc15' : rarColor;
  document.getElementById('booster-card-art').innerHTML = makeSVG(SPRITES[cardMeta.sprite] || SPRITES.tresor, 84);
  document.getElementById('booster-card-name').textContent = cardMeta.name;
  document.getElementById('booster-card-lore').textContent = cardMeta.lore;
  const tag = document.getElementById('booster-new-tag');
  tag.className = 'booster-new-tag' + (isShiny ? ' shiny' : '');
  tag.textContent = isUpgrade ? '✨ UPGRADE ★ SHINY !' : (isShiny ? '✨ CARTE HOLO SHINY !' : '🃏 NOUVELLE CARTE !');

  document.getElementById('booster-actions').innerHTML =
    `<button class="btn-primary" style="width:auto;padding:9px 20px;margin:0;" id="btn-booster-rip" onclick="ripAstroBooster()">✂️ Déchirer le booster</button>`;
  modal.style.display = 'flex';
}

function spawnBoosterStars(isShiny, rar) {
  const parts = document.getElementById('booster-particles');
  if (!parts || !animsEnabled) return;
  parts.innerHTML = '';
  const cols = isShiny ? ['#facc15','#fef08a','#38bdf8','#c084fc','#4ade80']
    : (rar === 'LÉGENDAIRE' ? ['#facc15','#fb923c','#fef08a'] : ['#38bdf8','#7dd3fc','#c084fc','#f8fafc']);
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('div');
    s.className = 'b-star';
    const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.25;
    const dist = 95 + Math.random() * 130;
    s.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
    s.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
    s.style.background = cols[i % cols.length];
    s.style.animationDelay = `${(Math.random() * 0.12).toFixed(2)}s`;
    parts.appendChild(s);
  }
}

function ripAstroBooster() {
  if (!activeBooster || activeBooster.phase !== 'sealed') return;
  activeBooster.phase = 'tearing';
  const pack = document.getElementById('astro-pack');
  const cap = document.getElementById('astro-torn-cap');
  const flash = document.getElementById('booster-flash');
  const scene = document.getElementById('booster-card-scene');
  const placeholder = document.getElementById('booster-placeholder');
  const caption = document.getElementById('booster-pack-caption');
  document.getElementById('booster-actions').innerHTML = `<span style="color:#7dd3fc;font-size:0.78rem;">✨ Déchirure du paquet...</span>`;
  sfx('pack_rip');
  if (cap && animsEnabled) cap.classList.add('show');
  pack.classList.add('tearing');

  const delay = animsEnabled ? 420 : 60;
  setTimeout(() => {
    flash.classList.add('active');
    pack.className = 'astro-pack opened';
    if (caption) caption.textContent = '✂️ Paquet ouvert';
    if (placeholder) placeholder.style.display = 'none';
    scene.classList.add('show');
    activeBooster.phase = 'ready_flip';
    setTimeout(() => flipBoosterCardIfReady(), animsEnabled ? 340 : 40);
  }, delay);
}

function equipBoosterCardAvatar() {
  if (!activeBooster || !activeBooster.card || typeof equipAvatarCard !== 'function') return;
  equipAvatarCard(activeBooster.card.id);
}

function flipBoosterCardIfReady() {
  if (!activeBooster || activeBooster.phase !== 'ready_flip') return;
  activeBooster.phase = 'revealed';
  const inner = document.getElementById('booster-card-inner');
  inner.classList.add('flipped');
  const { card, isShiny } = activeBooster;
  spawnBoosterStars(isShiny, card.rarity);
  sfx(isShiny || card.rarity === 'LÉGENDAIRE' ? 'card_shiny' : 'card_reveal');
  document.getElementById('booster-title').textContent = isShiny ? `🌟 ${card.name.toUpperCase()} (★ SHINY) !` : `🃏 ${card.name.toUpperCase()} !`;
  document.getElementById('booster-sub').textContent = `Ajoutée à ton album de cartes (${card.rarity || 'COMMUNE'}).`;

  const cs = getCampState();
  const rem = getCardsCatalog().filter(c => c.type === 'COSMÉTIQUE' && (!cs.cards[c.id] || !cs.cards[c.id].shiny)).length;
  const canAnother = state && state.coins >= 80 && rem > 0;
  const canEquip = typeof equipAvatarCard === 'function';
  document.getElementById('booster-actions').innerHTML = `
    ${canEquip ? `<button class="btn-sec" style="border-color:#38bdf8;color:#7dd3fc;padding:8px 13px;font-weight:700;" onclick="equipBoosterCardAvatar()">🎖️ Équiper comme avatar</button>` : ''}
    <button class="btn-primary" style="width:auto;padding:8px 16px;margin:0;" onclick="closeBoosterModal()">✅ Ranger dans ma collection</button>
    ${canAnother ? `<button class="btn-sec" style="border-color:#facc15;color:#fde68a;padding:8px 12px;" onclick="closeBoosterModal();buyShopItem('booster');">✨ Ouvrir un autre (80 cr)</button>` : ''}
  `;
}

function closeBoosterModal() {
  activeBooster = null;
  const m = document.getElementById('booster-modal');
  if (m) m.style.display = 'none';
  renderCardsTab();
  renderShopTab();
}

function setIdeTheme(t) { state.theme = t; document.body.className = t === 'default' ? '' : 'theme-' + t; saveState(); toast(`Thème IDE : ${t}`); }

const VAULT_PACKS = {
  imp: [
    { id: 'v_imp_1', label: 'Ch.2 Types', code: 'int a = 17, b = 5;\nint r = (a / b) * 10 + (a % b);\nConsole.WriteLine(r);', ans: '32' },
    { id: 'v_imp_2', label: 'Ch.3-4 Logique', code: 'int x = 12;\nbool ok = (x > 10 && x % 4 == 0) || x < 0;\nint pts = ok ? (x / 3 + 5) : 0;\nConsole.WriteLine(pts);', ans: '9' },
    { id: 'v_imp_3', label: 'Ch.5 Boucles', code: 'int s = 0;\nfor (int i = 1; i <= 5; i++) {\n    if (i % 2 == 1) s += i * 2;\n}\nConsole.WriteLine(s);', ans: '18' },
    { id: 'v_imp_4', label: 'Ch.6-7 Tableaux', code: 'int[] t = { 4, 7, 2, 9 };\nint m = t[0];\nfor (int i = 1; i < t.Length; i++)\n    if (t[i] > m) m = t[i];\nConsole.WriteLine(m - t[2]);', ans: '7' }
  ],
  poo: [
    { id: 'v_poo_1', label: 'Ch.1 Références', code: 'class Box { public int V; }\nBox a = new Box(); a.V = 10;\nBox b = a; b.V += 15;\nConsole.WriteLine(a.V);', ans: '25' },
    { id: 'v_poo_2', label: 'Ch.3 Propriétés', code: '// Charge bornée [0..100]\nBouclier b = new Bouclier(85);\nb.Charge += 40; // plafonné à 100\nb.Charge -= 30;\nConsole.WriteLine(b.Charge);', ans: '70' },
    { id: 'v_poo_3', label: 'Ch.6 Héritage', code: 'class A { public virtual int F() => 10; }\nclass B : A { public override int F() => base.F() * 3; }\nA obj = new B();\nConsole.WriteLine(obj.F());', ans: '30' },
    { id: 'v_poo_4', label: 'Ch.7 Polymorphisme', code: '// Laser=20, Canon=50\nList<Arme> l = new List<Arme> { new Laser(), new Canon(), new Laser() };\nint s = 0; foreach (Arme a in l) s += a.Degats();\nConsole.WriteLine(s);', ans: '90' }
  ]
};
let activeVaultIdx = 0;

function ensureVaultsState(cs) {
  if (!cs.vaults) cs.vaults = {};
  return cs.vaults;
}

function openVaultModal(idx = null) {
  const camp = getCamp();
  const pack = VAULT_PACKS[camp] || VAULT_PACKS.imp;
  const cs = getCampState();
  const vaults = ensureVaultsState(cs);
  if (typeof idx === 'number') activeVaultIdx = Math.max(0, Math.min(pack.length - 1, idx));
  else if (activeVaultIdx >= pack.length) activeVaultIdx = 0;
  const item = pack[activeVaultIdx];
  const rec = vaults[item.id] || { solved: false, attempts: 0 };
  const solvedCount = pack.filter(p => vaults[p.id]?.solved).length;

  const tabsHtml = pack.map((p, i) => {
    const done = !!vaults[p.id]?.solved;
    return `<button type="button" class="vault-tab-btn${i === activeVaultIdx ? ' active' : ''}${done ? ' solved' : ''}" onclick="openVaultModal(${i})">${done ? '✓ ' : ''}${escapeHTML(p.label)}</button>`;
  }).join('');

  document.getElementById('vault-body').innerHTML = `
    <div class="vault-tabs">${tabsHtml}</div>
    <p style="font-size:0.8rem;color:#cbd5e1;margin-bottom:7px;">Trace de tête ce programme C# et indique la sortie exacte de <code>Console.WriteLine</code> (${solvedCount}/${pack.length} réussis) :</p>
    <div class="doc-code" style="font-size:0.84rem;padding:10px;">${escapeHTML(item.code)}</div>
    <input type="text" id="vault-inp" class="quiz-input" style="margin-top:9px;" placeholder="Tape la sortie exacte (nombre)..." ${rec.solved ? 'disabled value="' + escapeHTML(item.ans) + '"' : ''}>
  `;
  document.getElementById('vault-status').textContent = rec.solved
    ? `✅ Défi « ${item.label} » déjà réussi ! (${solvedCount}/${pack.length} complétés)`
    : `Récompense : +60 cr, +1 ★ par défi • Carte secrète débloquée à ${pack.length}/${pack.length} (SHINY si 0 erreur).`;
  document.getElementById('vault-modal').style.display = 'flex';
}

function submitVaultAnswer() {
  const camp = getCamp();
  const pack = VAULT_PACKS[camp] || VAULT_PACKS.imp;
  const cs = getCampState();
  const vaults = ensureVaultsState(cs);
  const item = pack[activeVaultIdx];
  if (!item) return;
  if (!vaults[item.id]) vaults[item.id] = { solved: false, attempts: 0 };
  const rec = vaults[item.id];
  if (rec.solved) return;
  const val = (document.getElementById('vault-inp').value || '').trim();
  if (!val) return;
  rec.attempts++;
  if (val === item.ans) {
    rec.solved = true;
    state.coins += 60;
    cs.crystals = (cs.crystals || 0) + 1;
    state.score += 120;
    const allDone = pack.every(p => vaults[p.id]?.solved);
    const allFirst = allDone && pack.every(p => (vaults[p.id]?.attempts || 0) === 1);
    if (allDone) {
      if (cs.vault) cs.vault.solved = true;
      unlockCard(camp === 'imp' ? 'i_vault' : 'p_vault', allFirst);
    }
    sfx('win');
    saveState();
    updateAllUI();
    openVaultModal(activeVaultIdx);
    document.getElementById('vault-status').innerHTML = `<span style="color:#4ade80">✨ BRAVO ! +60 cr, +1 ★${allDone ? (allFirst ? ' • CARTE SECRÈTE SHINY DÉBLOQUÉE !' : ' • CARTE SECRÈTE DÉBLOQUÉE !') : ''}</span>`;
  } else {
    sfx('err');
    saveState();
    document.getElementById('vault-status').innerHTML = `<span style="color:#f87171">❌ Incorrect (essai ${rec.attempts}). Utilise l'onglet NOTES pour tracer les variables !</span>`;
  }
}

const DEFAULT_SANDBOX_CODE = `using System;
namespace Sandbox {
    class Program {
        static int Carre(int x) { return x * x; }
        static void Main() {
            Console.WriteLine("Bonjour Sandbox C# !");
            Assert(Carre(4) == 16, "Carre(4) doit valoir 16");
            Assert(Carre(0) == 0, "Carre(0) doit valoir 0");
        }
    }
}`;

let sandboxBound = false;
function openSandboxModal() {
  const ed = document.getElementById('sandbox-editor');
  if (ed) {
    if (!ed.value.trim()) ed.value = (state && state.sandboxCode) || DEFAULT_SANDBOX_CODE;
    if (!sandboxBound) {
      sandboxBound = true;
      ed.addEventListener('keydown', e => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runSandboxCode(); }
        else if (e.key === 'Tab') {
          e.preventDefault();
          const s = ed.selectionStart, end = ed.selectionEnd;
          ed.value = ed.value.slice(0, s) + '    ' + ed.value.slice(end);
          ed.selectionStart = ed.selectionEnd = s + 4;
        }
      });
    }
  }
  document.getElementById('sandbox-modal').style.display = 'flex';
}
function closeSandboxModal() {
  const ed = document.getElementById('sandbox-editor');
  if (ed && state) { state.sandboxCode = ed.value; saveState(); }
  document.getElementById('sandbox-modal').style.display = 'none';
}
function resetSandboxCode() {
  const ed = document.getElementById('sandbox-editor');
  if (ed) ed.value = DEFAULT_SANDBOX_CODE;
  document.getElementById('sandbox-status').textContent = 'Code réinitialisé';
}
function runSandboxCode() {
  const ed = document.getElementById('sandbox-editor');
  const out = document.getElementById('sandbox-output');
  const st = document.getElementById('sandbox-status');
  if (!ed || !out) return;
  if (state) { state.sandboxCode = ed.value; saveState(); }
  st.textContent = 'Exécution...';
  const assertHelper = 'function Assert(cond, msg = "Assertion") { __println((cond ? "__ASSERT_PASS__" : "__ASSERT_FAIL__") + msg); }';
  executeCSharpMissionAsync(ed.value, { docId: 'imp_ns', mustHave: [], tests: [{ label: 'Sandbox', setup: assertHelper, callMain: true, assert: 'return true;' }] }, (res) => {
    if (res.compilerError) {
      st.innerHTML = '<span class="c-red">Erreur de compilation</span>';
      out.innerHTML = `<div class="c-red">❌ ${escapeHTML(res.compilerError)}</div>`;
      return;
    }
    const failRow = (res.testResults || []).find(t => !t.pass);
    if (failRow) {
      st.innerHTML = '<span class="c-red">Erreur d\'exécution</span>';
      out.innerHTML = `<div class="c-red">❌ ${escapeHTML(failRow.detail)}</div>`;
      return;
    }
    const logs = res.logs || [];
    let aPass = 0, aFail = 0;
    const html = logs.map(l => {
      if (l.startsWith('__ASSERT_PASS__')) { aPass++; return `<div class="test-row pass">✅ [Assert] ${escapeHTML(l.slice(15))}</div>`; }
      if (l.startsWith('__ASSERT_FAIL__')) { aFail++; return `<div class="test-row fail">❌ [Assert] ${escapeHTML(l.slice(15))}</div>`; }
      return `<div>&gt; ${escapeHTML(l)}</div>`;
    }).join('');
    if (aFail > 0) st.innerHTML = `<span class="c-red">${aPass}/${aPass + aFail} Assert réussis</span>`;
    else if (aPass > 0) {
      st.innerHTML = `<span class="c-green">✅ ${aPass}/${aPass} Assert réussis</span>`;
      if (state) { state.stats = state.stats || {}; state.stats.sandboxAssertPass = true; checkTrophies(); saveState(); }
    }
    else st.innerHTML = '<span class="c-green">✅ Exécution réussie</span>';
    out.innerHTML = html || '<div class="c-muted">(Aucune sortie Console.WriteLine)</div>';
  });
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
  const avBadge = document.getElementById('hud-avatar-badge');
  if (avBadge) {
    const eq = state.equippedCard;
    const eqCatalog = eq ? (eq.camp === 'poo' ? CARDS_POO : CARDS_IMP) : [];
    const eqMeta = eq ? eqCatalog.find(c => c.id === eq.id) : null;
    const eqOwned = eq && state.campaigns?.[eq.camp]?.cards?.[eq.id];
    if (eqMeta && eqOwned) {
      avBadge.classList.remove('hidden');
      avBadge.classList.toggle('shiny', !!eqOwned.shiny);
      avBadge.innerHTML = makeSVG(SPRITES[eqMeta.sprite] || SPRITES.cosmo, 20) + `<span>${escapeHTML(eqMeta.name)}${eqOwned.shiny ? ' ★' : ''}</span>`;
    } else {
      avBadge.classList.add('hidden');
      avBadge.innerHTML = '';
    }
  }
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
    <div class="shop-row"><div class="shop-row-info"><b>✨ Thème Néon Rétro (v5.0)</b><span>L'ancien look arcade cyan néon &amp; monospace</span></div><button class="btn-buy" onclick="buyShopItem('neon')">${state.shop.neon ? 'Acquis' : '40 cr'}</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>🎨 Thème IDE Cyber</b><span>Style cyber violet exclusif</span></div><button class="btn-buy" onclick="buyShopItem('cyber')">${state.shop.cyber ? 'Acquis' : '60 cr'}</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>🛡️ Armure Max (+1 ♥ max)</b><span>Jusqu'à 5 vies max</span></div><button class="btn-buy" onclick="buyShopItem('armor')">70 cr</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>★ Cristal Bonus (${camp === 'imp' ? 'Imp.' : 'POO'})</b><span>Aide à ouvrir la Voie Astrale</span></div><button class="btn-buy" onclick="buyShopItem('crystal')">${crysBought ? 'Acquis' : '80 cr'}</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>✨ Booster Astro Auralis</b><span>Ouvre un paquet collector (6 cartes + chance ★ Holo Shiny !)</span></div><button class="btn-buy" onclick="buyShopItem('booster')">80 cr</button></div>
    <div class="shop-row"><div class="shop-row-info"><b>✦ Forge Shiny (Fragments : ${state.starShards || 0})</b><span>Transforme 1 carte cosmétique possédée en ★ SHINY</span></div><button class="btn-buy" onclick="buyShopItem('craft_shiny')">3 ✦</button></div>
    <div style="margin-top:8px;font-size:0.73rem;color:#94a3b8;">Thèmes IDE :
      <button class="btn-sec" onclick="setIdeTheme('default')">Pro</button>
      ${state.shop.neon ? `<button class="btn-sec" onclick="setIdeTheme('neon')">Néon</button>` : ''}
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
let evalFlaggedIds = new Set();
let lastFormatifId = null;

function toggleEvalFlag(qId) {
  if (evalFlaggedIds.has(qId)) evalFlaggedIds.delete(qId);
  else evalFlaggedIds.add(qId);
  const btn = document.getElementById('qflag_' + qId);
  if (btn) {
    const on = evalFlaggedIds.has(qId);
    btn.classList.toggle('active', on);
    btn.textContent = on ? '🚩 À revoir' : '⚑ Passer / Revoir';
  }
  renderExamProgressPills();
}

function retryActiveFormatif() {
  if (!lastFormatifId) return;
  startEvaluation(lastFormatifId, null);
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
    const flagged = evalFlaggedIds.has(q.id);
    const cls = `exam-pill${flagged ? ' flagged' : (answered ? ' answered' : '')}${q.type === 'code' ? ' code-pill' : ''}`;
    const tip = flagged ? `Question ${idx + 1} (marquée à revoir)` : (answered ? `Question ${idx + 1} (répondue)` : `Question ${idx + 1} (non répondue)`);
    return `<button type="button" class="${cls}" onclick="document.getElementById('qbox_${q.id}')?.scrollIntoView({behavior:'smooth',block:'center'})" title="${tip}">${flagged ? '🚩' : ''}${idx + 1}</button>`;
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
    if (!confirm("Quitter cet examen sommatif en cours ? Le chronomètre continue côté serveur jusqu'à l'heure de fin.")) return;
  }
  activeEval = null;
  stopExamGuards();
  document.getElementById('quiz-modal')?.classList.remove('exam-sober-mode');
  document.getElementById('btn-quiz-retry')?.classList.add('hidden');
  closeModalById('quiz-modal');
}

function backToEvalHub() {
  if (activeEval && activeEval.kind === 'sommatif') {
    if (!confirm("Quitter cet examen sommatif sans soumettre ?")) return;
  }
  activeEval = null;
  stopExamGuards();
  document.getElementById('quiz-modal')?.classList.remove('exam-sober-mode');
  document.getElementById('btn-quiz-retry')?.classList.add('hidden');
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
  evalFlaggedIds = new Set();
  if (ev.kind === 'formatif') lastFormatifId = ev.id;
  examAltTabs = 0;
  examPastes = 0;

  // Shuffle QCM questions for sommatifs while keeping code challenges at the end
  const nonCode = ev.questions.filter(q => q.type !== 'code');
  const codeQs = ev.questions.filter(q => q.type === 'code');
  activeEvalQuestions = (ev.kind === 'sommatif' ? shuffleList(nonCode) : nonCode).concat(codeQs);

  const quizModalEl = document.getElementById('quiz-modal');
  if (quizModalEl) quizModalEl.classList.toggle('exam-sober-mode', ev.kind === 'sommatif');
  document.getElementById('quiz-title').textContent = ev.kind === 'sommatif'
    ? `Évaluation sommative ${ev.code} — ${ev.title} (/${ev.maxPts})`
    : `📘 FORMATIF ${ev.code} — ${ev.title} (/${ev.maxPts})`;
  document.getElementById('quiz-sub').textContent = ev.kind === 'sommatif'
    ? `1 seule soumission — Tu peux passer les questions et y revenir librement avant de valider.`
    : `${ev.scope} — Tu peux passer les questions, y revenir librement et refaire ce formatif autant de fois que tu veux.`;
  document.getElementById('btn-eval-back').classList.remove('hidden');
  document.getElementById('btn-quiz-submit').classList.remove('hidden');
  document.getElementById('btn-quiz-submit').disabled = false;
  document.getElementById('btn-quiz-retry')?.classList.add('hidden');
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
    const flagBtn = `<button type="button" class="btn-flag-q" id="qflag_${item.id}" onclick="toggleEvalFlag(${item.id})" title="Marquer pour y revenir plus tard">⚑ Passer / Revoir</button>`;
    if (item.type === 'mcq') {
      const indexedOpts = item.opts.map((o, oi) => ({ text: o, origIdx: oi }));
      const displayOpts = ev.kind === 'sommatif' ? shuffleList(indexedOpts) : indexedOpts;
      const opts = displayOpts.map(o => `<label class="quiz-opt"><input type="radio" name="qq_${item.id}" value="${o.origIdx}" onchange="renderExamProgressPills()"> ${escapeHTML(o.text)}</label>`).join('');
      return `<div class="quiz-q" id="qbox_${item.id}"><div class="q-head-row"><div class="quiz-q-title">${idx + 1}. (${item.pts} pt) ${escapeHTML(item.q)}</div>${flagBtn}</div>${opts}<div id="qfb_${item.id}"></div></div>`;
    }
    if (item.type === 'text') {
      return `<div class="quiz-q" id="qbox_${item.id}"><div class="q-head-row"><div class="quiz-q-title">${idx + 1}. (${item.pts} pt) ${escapeHTML(item.q)}</div>${flagBtn}</div><input type="text" class="quiz-input" id="qt_${item.id}" oninput="renderExamProgressPills()" placeholder="Écris la ligne C#..." autocomplete="off"><div id="qfb_${item.id}"></div></div>`;
    }
    // Live C# code challenge inside Formatif / Sommatif
    return `<div class="quiz-q" id="qbox_${item.id}" style="border-color:#c084fc;">
      <div class="q-head-row"><div class="quiz-q-title">${idx + 1}. (${item.pts} pts) ${escapeHTML(item.q)}</div>${flagBtn}</div>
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
    executeCSharpMissionAsync(rawCode, { docId: item.docId || 'imp_func', mustHave: [], tests: item.tests }, resolve);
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
    const flaggedCount = evalFlaggedIds.size;
    const warn = (mcqDone < mcqs.length || codeTested < codes.length || flaggedCount > 0)
      ? `<div class="warn-box">⚠️ Certaines questions ne sont pas complétées, pas testées, ou encore marquées « À revoir ».</div>`
      : `<div class="info-box">✅ Toutes les questions ont été abordées.</div>`;
    document.getElementById('exam-confirm-body').innerHTML =
      `<p>Tu es sur le point d'envoyer <b>définitivement</b> cette évaluation sommative (1 seule soumission autorisée).</p>` +
      `<ul style="margin:8px 0 8px 18px;"><li>QCM répondues : <b>${mcqDone} / ${mcqs.length}</b></li><li>Défis code testés : <b>${codeTested} / ${codes.length}</b></li>${flaggedCount > 0 ? `<li>Questions marquées « À revoir » : <b style="color:#facc15">${flaggedCount}</b></li>` : ''}</ul>` + warn;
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
      // Sommatif sobre : pas de fanfare arcade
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
  }

  stopExamGuards();
  activeEval = null;
  saveState();
  syncStateToFirebase(true);
  if (ev.kind !== 'sommatif') sfx(score >= ev.maxPts * 0.6 ? 'win' : 'ok');

  const elig = isDiplomaEligible();
  document.getElementById('quiz-score-banner').innerHTML =
    `RÉSULTAT ${ev.code} : <span style="color:#4ade80;font-size:1.02rem;">${score} / ${ev.maxPts}</span>` +
    (ev.kind === 'sommatif' ? ` (Soumis définitivement • 1 seul essai)` : ` (Meilleure : ${best}/${ev.maxPts} • Essais illimités)`);
  document.getElementById('btn-quiz-submit').classList.add('hidden');
  document.getElementById('btn-quiz-retry')?.classList.toggle('hidden', ev.kind !== 'formatif');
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

function buildCompactCloudState(maxLen = 45000) {
  if (!state) return "";
  try {
    const { studentCode: _sc, ...cleanState } = state; // P1-6: strip studentCode from stateJson
    let raw = JSON.stringify(cleanState);
    if (raw.length <= maxLen) return raw;
    const slim = JSON.parse(raw);
    for (const c of ['imp', 'poo']) {
      if (slim.camp && slim.camp[c]) {
        slim.camp[c].bestCode = {};
        if (JSON.stringify(slim).length > maxLen) slim.camp[c].drafts = {};
      }
    }
    raw = JSON.stringify(slim);
    return raw.length <= Math.min(48000, maxLen + 3000) ? raw : "";
  } catch (e) { return ""; }
}

function buildTeacherSyncPayload(maxStateLen = 45000) {
  if (!state || !state.studentCode) return null;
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
  return {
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
    hintsUsed: Object.values(cs.hintTiers || {}).reduce((acc, t) => acc + Math.max(0, Number(t) || 0), 0),
    stateJson: buildCompactCloudState(maxStateLen)
  };
}

let lastTeacherUploadTs = 0;
function flushTeacherSyncKeepalive() {
  if (!APPS_SCRIPT_URL || !state || !state.studentCode || !cloudDirty) return;
  try {
    const payload = buildTeacherSyncPayload(38000);
    if (!payload) return;
    const body = JSON.stringify(payload);
    if (body.length > 60000) return; // respect browser 64KB keepalive cap
    lastTeacherUploadTs = Date.now();
    cloudDirty = false;
    fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      keepalive: true
    }).catch(() => { cloudDirty = true; });
  } catch (e) {}
}

async function uploadToTeacherServer(force = false, includePdf = false) {
  const statusEl = document.getElementById('diploma-drive-status');
  if (APPS_SCRIPT_URL && state && state.studentCode) {
    const now = Date.now();
    if (!force && (now - lastTeacherUploadTs) < 60000) return; // P1-7: throttle to max 1 / 60s
    lastTeacherUploadTs = now;
    if (statusEl) statusEl.textContent = "☁️ Envoi vérifié vers le Google Sheet professeur...";
    try {
      const payload = buildTeacherSyncPayload(45000);
      const resp = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const json = await resp.json();
      if (json && json.status === 'ok') {
        lastCloudSyncFail = false;
        cloudDirty = false;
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

// ============================================================================
// V5.8 SALLE DES TROPHÉES & HISTORIQUE DES ESSAIS (MINI GIT DIFF)
// ============================================================================
const TROPHIES_DEF = [
  { id:'ach_clean5', name:'Code Propre', icon:'✨', reward:40, desc:'Valider 5 missions avec 0 remarque du Coach Qualité.', check: s => ((s.stats && s.stats.cleanCount) || 0) >= 5 },
  { id:'ach_nohint5', name:'Sans Filet', icon:'🧭', reward:50, desc:'Enchaîner 5 missions réussies sans utiliser aucun indice.', check: s => ((s.stats && s.stats.noHintStreak) || 0) >= 5 },
  { id:'ach_debug5', name:'Chirurgien C#', icon:'🩺', reward:50, desc:'Réussir 5 missions [DEBUG] du 1er coup (toutes campagnes).', check: s => {
      const impD = MISSIONS_IMP.filter(m => m.kind === 'debug' && s.campaigns.imp.shiny[m.id]).length;
      const pooD = MISSIONS_POO.filter(m => m.kind === 'debug' && s.campaigns.poo.shiny[m.id]).length;
      return (impD + pooD) >= 5;
    }
  },
  { id:'ach_streak5', name:'Série de Feu', icon:'🔥', reward:40, desc:'Atteindre une série de 5 réussites du 1er coup d\'affilée.', check: s => (s.bestStreak || 0) >= 5 },
  { id:'ach_streak10', name:'Inarrêtable', icon:'⚡', reward:80, desc:'Atteindre une série de 10 réussites du 1er coup d\'affilée.', check: s => (s.bestStreak || 0) >= 10 },
  { id:'ach_format3', name:'Esthète IDE', icon:'📐', reward:25, desc:'Utiliser l\'auto-formatage (Shift+Alt+F ou Formater) 3 fois.', check: s => ((s.stats && s.stats.formatCount) || 0) >= 3 },
  { id:'ach_sandbox1', name:'Testeur Unitaire', icon:'🧪', reward:30, desc:'Réussir un Assert(...) dans le Bac à sable C#.', check: s => !!(s.stats && s.stats.sandboxAssertPass) },
  { id:'ach_craft1', name:'Forgeron Astral', icon:'✦', reward:50, desc:'Forger une carte Shiny avec 3 Fragments d\'Étoile.', check: s => ((s.stats && s.stats.craftCount) || 0) >= 1 }
];

function checkTrophies() {
  if (!state) return;
  state.trophies = state.trophies || {};
  let unlockedNow = 0;
  for (const t of TROPHIES_DEF) {
    if (!state.trophies[t.id] && t.check(state)) {
      state.trophies[t.id] = { at: new Date().toISOString() };
      state.coins = (state.coins || 0) + t.reward;
      unlockedNow++;
      toast(`🏆 Trophée débloqué : ${t.name} (+${t.reward} cr) !`);
    }
  }
  if (unlockedNow > 0) sfx('win');
}

function openTrophiesModal() {
  if (!state) return;
  checkTrophies();
  const body = document.getElementById('trophies-body');
  const sum = document.getElementById('trophies-summary');
  const unlocked = TROPHIES_DEF.filter(t => state.trophies && state.trophies[t.id]).length;
  if (sum) sum.textContent = `Trophées débloqués : ${unlocked} / ${TROPHIES_DEF.length} · Fragments d'Étoile : ${state.starShards || 0} ✦`;
  body.innerHTML = `<div class="trophy-grid">` + TROPHIES_DEF.map(t => {
    const ok = !!(state.trophies && state.trophies[t.id]);
    return `<div class="trophy-card ${ok ? 'unlocked' : 'locked'}">
      <div class="trophy-head"><span>${t.icon} ${escapeHTML(t.name)}</span><span>${ok ? '✅' : '🔒'}</span></div>
      <div class="trophy-desc">${escapeHTML(t.desc)}</div>
      <div class="trophy-reward">${ok ? 'Récompense obtenue' : `Récompense : +${t.reward} cr`}</div>
    </div>`;
  }).join('') + `</div>`;
  document.getElementById('trophies-modal').style.display = 'flex';
}

const missionHistory = {};
function recordMissionAttempt(missionId, code) {
  if (!missionHistory[missionId]) missionHistory[missionId] = [];
  const arr = missionHistory[missionId];
  if (arr.length > 0 && arr[arr.length - 1].code === code) return;
  arr.push({ ts: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), code });
  if (arr.length > 3) arr.shift();
}

function computeSimpleLineDiff(oldText, newText) {
  const a = String(oldText || '').split('\n');
  const b = String(newText || '').split('\n');
  const maxL = Math.max(a.length, b.length);
  const out = [];
  for (let i = 0; i < maxL; i++) {
    const la = a[i], lb = b[i];
    if (la === lb) {
      out.push({ type: 'ctx', text: '  ' + (la || '') });
    } else {
      if (la !== undefined) out.push({ type: 'del', text: '- ' + la });
      if (lb !== undefined) out.push({ type: 'add', text: '+ ' + lb });
    }
  }
  return out;
}

function openHistoryDiffModal() {
  const m = getCurrentMission();
  if (!m) return;
  const body = document.getElementById('diff-body');
  const hist = missionHistory[m.id] || [];
  if (hist.length === 0) {
    body.innerHTML = `<div class="info-box">Aucun essai enregistré pour <b>${escapeHTML(m.code)} ${escapeHTML(m.title)}</b> sur cette session. Exécute ton code au moins une fois pour activer le diff.</div>`;
    document.getElementById('diff-modal').style.display = 'flex';
    return;
  }
  const prev = hist[hist.length - 1];
  const curCode = editorEl ? editorEl.value : '';
  const diffRows = computeSimpleLineDiff(prev.code, curCode);
  body.innerHTML = `
    <div style="font-size:0.76rem;color:#cbd5e1;margin-bottom:8px;">
      Comparaison entre ton <b>dernier essai (${escapeHTML(prev.ts)})</b> et le <b>code actuel de l'éditeur</b> (${hist.length} essai(s) en mémoire) :
    </div>
    <div class="diff-viewer">${diffRows.map(r => `<div class="diff-line ${r.type}">${escapeHTML(r.text)}</div>`).join('')}</div>
  `;
  document.getElementById('diff-modal').style.display = 'flex';
}

// ============================================================================
// V5.10 GRILLE DE MAÎTRISE INDICATIVE (MON BILAN)
// ============================================================================
function jumpToSectorNextMission(sectorId) {
  const cs = getCampState();
  const list = getMissionsList().filter(m => m.sector === sectorId);
  if (!list.length) return;
  const target = list.find(m => !cs.done[m.id]) || list.find(m => !cs.shiny[m.id]) || list[0];
  document.getElementById('mastery-modal').style.display = 'none';
  selectMission(target.id, true);
}

const MASTERY_TOPICS = {
  imp: {
    1: "1. Structure d'un programme & Entrées/Sorties (Console)",
    2: "2. Variables, types de données & opérateurs",
    3: "3. Structures alternatives (if, else if, switch)",
    4: "4. Conditions composées & opérateurs logiques (&&, ||, !)",
    5: "5. Structures répétitives (for, while, do...while)",
    6: "6. Tableaux à 1 dimension (int[], string[])",
    7: "7. Tableaux à 2 dimensions (matrices int[,])",
    8: "8. Types structurés (struct)",
    9: "9. Procédures, fonctions & passages par référence (ref / out)",
    10: "10. Synthèse de programmation impérative"
  },
  poo: {
    1: "1. Classes, attributs & instanciation (new)",
    2: "2. Constructeurs, surcharge & mot-clé this",
    3: "3. Encapsulation & propriétés C# (get / set)",
    4: "4. Méthodes d'instance & redéfinition de ToString()",
    5: "5. Composition d'objets & collections (List<T>)",
    6: "6. Héritage, visibilité protected & base(...)",
    7: "7. Polymorphisme (virtual, override, abstract, interface)",
    8: "8. Synthèse de programmation orientée objet"
  }
};

function openMasteryModal() {
  if (!state) return;
  const camp = getCamp();
  const cs = getCampState();
  const sectors = getSectorsList().filter(s => !s.secret);
  const evals = getEvalList();
  const body = document.getElementById('mastery-body');
  const foot = document.getElementById('mastery-footer-info');

  let c0 = 0, c1 = 0, c2 = 0, c3 = 0;
  const rowsHTML = sectors.map(sec => {
    const topicLabel = (MASTERY_TOPICS[camp] && MASTERY_TOPICS[camp][sec.id]) || sec.title;
    const missions = getMissionsList().filter(m => m.sector === sec.id);
    const total = missions.length;
    const done = missions.filter(m => !!cs.done[m.id]).length;
    const shiny = missions.filter(m => !!cs.shiny[m.id]).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const shinyPct = total > 0 ? Math.round((shiny / total) * 100) : 0;

    const formEval = evals.find(e => e.kind === 'formatif' && e.chapter === sec.id);
    const formBest = formEval && cs.evals && cs.evals[formEval.id] ? cs.evals[formEval.id].best : null;
    const formMax = formEval ? (formEval.maxPts || 10) : 10;
    const formOk = formBest !== null && formBest !== undefined && (formBest / formMax) >= 0.8;

    let lvl = 0, label = 'À découvrir', tip = 'Commence les exercices de ce chapitre.';
    if (done === 0) {
      lvl = 0; c0++;
    } else if (pct < 50) {
      lvl = 1; c1++; label = 'Je connais un peu';
      tip = `Continue les exercices (${done}/${total}) pour consolider les bases.`;
    } else if (pct < 90 || (shinyPct < 50 && !formOk)) {
      lvl = 2; c2++; label = 'Je maîtrise bien';
      tip = pct < 90
        ? `Termine les derniers exercices (${done}/${total}) et tente le formatif.`
        : `Fais le formatif ou vise plus de ★ Shiny (${shiny}/${total}) pour atteindre la maîtrise complète.`;
    } else {
      lvl = 3; c3++; label = 'Je maîtrise !';
      tip = 'Notion solide ! Prêt pour le sommatif ou le chapitre suivant.';
    }

    const formText = (formBest !== null && formBest !== undefined)
      ? `<span class="${formOk ? 'c-green' : 'c-yellow'}">${formBest}/${formMax}</span>`
      : `<span class="c-muted">—</span>`;

    return `<tr>
      <td><b>${escapeHTML(topicLabel)}</b><div class="mastery-bar-track"><div class="mastery-bar-fill" style="width:${pct}%"></div></div></td>
      <td><span class="mastery-pill lvl-${lvl}">${label}</span></td>
      <td>${done}/${total} <span class="c-muted">(${pct}%)</span></td>
      <td class="c-yellow">★ ${shiny}/${total}</td>
      <td>${formText}</td>
      <td style="font-size:0.72rem;color:#94a3b8;">${escapeHTML(tip)}</td>
      <td><button class="btn-sec" style="padding:3px 7px;font-size:0.7rem;" onclick="jumpToSectorNextMission(${sec.id})">Aller ➜</button></td>
    </tr>`;
  }).join('');

  body.innerHTML = `
    <div class="mastery-disclaimer">
      ℹ️ <b>Grille purement indicative :</b> cet aperçu te permet de savoir où tu te situes sur chaque point de matière (exercices réussis, qualité ★ Shiny et formatif). Elle ne remplace pas les évaluations officielles du professeur.
    </div>
    <div class="mastery-summary-bar">
      <span class="mastery-stat-chip">Campagne : <b class="c-cyan">${camp === 'imp' ? 'Impératif' : 'POO Only'}</b></span>
      <span class="mastery-stat-chip"><span class="mastery-pill lvl-3">Je maîtrise !</span> <b>${c3}</b></span>
      <span class="mastery-stat-chip"><span class="mastery-pill lvl-2">Je maîtrise bien</span> <b>${c2}</b></span>
      <span class="mastery-stat-chip"><span class="mastery-pill lvl-1">Je connais un peu</span> <b>${c1}</b></span>
      <span class="mastery-stat-chip"><span class="mastery-pill lvl-0">À découvrir</span> <b>${c0}</b></span>
    </div>
    <table class="mastery-table">
      <thead>
        <tr>
          <th>Point de matière</th>
          <th>Niveau indicatif</th>
          <th>Exercices</th>
          <th>Shiny</th>
          <th>Formatif</th>
          <th>Conseil</th>
          <th></th>
        </tr>
      </thead>
      <tbody>${rowsHTML}</tbody>
    </table>
    ${renderFrequentErrorsHTML()}
  `;
  if (foot) foot.textContent = `Critère « Je maîtrise ! » : ≥ 90% d'exercices réussis ET (≥ 50% Shiny OU Formatif ≥ 80%).`;
  document.getElementById('mastery-modal').style.display = 'flex';
}

// ============================================================================
// V5.11 SYNTHÈSE D'ERREURS FRÉQUENTES, TRACEUR PAS-À-PAS & SPRINT 5 MINUTES
// ============================================================================
const ERROR_CATS = {
  semi:      { label: "Oubli de point-virgule (;)", docId: "imp_ns" },
  brace:     { label: "Accolade ou parenthèse mal fermée", docId: "imp_ns" },
  type:      { label: "Incompatibilité de types (int / double / string)", docId: "imp_vars" },
  if_assign: { label: "Affectation '=' au lieu de '==' dans un if", docId: "imp_if" },
  oob:       { label: "Indice hors limites (IndexOutOfRange)", docId: "imp_arr1d" },
  loop:      { label: "Boucle infinie ou condition d'arrêt", docId: "imp_loops" },
  nullref:   { label: "Objet null non instancié (NullReference)", docId: "poo_class" },
  uninit:    { label: "Variable locale utilisée avant initialisation", docId: "imp_vars" },
  poo_vis:   { label: "Encapsulation / visibilité (private, override, interface)", docId: "poo_prop" }
};

function trackErrorCategory(msg, fallbackDocId) {
  if (!state || !msg) return;
  const s = String(msg);
  let cat = null;
  if (/CS1002|';'\s*attendu/i.test(s)) cat = 'semi';
  else if (/CS1513|mal ferm|inattendu/i.test(s)) cat = 'brace';
  else if (/CS0642|affectation.*comparaison|au lieu de '=='/i.test(s)) cat = 'if_assign';
  else if (/CS0029|CS0266|convertir/i.test(s)) cat = 'type';
  else if (/IndexOutOfRange/i.test(s)) cat = 'oob';
  else if (/BOUCLE INFINIE|Timeout/i.test(s)) cat = 'loop';
  else if (/NullReference|Cannot read properties of null/i.test(s)) cat = 'nullref';
  else if (/CS0165|non assignée/i.test(s)) cat = 'uninit';
  else if (/CS0122|CS0272|CS0506|CS0535|override|private/i.test(s)) cat = 'poo_vis';
  if (!cat) return;
  state.errorStats = state.errorStats || {};
  state.errorStats[cat] = (state.errorStats[cat] || 0) + 1;
}

function renderFrequentErrorsHTML() {
  const stats = (state && state.errorStats) || {};
  const top = Object.entries(stats)
    .filter(([k, v]) => v > 0 && ERROR_CATS[k])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  if (top.length === 0) {
    return `<div class="err-synth-box"><h4>📌 Points de vigilance (erreurs fréquentes)</h4><div class="c-muted" style="font-size:0.75rem;">Aucune erreur récurrente enregistrée pour le moment — continue comme ça !</div></div>`;
  }
  const rows = top.map(([k, count]) => {
    const meta = ERROR_CATS[k];
    return `<div class="err-synth-row">
      <span>• <b>${escapeHTML(meta.label)}</b></span>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="err-count-pill">${count}×</span>
        <button class="btn-sec" style="padding:2px 8px;font-size:0.7rem;" onclick="document.getElementById('mastery-modal').style.display='none';jumpToDoc('${meta.docId}')">📖 Fiche Doc</button>
      </div>
    </div>`;
  }).join('');
  return `<div class="err-synth-box"><h4>📌 Tes points de vigilance (top erreurs fréquentes)</h4>${rows}</div>`;
}

// --- TRACEUR PAS-À-PAS (MINI DÉBOGUEUR VISUEL) ---
let tracerStepsData = [];
let tracerCurIdx = 0;

function renderTracerView() {
  const body = document.getElementById('tracer-body');
  if (!body) return;
  if (!tracerStepsData.length) {
    body.innerHTML = `<div class="info-box">Aucune itération de boucle détectée dans ton code actuel. Ce traceur est conçu pour suivre pas à pas les boucles <code>for</code>, <code>while</code> et <code>do...while</code>.</div>`;
    return;
  }
  const vars = Object.keys(tracerStepsData[0].vars || {});
  const visible = tracerStepsData.slice(0, tracerCurIdx + 1);
  const headCols = ['Tour', ...vars.map(v => escapeHTML(v))].map(h => `<th>${h}</th>`).join('');
  const rows = visible.map((st, idx) => {
    const prev = idx > 0 ? visible[idx - 1].vars : null;
    const isAct = idx === tracerCurIdx;
    const cells = vars.map(v => {
      const val = st.vars[v];
      const changed = prev && prev[v] !== val;
      return `<td class="${changed ? 'tracer-changed' : ''}">${escapeHTML(val)}</td>`;
    }).join('');
    return `<tr class="${isAct ? 'active-step' : ''}"><td>#${st.step}</td>${cells}</tr>`;
  }).join('');

  body.innerHTML = `
    <div class="tracer-controls">
      <button class="btn-sec" onclick="stepTracerTo(0)">⏮ Début</button>
      <button class="btn-sec" onclick="stepTracerBy(-1)">◀ Précédent</button>
      <button class="btn-run" style="padding:4px 12px;font-size:0.76rem;" onclick="stepTracerBy(1)">▶ Tour suivant</button>
      <button class="btn-sec" onclick="stepTracerTo(${tracerStepsData.length - 1})">⏭ Tout voir (${tracerStepsData.length})</button>
      <span class="c-muted" style="font-size:0.75rem;margin-left:auto;">Tour <b>${tracerCurIdx + 1}</b> / ${tracerStepsData.length}</span>
    </div>
    <div class="tracer-table-wrap">
      <table class="tracer-table">
        <thead><tr>${headCols}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function stepTracerBy(delta) {
  if (!tracerStepsData.length) return;
  tracerCurIdx = Math.max(0, Math.min(tracerStepsData.length - 1, tracerCurIdx + delta));
  renderTracerView();
}
function stepTracerTo(idx) {
  if (!tracerStepsData.length) return;
  tracerCurIdx = Math.max(0, Math.min(tracerStepsData.length - 1, idx));
  renderTracerView();
}

function openStepTracerModal() {
  const m = getCurrentMission();
  if (!m || !editorEl) return;
  const rawCode = editorEl.value;
  const body = document.getElementById('tracer-body');
  const stEl = document.getElementById('tracer-status');
  body.innerHTML = `<div class="c-cyan">Analyse et exécution pas à pas en cours...</div>`;
  document.getElementById('tracer-modal').style.display = 'flex';

  const lint = lintCSharp(rawCode, { docId: m.docId, mustHave: [] });
  if (lint.errors.length > 0) {
    body.innerHTML = `<div class="warn-box">❌ Corrige d'abord l'erreur de syntaxe avant de lancer le traceur :<br><b>${escapeHTML(lint.errors[0].msg)}</b></div>`;
    return;
  }

  let jsCode;
  try { jsCode = transpileCSharpToJS(rawCode); }
  catch (e) {
    body.innerHTML = `<div class="warn-box">Impossible d'analyser ce code : ${escapeHTML(e.message)}</div>`;
    return;
  }

  // Collect local variable names declared with 'let '
  const varSet = new Set();
  const reLet = /\blet\s+([a-zA-Z_]\w*)\b/g;
  let vm;
  while ((vm = reLet.exec(jsCode)) !== null) {
    if (!vm[1].startsWith('__')) varSet.add(vm[1]);
  }
  const varList = Array.from(varSet).slice(0, 8);
  const snapExpr = varList.map(v => `${JSON.stringify(v)}: (typeof ${v} !== 'undefined' ? __fmtTrace(${v}) : '—')`).join(', ');

  // Instrument every loop guard '__tick();' to push a snapshot (capped at 40 steps)
  const instrumented = jsCode.replace(/__tick\(\);/g, `__tick(); if (__trace.length < 40) __trace.push({ step: __trace.length + 1, vars: { ${snapExpr} } });`);

  // Determine how to invoke the code: Main() or the first mission test expression
  let callSnippet = '';
  if (/function\s+Main\s*\(/.test(instrumented)) {
    callSnippet = 'Main();';
  } else if (m.tests && m.tests.length > 0 && m.tests[0].assert) {
    callSnippet = `(function(){ ${m.tests[0].assert} })();`;
  }

  const tracerSetup = `
    const __trace = [];
    function __fmtTrace(v) {
      if (v === null) return 'null';
      if (v === undefined) return '—';
      if (Array.isArray(v)) return '[' + v.slice(0, 6).join(', ') + (v.length > 6 ? ', ...' : '') + ']';
      if (typeof v === 'object' && v.__rows) return 'Matrice ' + v.GetLength(0) + 'x' + v.GetLength(1);
      if (typeof v === 'object') return v.ToString ? v.ToString() : JSON.stringify(v);
      return String(v);
    }
  `;

  try {
    const runner = new Function(`
      "use strict";
      let __steps = 0;
      const __lines = [];
      function __tick() { if (++__steps > 2000) throw new Error("BOUCLE_INFINIE"); }
      function __idiv(a, b) { if (b === 0) throw new Error("DivideByZeroException"); return (a / b) | 0; }
      function __println(v="") { __lines.push(String(v)); }
      function __print(v="") { __lines.push(String(v)); }
      function __csFmt(v) { return v === true ? "True" : (v === false ? "False" : String(v ?? "")); }
      function __csFmtSpec(v, s) { return typeof v === "number" ? v.toFixed(2) : __csFmt(v); }
      function __csParseInt(s) { return parseInt(s, 10) | 0; }
      function __csParseDouble(s) { return Number(String(s).replace(',', '.')); }
      function __csRound(x) { return Math.round(x); }
      function __csArr(a) { return a; }
      function __cloneStruct(o) { return o && o.__clone ? o.__clone() : o; }
      function __wrap2D(rows) { return { __rows: rows, length: rows.length * (rows[0] ? rows[0].length : 0), GetLength(d) { return d === 0 ? rows.length : (rows[0] ? rows[0].length : 0); } }; }
      function __make2D(r, c, def) { return __wrap2D(Array.from({ length: r }, () => Array.from({ length: c }, () => def))); }
      function __get2D(m, i, j) { return (m.__rows || m)[i][j]; }
      function __set2D(m, i, j, val) { (m.__rows || m)[i][j] = val; }
      ${tracerSetup}
      ${instrumented}
      ${callSnippet}
      return __trace;
    `);
    tracerStepsData = runner() || [];
    tracerCurIdx = 0;
    if (stEl) stEl.textContent = tracerStepsData.length >= 40
      ? "Trace limitée aux 40 premiers tours de boucle."
      : `${tracerStepsData.length} tour(s) enregistré(s). Les variables modifiées apparaissent en ambre.`;
    renderTracerView();
  } catch (err) {
    body.innerHTML = `<div class="warn-box">⚠️ Exécution interrompue pendant le traçage : <b>${escapeHTML(err.message || String(err))}</b></div>`;
  }
}

// --- DÉFI DU JOUR — SPRINT 5 MINUTES (AVEC CHRONO 05:00) ---
const SPRINT_BANK = {
  imp: [
    {
      title: "Boucles & Modulo",
      traceCode: "int s = 0;\nfor (int i = 1; i <= 4; i++) {\n    if (i % 2 == 0) s += i;\n}\nConsole.WriteLine(s);",
      traceOpts: ["4", "6", "10", "8"], traceAns: 1,
      codePrompt: "Complète 'static int CalculerTriple(int x)' pour retourner x multiplié par 3 (ex: CalculerTriple(4) -> 12, CalculerTriple(-2) -> -6).",
      codeStarter: "using System;\nnamespace Sprint {\n    class Program {\n        // Retourne x * 3\n        static int CalculerTriple(int x) {\n            return 0;\n        }\n    }\n}",
      codeTests: [{ label: "CalculerTriple(4)==12 & CalculerTriple(-2)==-6", callMain: false, assert: "return CalculerTriple(4)===12 && CalculerTriple(-2)===-6;" }]
    },
    {
      title: "Division entière & Conditions composées",
      traceCode: "int a = 11, b = 4;\nConsole.WriteLine(a / b + \"-\" + a % b);",
      traceOpts: ["2.75-3", "2-3", "3-2", "2-1"], traceAns: 1,
      codePrompt: "Complète 'static bool CalculerPairPositif(int n)' : retourne true si n > 0 ET n est pair (n % 2 == 0), sinon false (ex: 4 -> true, -2 -> false, 3 -> false).",
      codeStarter: "using System;\nnamespace Sprint {\n    class Program {\n        // Retourne true si n > 0 et n est pair\n        static bool CalculerPairPositif(int n) {\n            return false;\n        }\n    }\n}",
      codeTests: [{ label: "4->true, -2->false, 3->false", callMain: false, assert: "return CalculerPairPositif(4)===true && CalculerPairPositif(-2)===false && CalculerPairPositif(3)===false;" }]
    },
    {
      title: "Tableaux 1D & Filtrage",
      traceCode: "int[] t = { 3, 7, 2, 5 };\nint m = t[0];\nfor (int i = 1; i < t.Length; i++)\n    if (t[i] < m) m = t[i];\nConsole.WriteLine(m);",
      traceOpts: ["3", "7", "2", "5"], traceAns: 2,
      codePrompt: "Complète 'static int CalculerSommePairs(int[] tab)' : additionne uniquement les éléments pairs de tab (tab[i] % 2 == 0) et retourne le total (ex: [2,3,4,5] -> 6).",
      codeStarter: "using System;\nnamespace Sprint {\n    class Program {\n        // Additionne uniquement les nombres pairs de tab\n        static int CalculerSommePairs(int[] tab) {\n            int s = 0;\n            return s;\n        }\n    }\n}",
      codeTests: [{ label: "[2,3,4,5]->6", callMain: false, assert: "return CalculerSommePairs([2,3,4,5])===6;" }]
    },
    {
      title: "Matrices 2D & Seuil",
      traceCode: "int[,] g = { {2, 5}, {8, 1} };\nint c = 0;\nfor (int i = 0; i < g.GetLength(0); i++)\n    for (int j = 0; j < g.GetLength(1); j++)\n        if (g[i, j] >= 5) c++;\nConsole.WriteLine(c);",
      traceOpts: ["1", "2", "3", "4"], traceAns: 1,
      codePrompt: "Complète 'static int CalculerSeuil2D(int[,] grille, int seuil)' : additionne toutes les cases strictement supérieures à seuil (ex: [[4,12],[8,25]], seuil 10 -> 37).",
      codeStarter: "using System;\nnamespace Sprint {\n    class Program {\n        // Additionne les cases > seuil dans grille\n        static int CalculerSeuil2D(int[,] grille, int seuil) {\n            int somme = 0;\n            return somme;\n        }\n    }\n}",
      codeTests: [{ label: "[[4,12],[8,25]] seuil 10 -> 37", callMain: false, assert: "return CalculerSeuil2D(__wrap2D([[4,12],[8,25]]), 10)===37;" }]
    }
  ],
  poo: [
    {
      title: "Références & Constructeurs",
      traceCode: "class Box { public int V; }\nBox a = new Box(); a.V = 10;\nBox b = a; b.V = 25;\nConsole.WriteLine(a.V);",
      traceOpts: ["10", "25", "0", "Erreur"], traceAns: 1,
      codePrompt: "Ajoute le constructeur 'public Drone(string nom, int vie)' à la classe Drone pour initialiser les propriétés Nom et Vie (ex: new Drone(\"R2\", 80)).",
      codeStarter: "using System;\nnamespace SprintPoo {\n    class Drone {\n        public string Nom { get; set; }\n        public int Vie { get; set; }\n        // Ajoute ici : public Drone(string nom, int vie)\n    }\n}",
      codeTests: [{ label: "new Drone('R2', 80)", callMain: false, assert: "const d=new Drone('R2',80); return d.Nom==='R2' && d.Vie===80;" }]
    },
    {
      title: "Polymorphisme & ToString()",
      traceCode: "class A { public virtual int F() => 5; }\nclass B : A { public override int F() => 12; }\nA obj = new B();\nConsole.WriteLine(obj.F());",
      traceOpts: ["5", "12", "17", "Erreur"], traceAns: 1,
      codePrompt: "Ajoute 'public override string ToString()' à la classe Robot pour retourner \"{Nom}:{Vie}\" (ex: new Robot(\"Alpha\", 90).ToString() -> \"Alpha:90\").",
      codeStarter: "using System;\nnamespace SprintPoo {\n    class Robot {\n        public string Nom { get; set; }\n        public int Vie { get; set; }\n        public Robot(string n, int v) { Nom = n; Vie = v; }\n        // Ajoute ici : public override string ToString()\n    }\n}",
      codeTests: [{ label: "ToString() -> 'Alpha:90'", callMain: false, assert: "return new Robot('Alpha',90).ToString()==='Alpha:90';" }]
    },
    {
      title: "Encapsulation & Bornage",
      traceCode: "class Bouclier {\n    private int _v = 50;\n    public int V { get => _v; set => _v = value < 0 ? 0 : value; }\n}\nBouclier b = new Bouclier(); b.V = -12;\nConsole.WriteLine(b.V);",
      traceOpts: ["-12", "50", "0", "Erreur"], traceAns: 2,
      codePrompt: "Complète la propriété 'Charge' de Batterie : get retourne _charge ; set borne value entre 0 et 100 (ex: b.Charge = 140 -> 100, b.Charge = -5 -> 0).",
      codeStarter: "using System;\nnamespace SprintPoo {\n    class Batterie {\n        private int _charge;\n        public int Charge {\n            get { return _charge; }\n            set { /* Borne entre 0 et 100 */ }\n        }\n    }\n}",
      codeTests: [{ label: "140->100 et -5->0", callMain: false, assert: "const b=new Batterie(); b.Charge=140; const ok1=b.Charge===100; b.Charge=-5; return ok1 && b.Charge===0;" }]
    }
  ]
};

let sprintTimerId = null;
let sprintSecondsLeft = 300;
let activeSprintItem = null;
let sprintRunning = false;

function stopSprintTimer() {
  if (sprintTimerId) { clearInterval(sprintTimerId); sprintTimerId = null; }
  sprintRunning = false;
}

function closeSprintModal() {
  stopSprintTimer();
  document.getElementById('sprint-modal').style.display = 'none';
}

function getTodayIsoDate() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function openSprintModal() {
  if (!state) return;
  stopSprintTimer();
  const camp = getCamp();
  const bank = SPRINT_BANK[camp] || SPRINT_BANK.imp;
  const today = getTodayIsoDate();
  const sp = state.sprint || { lastDate: null, streak: 0, totalDone: 0 };
  const dayHash = today.split('-').reduce((a, b) => a + parseInt(b, 10), 0);
  activeSprintItem = bank[dayHash % bank.length];
  sprintSecondsLeft = 300;

  const alreadyDone = sp.lastDate === today;
  const body = document.getElementById('sprint-body');
  const foot = document.getElementById('sprint-footer-info');
  const btnSub = document.getElementById('btn-sprint-submit');
  if (btnSub) btnSub.classList.add('hidden');
  if (foot) foot.textContent = `🔥 Série Sprint : ${sp.streak || 0} jour(s) · Sprints réussis : ${sp.totalDone || 0}`;

  body.innerHTML = `
    <div class="sprint-timer-bar">
      <div>
        <b>Sprint ${camp === 'imp' ? 'Impératif' : 'POO'} du ${today} — ${escapeHTML(activeSprintItem.title || '')}</b><br>
        <span class="c-muted" style="font-size:0.73rem;">${alreadyDone ? '✅ Déjà validé aujourd\'hui (tu peux t\'entraîner à nouveau librement).' : 'Complète les 2 épreuves avant la fin des 5 minutes pour gagner +50 cr !'}</span>
      </div>
      <div class="sprint-clock" id="sprint-clock">05:00</div>
    </div>
    <div style="text-align:center;padding:24px 10px;">
      <p style="color:#cbd5e1;font-size:0.84rem;margin-bottom:14px;">Dès que tu cliques sur <b>Démarrer</b>, le chronomètre de 5 minutes se lance pour te mettre en conditions de concentration.</p>
      <button class="btn-run" style="padding:9px 20px;font-size:0.88rem;" onclick="startSprintSession()">▶ Démarrer le Sprint (05:00)</button>
    </div>
  `;
  document.getElementById('sprint-modal').style.display = 'flex';
}

function renderSprintUmlPreview() {
  const ed = document.getElementById('sprint-code-ed');
  const box = document.getElementById('sprint-uml-live');
  if (!ed || !box) return;
  const entities = parseUmlFromCSharp(ed.value);
  if (!entities.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div style="margin-top:8px;"><div class="c-muted" style="font-size:0.71rem;margin-bottom:4px;">📐 Aperçu UML en direct :</div>${renderUmlCardsHTML(entities)}</div>`;
}

function startSprintSession() {
  if (!activeSprintItem) return;
  sprintRunning = true;
  sprintSecondsLeft = 300;
  const item = activeSprintItem;
  const camp = getCamp();
  const body = document.getElementById('sprint-body');
  const btnSub = document.getElementById('btn-sprint-submit');
  if (btnSub) { btnSub.classList.remove('hidden'); btnSub.disabled = false; }

  const optsHTML = item.traceOpts.map((opt, idx) =>
    `<label class="quiz-opt"><input type="radio" name="sprint-trace" value="${idx}"> ${escapeHTML(opt)}</label>`
  ).join('');

  body.innerHTML = `
    <div class="sprint-timer-bar">
      <div><b>⏱️ Chrono actif — ${escapeHTML(item.title || '')}</b><br><span class="c-muted" style="font-size:0.72rem;">Réponds aux 2 épreuves puis clique sur « Valider le Sprint » (ou Ctrl+Entrée).</span></div>
      <div class="sprint-clock" id="sprint-clock">05:00</div>
    </div>
    <div class="sprint-card">
      <h4>1) Trace mentale (sans exécuter) — Que va afficher ce code ?</h4>
      <pre class="doc-code">${escapeHTML(item.traceCode)}</pre>
      ${optsHTML}
      <div id="sprint-trace-res" style="margin-top:6px;font-size:0.76rem;"></div>
    </div>
    <div class="sprint-card">
      <h4>2) Mini-défi C# — ${escapeHTML(item.codePrompt)}</h4>
      <textarea id="sprint-code-ed" class="exam-code-area" style="min-height:135px;" spellcheck="false" autocomplete="off">${escapeHTML(item.codeStarter)}</textarea>
      ${camp === 'poo' ? '<div id="sprint-uml-live"></div>' : ''}
      <div id="sprint-code-res" style="margin-top:6px;font-size:0.76rem;"></div>
    </div>
  `;

  const ed = document.getElementById('sprint-code-ed');
  if (ed) {
    ed.addEventListener('paste', e => { e.preventDefault(); toast("🚫 Collage désactivé dans le Sprint !"); });
    ed.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ed.selectionStart, end = ed.selectionEnd;
        ed.value = ed.value.substring(0, s) + '    ' + ed.value.substring(end);
        ed.selectionStart = ed.selectionEnd = s + 4;
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        submitSprintChallenge();
      }
    });
    if (camp === 'poo') {
      ed.addEventListener('input', renderSprintUmlPreview);
      renderSprintUmlPreview();
    }
  }

  sprintTimerId = setInterval(() => {
    sprintSecondsLeft--;
    const clk = document.getElementById('sprint-clock');
    const mm = String(Math.max(0, Math.floor(sprintSecondsLeft / 60))).padStart(2, '0');
    const ss = String(Math.max(0, sprintSecondsLeft % 60)).padStart(2, '0');
    if (clk) {
      clk.textContent = `${mm}:${ss}`;
      if (sprintSecondsLeft <= 60) clk.classList.add('urgent');
    }
    if (sprintSecondsLeft <= 0) {
      stopSprintTimer();
      toast("⏰ Temps écoulé ! Validation automatique du Sprint...");
      submitSprintChallenge();
    }
  }, 1000);
}

function submitSprintChallenge() {
  if (!activeSprintItem) return;
  stopSprintTimer();
  const item = activeSprintItem;
  const sel = document.querySelector('input[name="sprint-trace"]:checked');
  const traceOk = sel && parseInt(sel.value, 10) === item.traceAns;
  const traceRes = document.getElementById('sprint-trace-res');
  if (traceRes) {
    traceRes.innerHTML = traceOk
      ? `<span class="c-green">✅ Bonne réponse !</span>`
      : `<span class="c-red">❌ Réponse attendue : ${escapeHTML(item.traceOpts[item.traceAns])}</span>`;
  }

  const ed = document.getElementById('sprint-code-ed');
  const codeVal = ed ? ed.value : '';
  const codeRes = document.getElementById('sprint-code-res');
  if (codeRes) codeRes.innerHTML = `<span class="c-cyan">Vérification du code...</span>`;

  executeCSharpMissionAsync(codeVal, { docId: 'imp_ns', mustHave: [], tests: item.codeTests }, (res) => {
    const codeOk = !!res.ok;
    if (codeRes) {
      codeRes.innerHTML = codeOk
        ? `<span class="c-green">✅ Mini-défi C# réussi !</span>`
        : `<span class="c-red">❌ ${escapeHTML(res.compilerError || (res.testResults && res.testResults[0] ? res.testResults[0].detail : 'Test échoué'))}</span>`;
    }
    const score = (traceOk ? 1 : 0) + (codeOk ? 1 : 0);
    const today = getTodayIsoDate();
    state.sprint = state.sprint || { lastDate: null, streak: 0, totalDone: 0 };
    const firstToday = state.sprint.lastDate !== today;
    const btnSub = document.getElementById('btn-sprint-submit');
    if (btnSub) btnSub.disabled = true;

    if (score === 2) {
      sfx('win');
      if (firstToday) {
        const reward = sprintSecondsLeft > 0 ? 50 : 35;
        state.coins = (state.coins || 0) + reward;
        state.score = (state.score || 0) + 100;
        state.sprint.lastDate = today;
        state.sprint.streak = (state.sprint.streak || 0) + 1;
        state.sprint.totalDone = (state.sprint.totalDone || 0) + 1;
        saveState(); updateAllUI();
        toast(`⏱️ Sprint 5 min réussi (2/2) ! +${reward} cr · Série ${state.sprint.streak}j !`);
      } else {
        toast("⏱️ Sprint 2/2 réussi (entraînement) !");
      }
    } else if (score === 1) {
      sfx('ok');
      toast("⏱️ Sprint terminé : 1/2. Tu peux réessayer demain ou revoir la doc !");
    } else {
      sfx('err');
      toast("⏱️ Sprint terminé : 0/2. Regarde la correction ci-dessus !");
    }
    const foot = document.getElementById('sprint-footer-info');
    if (foot) foot.textContent = `Résultat : ${score}/2 · 🔥 Série Sprint : ${state.sprint.streak || 0} jour(s)`;
  });
}

// ============================================================================
// V5.12 MODE PROJECTEUR (F9), UML AUTO (POO), REMÉDIATION & DÉFENSE FLASH
// ============================================================================
function toggleProjectorMode() {
  const on = document.body.classList.toggle('projector-mode');
  const btn = document.getElementById('btn-projector-mode');
  if (btn) btn.textContent = on ? '📽️ Quitter Projecteur (F9)' : '📽️ Mode Projecteur (F9)';
  closeTopbarMenu();
  toast(on ? '📽️ Mode Projecteur activé (F9 pour quitter).' : '📽️ Mode Projecteur désactivé.');
}

// --- PARCOURS DE REMÉDIATION CIBLÉ (3 EXERCICES) ---
let remedQueue = [];
let remedIdx = 0;

function renderRemediationBar() {
  const bar = document.getElementById('remed-bar');
  const txt = document.getElementById('remed-bar-text');
  if (!bar || !txt) return;
  if (!remedQueue.length) { bar.classList.remove('show'); return; }
  const cs = getCampState();
  const doneCount = remedQueue.filter(id => !!cs.done[id]).length;
  const curId = remedQueue[remedIdx];
  const curM = getMissionsList().find(x => x.id === curId);
  txt.innerHTML = `🎯 <b>Parcours de remédiation (${remedIdx + 1}/${remedQueue.length})</b> — ${curM ? escapeHTML(curM.code + ' ' + curM.title) : ''} · Validés : ${doneCount}/${remedQueue.length}`;
  bar.classList.add('show');
}

function startRemediationPath() {
  if (!state) return;
  const cs = getCampState();
  const missions = getMissionsList().filter(m => !getSectorsList().find(s => s.id === m.sector && s.secret));
  const sectors = getSectorsList().filter(s => !s.secret);

  // 1. Prioritize sectors with 1%..89% completion ("Je connais un peu" / "Je maîtrise bien")
  const weakSectors = sectors.map(sec => {
    const list = missions.filter(m => m.sector === sec.id);
    const done = list.filter(m => !!cs.done[m.id]).length;
    const pct = list.length ? (done / list.length) : 0;
    return { id: sec.id, pct, done, total: list.length };
  }).filter(s => s.done > 0 && s.pct < 0.9).sort((a, b) => a.pct - b.pct);

  const picked = [];
  const addMission = (m) => {
    if (m && !picked.includes(m.id) && picked.length < 3) picked.push(m.id);
  };

  for (const ws of weakSectors) {
    const cand = missions.find(m => m.sector === ws.id && !cs.done[m.id]);
    addMission(cand);
  }
  // 2. Fill with missions that had errors or are not Shiny yet
  const errMissions = missions.filter(m => (cs.errors[m.id] || 0) > 0 && !cs.shiny[m.id]);
  for (const em of errMissions) addMission(em);
  // 3. Fallback: next undone missions
  for (const m of missions) {
    if (!cs.done[m.id]) addMission(m);
  }
  if (!picked.length) {
    toast("🎉 Aucun point faible détecté : tu as déjà tout validé !");
    return;
  }
  remedQueue = picked;
  remedIdx = 0;
  document.getElementById('mastery-modal').style.display = 'none';
  selectMission(remedQueue[0], true);
  renderRemediationBar();
  toast(`🎯 Parcours de remédiation lancé (${remedQueue.length} exercices ciblés) !`);
}

function nextRemediationMission() {
  if (!remedQueue.length) return;
  remedIdx = (remedIdx + 1) % remedQueue.length;
  selectMission(remedQueue[remedIdx], true);
  renderRemediationBar();
}

function stopRemediationPath() {
  remedQueue = [];
  remedIdx = 0;
  renderRemediationBar();
  toast("Parcours de remédiation terminé.");
}

// --- SCHÉMA UML AUTOMATIQUE (PARSING TOP-LEVEL BRACE-AWARE DU CODE C#) ---
function extractTopLevelClassStatements(body) {
  // Splits a class/struct/interface body into top-level member declarations only.
  // Anything nested inside method/property { ... } blocks is ignored, so local variables
  // like 'int s = 0;' inside methods NEVER pollute the UML attributes!
  const members = [];
  let cur = '';
  let depth = 0;
  let i = 0;
  while (i < body.length) {
    const ch = body[i];
    if (ch === '{') {
      if (depth === 0) {
        const closeIdx = findMatchingBrace(body, i);
        if (closeIdx === -1) break;
        const inner = body.slice(i + 1, closeIdx);
        // Preserve compact get/set info for properties, collapse method bodies to '{}'
        const isPropBlock = /\bget\b/.test(inner) || /\bset\b/.test(inner);
        const tag = isPropBlock
          ? ('{ ' + (/\bget\b/.test(inner) ? 'get; ' : '') + (/\bprivate\s+set\b/.test(inner) ? 'private set; ' : (/\bset\b/.test(inner) ? 'set; ' : '')) + '}')
          : '{}';
        const stmt = (cur + ' ' + tag).trim();
        if (stmt) members.push(stmt);
        cur = '';
        i = closeIdx + 1;
        continue;
      }
      depth++;
    } else if (ch === '}') {
      depth = Math.max(0, depth - 1);
    } else if (ch === ';' && depth === 0) {
      const stmt = (cur + ';').trim();
      if (stmt && stmt !== ';') members.push(stmt);
      cur = '';
      i++;
      continue;
    } else if (depth === 0) {
      cur += ch;
    }
    i++;
  }
  return members;
}

function parseUmlFromCSharp(rawCode) {
  const { code } = maskLiteralsAndComments(rawCode);
  const entities = [];
  const re = /\b(?:public\s+|internal\s+|private\s+|protected\s+)?(abstract\s+|sealed\s+)?(class|interface|struct)\s+(\w+)(?:\s*:\s*([^{]+))?\s*\{/g;
  let m;
  while ((m = re.exec(code)) !== null) {
    const isAbs = (m[1] || '').trim() === 'abstract';
    const kind = m[2], name = m[3];
    if (name === 'Program') continue;
    const bases = (m[4] || '').split(',').map(b => b.trim()).filter(Boolean);
    const op = m.index + m[0].length - 1;
    const cl = findMatchingBrace(code, op);
    if (cl === -1) break;
    const body = code.slice(op + 1, cl);

    const attrs = [];
    const methods = [];
    const members = extractTopLevelClassStatements(body);

    for (const rawStmt of members) {
      const stmt = rawStmt.replace(/\s+/g, ' ').trim();
      if (!stmt || stmt.startsWith('using ')) continue;

      // 1. Constructor: [vis] ClassName(params) [: base/this(...)] {}
      const ctorRe = new RegExp(`^(?:(public|private|protected|internal)\s+)?${name}\s*\(([^)]*)\)`);
      const cm = stmt.match(ctorRe);
      if (cm) {
        const vis = cm[1] || 'private';
        const sym = vis === 'public' ? '+' : (vis === 'protected' ? '#' : '-');
        methods.push({ sym, vis, isStatic: false, isAbstract: false, text: `${name}(${cm[2].trim()})` });
        continue;
      }

      // 2. Method: [vis] [mods] ReturnType MethodName(params) ({} | ; | => ...)
      const methRe = /^(?:(public|private|protected|internal)\s+)?((?:(?:static|virtual|override|abstract|new|readonly)\s+)*)(List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*\(([^)]*)\)\s*(?:\{\}|;|=>)/;
      const mm = stmt.match(methRe);
      if (mm) {
        const vis = mm[1] || (kind === 'interface' ? 'public' : 'private');
        const mods = mm[2] || '';
        const ret = mm[3], mName = mm[4], params = mm[5].trim();
        const sym = vis === 'public' ? '+' : (vis === 'protected' ? '#' : '-');
        methods.push({
          sym, vis,
          isStatic: /\bstatic\b/.test(mods),
          isAbstract: /\babstract\b/.test(mods) || kind === 'interface',
          text: `${mName}(${params}) : ${ret}`
        });
        continue;
      }

      // 3. Property or Field: [vis] [mods] Type Name ({ get... } | => ... | = ...; | ;)
      const propRe = /^(?:(public|private|protected|internal)\s+)?((?:(?:static|readonly|virtual|override|const)\s+)*)(List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*(?:\{([^}]*)\}|=>|=|;)/;
      const pm = stmt.match(propRe);
      if (pm) {
        const vis = pm[1] || (kind === 'interface' ? 'public' : 'private');
        const mods = pm[2] || '';
        const typ = pm[3], pName = pm[4];
        const acc = (pm[5] || '').trim();
        const sym = vis === 'public' ? '+' : (vis === 'protected' ? '#' : '-');
        const tag = acc ? ` {${acc.replace(/;\s*$/, '')}}` : (/=>/.test(stmt) ? ' {get}' : '');
        attrs.push({
          sym, vis, type: typ,
          isStatic: /\bstatic\b/.test(mods),
          text: `${pName} : ${typ}${tag}`
        });
      }
    }
    entities.push({ name, kind, isAbs, bases, attrs, methods });
  }

  // Classify relations (inheritance vs interface realization vs composition)
  const entityNames = new Set(entities.map(e => e.name));
  const ifaceNames = new Set(entities.filter(e => e.kind === 'interface').map(e => e.name));
  for (const e of entities) {
    e.parentClasses = [];
    e.implInterfaces = [];
    for (const b of e.bases) {
      if (ifaceNames.has(b) || /^I[A-Z]/.test(b)) e.implInterfaces.push(b);
      else e.parentClasses.push(b);
    }
    const comps = new Set();
    for (const a of e.attrs) {
      const mList = a.type.match(/^List<(\w+)>$/);
      const mArr = a.type.match(/^(\w+)\[\]$/);
      if (mList && entityNames.has(mList[1]) && mList[1] !== e.name) comps.add(`◆──* ${mList[1]}`);
      else if (mArr && entityNames.has(mArr[1]) && mArr[1] !== e.name) comps.add(`◆──* ${mArr[1]}`);
      else if (entityNames.has(a.type) && a.type !== e.name) comps.add(`◆── ${a.type}`);
    }
    e.compositions = Array.from(comps);
  }
  return entities;
}

function renderUmlCardsHTML(entities) {
  const cards = entities.map(e => {
    const cls = e.kind === 'interface' ? 'uml-interface' : (e.isAbs ? 'uml-abstract' : '');
    const stereo = e.kind === 'interface' ? '«interface»' : (e.kind === 'struct' ? '«struct»' : (e.isAbs ? '«abstract»' : ''));
    const inhTags = e.parentClasses.map(p => `<span class="uml-parent-tag">──▷ ${escapeHTML(p)}</span>`).join('');
    const ifTags = e.implInterfaces.map(i => `<span class="uml-rel-tag">┄┄▷ ${escapeHTML(i)}</span>`).join('');
    const compTags = e.compositions.map(c => `<span class="uml-comp-tag">${escapeHTML(c)}</span>`).join('');
    const fmtAttr = it => {
      const vCls = it.sym === '+' ? 'uml-vis-pub' : (it.sym === '#' ? 'uml-vis-prot' : 'uml-vis-priv');
      const stCls = it.isStatic ? 'uml-static' : '';
      return `<div class="uml-item ${stCls}"><span class="${vCls}">${it.sym}</span> ${escapeHTML(it.text)}</div>`;
    };
    const fmtMeth = it => {
      const vCls = it.sym === '+' ? 'uml-vis-pub' : (it.sym === '#' ? 'uml-vis-prot' : 'uml-vis-priv');
      const extra = (it.isStatic ? ' uml-static' : '') + (it.isAbstract ? ' uml-abstract-m' : '');
      return `<div class="uml-item${extra}"><span class="${vCls}">${it.sym}</span> ${escapeHTML(it.text)}</div>`;
    };
    const attrHTML = e.attrs.length ? e.attrs.map(fmtAttr).join('') : `<div class="uml-item c-muted">(aucun attribut)</div>`;
    const methHTML = e.methods.length ? e.methods.map(fmtMeth).join('') : `<div class="uml-item c-muted">(aucune méthode)</div>`;
    return `<div class="uml-class-box ${cls}">
      <div class="uml-class-hdr">
        ${stereo ? `<span class="uml-stereotype">${stereo}</span>` : ''}
        <span class="uml-class-name">${escapeHTML(e.name)}</span>
        ${inhTags}${ifTags}${compTags}
      </div>
      <div class="uml-section">${attrHTML}</div>
      <div class="uml-section">${methHTML}</div>
    </div>`;
  }).join('');
  return `<div class="uml-canvas">${cards}</div>`;
}

function openUmlModal() {
  if (!editorEl) return;
  const body = document.getElementById('uml-body');
  const entities = parseUmlFromCSharp(editorEl.value);
  if (!entities.length) {
    body.innerHTML = `<div class="info-box">Aucune classe, structure ou interface détectée (hors <code>Program</code>) dans ton code actuel. Ce diagramme UML est particulièrement utile sur les chapitres <b>struct</b> et toute la campagne <b>POO</b>.</div>`;
  } else {
    body.innerHTML = renderUmlCardsHTML(entities);
  }
  document.getElementById('uml-modal').style.display = 'flex';
}

// --- DÉFENSE ORALE / QUIZ FLASH (15 SECONDES APRÈS VALIDATION) ---
let flashTimerId = null;
let activeFlashQ = null;

function buildFlashQuestion(m, code) {
  if (/for\s*\([^;]+;[^;]*<\s*\w+\.Length/.test(code)) {
    return {
      q: "Dans ta boucle sur le tableau, que se passerait-il si tu remplaçais '< tab.Length' par '<= tab.Length' ?",
      opts: ["Rien, le résultat serait identique", "Une IndexOutOfRangeException au dernier tour", "La boucle ne tournerait jamais"],
      ans: 1
    };
  }
  if (/\bprivate\b/.test(code) && /\b(get|set)\b/.test(code)) {
    return {
      q: "Pourquoi le champ interne est-il déclaré 'private' derrière une propriété 'public' ?",
      opts: ["Pour accélérer la compilation", "Pour protéger les données et contrôler les valeurs via le set", "Parce que C# interdit les champs publics"],
      ans: 1
    };
  }
  if (/\boverride\b/.test(code)) {
    return {
      q: "Quel mot-clé doit figurer dans la classe mère pour autoriser 'override' dans la classe fille ?",
      opts: ["static ou const", "virtual ou abstract", "private ou sealed"],
      ans: 1
    };
  }
  if (/:\s*base\s*\(/.test(code)) {
    return {
      q: "À quel moment s'exécute le constructeur parent appelé via ': base(...)' ?",
      opts: ["Avant le corps du constructeur de la classe fille", "Après le corps du constructeur de la classe fille", "Uniquement si la classe mère est abstract"],
      ans: 0
    };
  }
  if (/List\s*</.test(code)) {
    return {
      q: "Quelle propriété permet d'obtenir le nombre d'éléments d'une 'List<T>' en C# ?",
      opts: [".Length", ".Count", ".Size()"],
      ans: 1
    };
  }
  if (/\b(ref|out)\b/.test(code)) {
    return {
      q: "Quelle est la différence principale entre un paramètre 'ref' et un paramètre 'out' ?",
      opts: ["'ref' exige une variable déjà initialisée avant l'appel ; 'out' oblige la méthode à l'assigner", "Aucune différence", "'out' ne fonctionne qu'avec les string"],
      ans: 0
    };
  }
  if (/GetLength\s*\(\s*1\s*\)/.test(code)) {
    return {
      q: "Dans une matrice 2D 'int[,] m', que renvoie m.GetLength(1) ?",
      opts: ["Le nombre de lignes", "Le nombre de colonnes", "Le nombre total de cases"],
      ans: 1
    };
  }
  return {
    q: "En C#, que fait la division '7 / 2' entre deux variables de type 'int' ?",
    opts: ["3.5", "3 (division entière tronquée)", "4 (arrondi supérieur)"],
    ans: 1
  };
}

function closeFlashQuizModal() {
  if (flashTimerId) { clearInterval(flashTimerId); flashTimerId = null; }
  document.getElementById('flash-modal').style.display = 'none';
}

function answerFlashQuiz(idx) {
  if (!activeFlashQ) return;
  if (flashTimerId) { clearInterval(flashTimerId); flashTimerId = null; }
  const ok = idx === activeFlashQ.ans;
  const st = document.getElementById('flash-status');
  if (ok) {
    sfx('coin');
    state.coins = (state.coins || 0) + 15;
    saveState(); updateAllUI();
    if (st) st.innerHTML = `<span class="c-green">✅ Exact ! Compréhension validée (+15 cr).</span>`;
    toast("🎤 Défense Flash réussie ! +15 cr");
  } else {
    sfx('err');
    if (st) st.innerHTML = `<span class="c-red">❌ Réponse attendue : ${escapeHTML(activeFlashQ.opts[activeFlashQ.ans])}</span>`;
  }
  document.querySelectorAll('.flash-opt-btn').forEach(b => b.disabled = true);
  activeFlashQ = null;
}

function maybeTriggerFlashQuiz(m, codeSnapshot) {
  if (!state || !m) return;
  // Trigger on boss/debug missions once per mission (so it stays engaging and never spammy)
  state.flashSeen = state.flashSeen || {};
  if (state.flashSeen[m.id]) return;
  if (m.kind !== 'boss' && m.kind !== 'debug') return;
  state.flashSeen[m.id] = true;

  const fq = buildFlashQuestion(m, codeSnapshot);
  activeFlashQ = fq;
  let left = 15;
  const pill = document.getElementById('flash-timer-pill');
  const body = document.getElementById('flash-body');
  const st = document.getElementById('flash-status');
  if (pill) pill.textContent = '15s';
  if (st) st.textContent = 'Choisis une réponse avant la fin du chrono.';

  body.innerHTML = `
    <div style="font-size:0.88rem;color:#f8fafc;font-weight:600;margin-bottom:10px;line-height:1.45;">${escapeHTML(fq.q)}</div>
    <div style="display:flex;flex-direction:column;gap:6px;">
      ${fq.opts.map((o, i) => `<button class="btn-sec flash-opt-btn" style="text-align:left;padding:8px 10px;font-size:0.8rem;" onclick="answerFlashQuiz(${i})">${escapeHTML(o)}</button>`).join('')}
    </div>
  `;
  document.getElementById('flash-modal').style.display = 'flex';
  if (flashTimerId) clearInterval(flashTimerId);
  flashTimerId = setInterval(() => {
    left--;
    if (pill) pill.textContent = left + 's';
    if (left <= 0) {
      clearInterval(flashTimerId); flashTimerId = null;
      if (activeFlashQ) {
        if (st) st.innerHTML = `<span class="c-yellow">⏰ Temps écoulé ! Réponse : ${escapeHTML(activeFlashQ.opts[activeFlashQ.ans])}</span>`;
        document.querySelectorAll('.flash-opt-btn').forEach(b => b.disabled = true);
        activeFlashQ = null;
      }
    }
  }, 1000);
}
