// 6. MOTEUR C# ÉDUCATIF v2 (SOUS-ENSEMBLE SIMULÉ — ISOLÉ EN WEB WORKER)
//    Note transparente : ce moteur est un simulateur pédagogique autonome
//    hors-ligne (et non le compilateur Roslyn/.NET complet).
// ============================================================================
let activeWorker = null;
let activeWorkerTimer = null;
let activeWorkerCancelCb = null;

function maskLiteralsAndComments(code) {
  const strings = [];
  let out = '';
  let i = 0;
  while (i < code.length) {
    if (code[i] === '/' && code[i + 1] === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (code[i] === '/' && code[i + 1] === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) {
        if (code[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
      continue;
    }
    if (code[i] === '$' && code[i + 1] === '"') {
      let s = '$"'; i += 2;
      while (i < code.length) {
        if (code[i] === '\\') { s += code[i] + (code[i + 1] || ''); i += 2; continue; }
        if (code[i] === '"') { s += '"'; i++; break; }
        s += code[i++];
      }
      const idx = strings.length; strings.push(s); out += `__STR_${idx}__`; continue;
    }
    if (code[i] === '"') {
      let s = '"'; i++;
      while (i < code.length) {
        if (code[i] === '\\') { s += code[i] + (code[i + 1] || ''); i += 2; continue; }
        if (code[i] === '"') { s += '"'; i++; break; }
        s += code[i++];
      }
      const idx = strings.length; strings.push(s); out += `__STR_${idx}__`; continue;
    }
    if (code[i] === '\'') {
      let s = '\''; i++;
      while (i < code.length) {
        if (code[i] === '\\') { s += code[i] + (code[i + 1] || ''); i += 2; continue; }
        if (code[i] === '\'') { s += '\''; i++; break; }
        s += code[i++];
      }
      const idx = strings.length; strings.push(s); out += `__STR_${idx}__`; continue;
    }
    out += code[i++];
  }
  return { code: out, strings };
}

function restoreLiterals(code, strings) {
  return code.replace(/__STR_(\d+)__/g, (_, idx) => {
    const raw = strings[parseInt(idx, 10)];
    if (raw.startsWith('$"')) {
      const inner = raw.slice(2, -1).replace(/`/g, '\\`').replace(/\{([^}:]+)(?::([^}]+))?\}/g, (_, expr, fmt) => {
        return fmt ? '${__csFmtSpec(' + expr + ', ' + JSON.stringify(fmt) + ')}' : '${__csFmt(' + expr + ')}';
      });
      return '`' + inner + '`';
    }
    return raw;
  });
}

function findMatchingBrace(str, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') { depth--; if (depth === 0) return i; }
  }
  return -1;
}

function lintCSharp(rawCode, mission) {
  const { code, strings } = maskLiteralsAndComments(rawCode);
  const errors = [];
  const warnings = [];
  const lines = code.split('\n');

  // 1. Forbidden JS-isms & unsupported simulator constructs (P2-5)
  if (/\bconsole\.log\b/.test(code)) errors.push({ msg: "Erreur CS0103 : 'console.log' est du JavaScript ! Utilise 'Console.WriteLine(...)' en C#.", docId: 'imp_ns' });
  if (/\bfunction\s+[A-Za-z_]/.test(code)) errors.push({ msg: "Erreur CS1001 : Le mot-clé 'function' n'existe pas en C#. Utilise un type de retour (void, int, ...).", docId: 'imp_func' });
  if (/\blet\s+[A-Za-z_]/.test(code)) errors.push({ msg: "Erreur CS0246 : 'let' est du JavaScript ! Déclare un vrai type C# (int, double, string, bool...).", docId: 'imp_vars' });
  if (/\btry\s*\{/.test(code)) errors.push({ msg: "Simulateur : les blocs 'try / catch' ne sont pas encore pris en charge par le simulateur local.", docId: mission.docId });
  if (/@__STR_\d+__/.test(code)) errors.push({ msg: "Simulateur : les chaînes verbatim @\"...\" ne sont pas encore prises en charge. Utilise des guillemets classiques \"...\" avec \\\\.", docId: 'imp_ns' });

  // 2. Balanced braces / parens / brackets
  const stack = [];
  const pairs = { '{': '}', '(': ')', '[': ']' };
  for (let li = 0; li < lines.length; li++) {
    for (const ch of lines[li]) {
      if (pairs[ch]) stack.push({ ch, line: li + 1 });
      else if (ch === '}' || ch === ')' || ch === ']') {
        const top = stack.pop();
        if (!top || pairs[top.ch] !== ch) {
          errors.push({ msg: `Erreur CS1513 (ligne ${li + 1}) : '${ch}' inattendu ou délimiteur mal fermé.`, docId: mission.docId });
          break;
        }
      }
    }
  }
  if (stack.length > 0 && errors.length === 0) {
    errors.push({ msg: `Erreur CS1513 : '${stack[stack.length - 1].ch}' ouvert à la ligne ${stack[stack.length - 1].line} n'est jamais fermé.`, docId: mission.docId });
  }

  // 3. Strict semicolon check (R01 & Page 2 #4)
  for (let li = 0; li < lines.length; li++) {
    const trimmed = lines[li].trim();
    if (!trimmed) continue;
    // Skip lines ending with {, }, ;, :, ,, (, or opening control/type headers whose { may be on next line
    if (/[{};:,(\[]$/.test(trimmed)) continue;
    if (/^(using|namespace|class|abstract\s+class|public\s+class|struct|interface|if|else|for|foreach|while|do|switch|case|default|try|catch|finally|get|set)\b/.test(trimmed)) {
      // Check if it's a single-line statement like "using System" without ;
      if (/^using\b/.test(trimmed)) {
        errors.push({ msg: `Erreur CS1002 (ligne ${li + 1}) : ';' attendu après la directive using.`, docId: 'imp_ns' });
      }
      // If it's a declaration/control header followed by '{' on next non-empty line, allow Allman style
      const nextNonEmpty = lines.slice(li + 1).map(l => l.trim()).find(Boolean) || '';
      if (nextNonEmpty.startsWith('{') || /^(else|if|for|foreach|while)\b/.test(trimmed)) continue;
    }
    // Skip method/constructor signatures whose '{' is on the next line (Allman style)
    if (/\)\s*(?::\s*(?:base|this)\s*\([^)]*\))?$/.test(trimmed)) {
      const nextNonEmpty = lines.slice(li + 1).map(l => l.trim()).find(Boolean) || '';
      if (nextNonEmpty.startsWith('{')) continue;
    }
    // TEC-10: Allow valid multiline expressions ending with an operator or followed by an operator on next line
    const nextNonEmptyLn = lines.slice(li + 1).map(l => l.trim()).find(Boolean) || '';
    if (/[+\-*/%=&|<>?:]$/.test(trimmed) || /^[+\-*/%.?&|]/.test(nextNonEmptyLn)) continue;
    // Otherwise it's a statement missing ';'
    errors.push({ msg: `Erreur CS1002 (ligne ${li + 1}) : ';' attendu à la fin de l'instruction.`, docId: mission.docId });
    break;
  }

  // 3b. TEC-02: Reject invalid multi-character char literals ('REACTEUR ON') -> CS1012
  for (let si = 0; si < strings.length; si++) {
    const rawLit = strings[si];
    if (rawLit.startsWith("'") && rawLit.endsWith("'")) {
      const inner = rawLit.slice(1, -1);
      const isEsc = /^\\[nrt0'"\\]$/.test(inner);
      if (inner.length !== 1 && !isEsc) {
        errors.push({ msg: `Erreur CS1012 : Trop de caractères dans le littéral de caractère ${rawLit}. Utilise des guillemets doubles "..." pour une string.`, docId: 'imp_ns' });
        break;
      }
    }
  }

  // 4. Static type checks on literals & reassignments (TEC-04)
  const declaredTypes = {};
  for (let li = 0; li < lines.length; li++) {
    const ln = lines[li];
    const dm = ln.match(/\b(int|double|float|string|bool|char)\s+(\w+)\b/);
    if (dm) declaredTypes[dm[2]] = dm[1];
    const am = ln.match(/(?:^|[;{}])\s*(\w+)\s*=\s*(__STR_\d+__|-?\d+\.\d+|-?\d+)\s*;/);
    if (am && declaredTypes[am[1]]) {
      const vt = declaredTypes[am[1]], rhs = am[2];
      if ((vt === 'int' || vt === 'double' || vt === 'float') && rhs.startsWith('__STR_')) {
        const lit = strings[parseInt(rhs.replace(/\D/g, ''), 10)] || '';
        if (lit.startsWith('"') || lit.startsWith('$"')) {
          errors.push({ msg: `Erreur CS0029 (ligne ${li + 1}) : Impossible de convertir 'string' en '${vt}' pour '${am[1]}'.`, docId: 'imp_vars' });
        }
      } else if (vt === 'int' && /^-?\d+\.\d+$/.test(rhs)) {
        errors.push({ msg: `Erreur CS0266 (ligne ${li + 1}) : Impossible de convertir 'double' en 'int' pour '${am[1]}'.`, docId: 'imp_vars' });
      } else if (vt === 'string' && /^-?\d/.test(rhs)) {
        errors.push({ msg: `Erreur CS0029 (ligne ${li + 1}) : Impossible de convertir un nombre en 'string' pour '${am[1]}'.`, docId: 'imp_vars' });
      }
    }
  }

  // 4b. TEC-03 (P0-2 & P0-4): Check external access to private fields (CS0122) & private set properties (CS0272)
  const privateMembersByClass = {};
  const pcRe = /\bclass\s+(\w+)[^{]*\{/g;
  let pcm;
  while ((pcm = pcRe.exec(code)) !== null) {
    const cn = pcm[1], op = pcm.index + pcm[0].length - 1, cl = findMatchingBrace(code, op);
    if (cl === -1) break;
    const body = code.slice(op + 1, cl);
    const privs = [];
    const privSetProps = [];
    body.replace(/\bprivate\s+(?:readonly\s+)?[\w<>\[\],]+\s+(\w+)\s*[=;]/g, (_, fn) => { privs.push(fn); return ''; });
    body.replace(/\b(?:public|protected)\s+(?:virtual\s+|override\s+)?(?:List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*\{\s*get\s*;\s*private\s+set\s*;\s*\}/g, (_, pn) => { privSetProps.push(pn); return ''; });
    if (privs.length || privSetProps.length) privateMembersByClass[cn] = { privs, privSetProps, start: op, end: cl };
  }
  for (const [cn, info] of Object.entries(privateMembersByClass)) {
    const outside = code.slice(0, info.start) + ' '.repeat(info.end - info.start) + code.slice(info.end);
    for (const pf of info.privs) {
      if (new RegExp(`\\.\\s*${pf}\\b`).test(outside)) {
        errors.push({ msg: `Erreur CS0122 : '${cn}.${pf}' est inaccessible en raison de son niveau de protection (private).`, docId: 'poo_prop' });
      }
    }
    for (const pp of (info.privSetProps || [])) {
      if (new RegExp(`\\.\\s*${pp}\\s*=(?!=)`).test(outside)) {
        errors.push({ msg: `Erreur CS0272 : La propriété '${cn}.${pp}' est en écriture privée (private set) et ne peut pas être modifiée de l'extérieur.`, docId: 'poo_prop' });
      }
    }
  }
  for (let li = 0; li < lines.length; li++) {
    const ln = lines[li];
    // int x = __STR_0__; -> string literal assigned to int
    const mStrToInt = ln.match(/\b(?:int|double|float)\s+(\w+)\s*=\s*__STR_(\d+)__/);
    if (mStrToInt) {
      const rawLit = strings[parseInt(mStrToInt[2], 10)] || '';
      if (rawLit.startsWith('"') || rawLit.startsWith('$"')) {
        errors.push({ msg: `Erreur CS0029 (ligne ${li + 1}) : Impossible de convertir implicitement 'string' en nombre pour '${mStrToInt[1]}'.`, docId: 'imp_vars' });
      }
    }
    // int x = 3.5; -> double literal assigned to int
    const mDblToInt = ln.match(/\bint\s+(\w+)\s*=\s*-?\d+\.\d+\s*;/);
    if (mDblToInt) {
      errors.push({ msg: `Erreur CS0266 (ligne ${li + 1}) : Impossible de convertir implicitement 'double' en 'int' pour '${mDblToInt[1]}'. Utilise double ou un cast (int).`, docId: 'imp_vars' });
    }
    // string s = 123; -> number assigned to string
    if (/\bstring\s+(\w+)\s*=\s*-?\d+(?:\.\d+)?\s*;/.test(ln)) {
      errors.push({ msg: `Erreur CS0029 (ligne ${li + 1}) : Impossible de convertir un nombre en 'string'.`, docId: 'imp_vars' });
    }
    // bool b = 123; or bool b = "true";
    if (/\bbool\s+(\w+)\s*=\s*(?:-?\d+|__STR_\d+__)\s*;/.test(ln)) {
      errors.push({ msg: `Erreur CS0029 (ligne ${li + 1}) : Une variable 'bool' attend 'true' ou 'false'.`, docId: 'imp_bool' });
    }
  }

  // 5. Unassigned local variable read check (Page 2 #8: int a; Console.WriteLine(a);)
  const uninitRe = /\b(?:int|double|float|string|bool|char)\s+(\w+)\s*;/g;
  let um;
  while ((um = uninitRe.exec(code)) !== null) {
    const vName = um[1];
    // Skip struct/class fields (preceded by public/private/protected)
    const before = code.slice(Math.max(0, um.index - 20), um.index);
    if (/\b(?:public|private|protected)\s+$/.test(before)) continue;
    const after = code.slice(um.index + um[0].length);
    const firstUse = after.match(new RegExp(`\\b(?:(out\\s+)?${vName})\\b(\\s*=[^=])?`));
    if (firstUse && !firstUse[1] && !firstUse[2]) {
      errors.push({ msg: `Erreur CS0165 : Utilisation de la variable locale non assignée '${vName}'.`, docId: 'imp_vars' });
    }
  }

  // 6. Classic C# pitfalls (A08: distinguish error vs warning properly)
  if (/if\s*\([^)]*\)\s*;/.test(code)) {
    errors.push({ msg: "Erreur CS0642 : Point-virgule ';' vide juste après 'if (...)' (instruction vide).", docId: 'imp_if' });
  }
  if (/\bif\s*\([^)]*[^=<>!\s]\s*=\s*(?![=>])(?:\d+|__STR_\d+__|true\b|false\b|[A-Za-z_]\w*)/.test(code)) {
    errors.push({ msg: "Erreur CS0029 : Tu as utilisé '=' (affectation) au lieu de '==' (comparaison) dans un 'if'.", docId: 'imp_if' });
  }

  // 7. POO Semantic checks (P7: override requires virtual/abstract in base, interface methods implemented)
  const ifaceDecls = {};
  const ifRe = /\binterface\s+(\w+)\s*\{/g;
  let im;
  while ((im = ifRe.exec(code)) !== null) {
    const op = im.index + im[0].length - 1, cl = findMatchingBrace(code, op);
    if (cl === -1) break;
    const body = code.slice(op + 1, cl);
    const methods = [];
    body.replace(/\b[\w<>\[\],]+\s+(\w+)\s*\([^)]*\)\s*;/g, (_, mn) => { methods.push(mn); return ''; });
    ifaceDecls[im[1]] = methods;
  }
  const virtualsByClass = {};
  const classBlocks = [];
  const cRe = /\b(?:public\s+|internal\s+)?(abstract\s+)?class\s+(\w+)(?:\s*:\s*([^{]+))?\s*\{/g;
  let cm;
  while ((cm = cRe.exec(code)) !== null) {
    const isAbs = !!cm[1], cName = cm[2];
    const bases = (cm[3] || '').split(',').map(b => b.trim()).filter(Boolean);
    const op = cm.index + cm[0].length - 1, cl = findMatchingBrace(code, op);
    if (cl === -1) break;
    const body = code.slice(op + 1, cl);
    const vSet = new Set(['ToString']);
    body.replace(/\b(?:virtual|abstract|override)\s+[\w<>\[\],]+\s+(\w+)\s*\(/g, (_, mn) => { vSet.add(mn); return ''; });
    virtualsByClass[cName] = vSet;
    classBlocks.push({ cName, isAbs, bases, body });
  }
  for (const cb of classBlocks) {
    // Check interface contract
    for (const b of cb.bases) {
      if (ifaceDecls[b]) {
        for (const reqM of ifaceDecls[b]) {
          if (!new RegExp(`\\bpublic\\s+[\\w<>\\[\\],]+\\s+${reqM}\\s*\\(`).test(cb.body)) {
            errors.push({ msg: `Erreur CS0535 : '${cb.cName}' n'implémente pas le membre d'interface '${b}.${reqM}(...)'.`, docId: 'poo_poly' });
          }
        }
      } else if (virtualsByClass[b]) {
        // Check override has matching virtual/abstract in parent
        const ovRe = /\boverride\s+[\w<>\[\],]+\s+(\w+)\s*\(/g;
        let om;
        while ((om = ovRe.exec(cb.body)) !== null) {
          const mn = om[1];
          if (!virtualsByClass[b].has(mn)) {
            errors.push({ msg: `Erreur CS0506 : '${cb.cName}.${mn}()' ne peut pas utiliser 'override' car '${b}.${mn}()' n'est ni virtual ni abstract.`, docId: 'poo_poly' });
          }
        }
      }
    }
  }

  // 8. Mission-specific checks ALWAYS run on comment/string-stripped code (R02 & A09)!
  if (mission.mustHave) {
    for (const req of mission.mustHave) {
      if (!req.re.test(code)) {
        errors.push({ msg: req.msg, docId: req.docId || mission.docId });
      }
    }
  }
  if (mission.shinyCheck) {
    for (const sc of mission.shinyCheck) {
      if (!sc.re.test(code)) {
        warnings.push({ msg: sc.msg, docId: sc.docId || mission.docId });
      }
    }
  }
  return { errors, warnings };
}

function splitTopLevelParams(str) {
  const res = [];
  let cur = '', sq = 0, ang = 0, par = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '[') sq++; else if (ch === ']') sq = Math.max(0, sq - 1);
    else if (ch === '<') ang++; else if (ch === '>') ang = Math.max(0, ang - 1);
    else if (ch === '(') par++; else if (ch === ')') par = Math.max(0, par - 1);
    if (ch === ',' && sq === 0 && ang === 0 && par === 0) {
      if (cur.trim()) res.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) res.push(cur.trim());
  return res;
}

function transformClassBody(className, parentName, isAbstract, body, knownMembersByClass, strings) {
  const members = new Set(knownMembersByClass[parentName] || []);
  const readOnlyAutoProps = new Set();
  const ctors = [];
  let out = body;

  // 1. Collect field names (with or without explicit access modifier — P2-5)
  out.replace(/(?:^|[\n;{}])\s*(?:(?:public|private|protected)\s+)?(?:readonly\s+)?(?:List<[^>]+>|int|double|float|string|bool|char|[A-Z]\w*(?:\[\])?)\s+(\w+)\s*(?:=[^;]+)?;/g, (_, name) => {
    members.add(name); return _;
  });

  // 2. Read-only or private-set auto-properties (P0-4)
  out = out.replace(/\b(?:public|protected)\s+(?:virtual\s+|override\s+)?(?:List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*\{\s*get\s*;\s*(private\s+set\s*;)?\s*\}(?:\s*=\s*([^;]+);)?/g, (_, propName, hasPrivSet, initVal) => {
    members.add(propName);
    const init = initVal ? initVal.trim() : 'undefined';
    if (hasPrivSet) {
      return `__p_${propName} = ${init};\nget ${propName}() { return this.__p_${propName}; }\nset ${propName}(v) { this.__p_${propName} = v; }`;
    }
    readOnlyAutoProps.add(propName);
    return `__p_${propName} = ${init};\nget ${propName}() { return this.__p_${propName}; }`;
  });

  // 3. Full read/write auto-properties: public Type Prop { get; set; }
  out = out.replace(/\b(?:public|protected|private)\s+(?:virtual\s+|override\s+)?(?:List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*\{\s*get\s*;\s*set\s*;\s*\}(?:\s*=\s*([^;]+);)?/g, (_, propName, initVal) => {
    members.add(propName);
    const init = initVal ? initVal.trim() : 'undefined';
    return `${propName} = ${init};`;
  });

  // 4. Expression-bodied METHODS: public Type Foo(params) => expr; (P0-3 splitTopLevelParams)
  out = out.replace(/\b(?:public|protected|private)\s+(?:(?:static|virtual|override|new)\s+)*(?:List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*\(([^)]*)\)\s*=>\s*([^;]+);/g, (full, mName, rawParams, expr) => {
    members.add(mName);
    const isStatic = /\bstatic\b/.test(full) ? 'static ' : '';
    const pNames = rawParams.trim() ? splitTopLevelParams(rawParams).map(p => p.trim().split(/\s+/).pop()).join(', ') : '';
    return `${isStatic}${mName}(${pNames}) { return ${expr.trim()}; }`;
  });

  // 5. Expression-bodied PROPERTIES: public Type Prop => expr;
  out = out.replace(/\b(?:public|protected|private)\s+(?:virtual\s+|override\s+)?(?:List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*=>\s*([^;]+);/g, (_, propName, expr) => {
    members.add(propName);
    return `get ${propName}() { return ${expr.trim()}; }`;
  });

  // 6. Full properties: public Type Prop { get { ... } set { ... } }
  const propHeaderRe = /\b(?:public|protected|private)\s+(?:virtual\s+|override\s+)?(?:List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*\{/g;
  let m, result = '', lastIdx = 0;
  while ((m = propHeaderRe.exec(out)) !== null) {
    const propName = m[1];
    const openIdx = m.index + m[0].length - 1;
    const closeIdx = findMatchingBrace(out, openIdx);
    if (closeIdx === -1) break;
    const inner = out.slice(openIdx + 1, closeIdx);
    if (/\bget\b/.test(inner) || /\bset\b/.test(inner)) {
      members.add(propName);
      result += out.slice(lastIdx, m.index);
      let getter = '', setter = '';
      const gIdx = inner.search(/\bget\s*\{/);
      if (gIdx !== -1) {
        const gOpen = inner.indexOf('{', gIdx), gClose = findMatchingBrace(inner, gOpen);
        if (gClose !== -1) getter = `get ${propName}() { ${inner.slice(gOpen + 1, gClose)} }`;
      }
      const sIdx = inner.search(/\b(?:private\s+|protected\s+)?set\s*\{/);
      if (sIdx !== -1) {
        const sOpen = inner.indexOf('{', sIdx), sClose = findMatchingBrace(inner, sOpen);
        if (sClose !== -1) setter = `set ${propName}(value) { ${inner.slice(sOpen + 1, sClose)} }`;
      }
      result += getter + '\n' + setter;
      lastIdx = closeIdx + 1;
      propHeaderRe.lastIndex = lastIdx;
    }
  }
  out = result + out.slice(lastIdx);

  // 7. Constructors
  const ctorRe = new RegExp(`\\b(?:public|protected|private)\\s+${className}\\s*\\(([^)]*)\\)\\s*(?::\\s*(base|this)\\s*\\(([^)]*)\\))?\\s*\\{`, 'g');
  result = ''; lastIdx = 0;
  while ((m = ctorRe.exec(out)) !== null) {
    const openIdx = m.index + m[0].length - 1, closeIdx = findMatchingBrace(out, openIdx);
    if (closeIdx === -1) break;
    const rawParams = m[1].trim(), chainKind = m[2] || null, chainArgs = m[3] || '';
    let cBody = out.slice(openIdx + 1, closeIdx);
    for (const rop of readOnlyAutoProps) {
      cBody = cBody.replace(new RegExp(`(?:this\\.)?\\b${rop}\\s*=(?!=)`, 'g'), `this.__p_${rop} =`);
    }
    const parsedParams = rawParams ? splitTopLevelParams(rawParams).map(p => {
      const parts = p.trim().split(/\s+/);
      const pName = parts.pop();
      const pType = parts.filter(x => x !== 'ref' && x !== 'out' && x !== 'params').join(' ') || 'object';
      return { name: pName, type: pType };
    }) : [];
    const paramNames = parsedParams.map(p => p.name);
    const paramTypes = parsedParams.map(p => p.type);
    ctors.push({ paramNames, paramTypes, chainKind, chainArgs, body: cBody });
    result += out.slice(lastIdx, m.index);
    lastIdx = closeIdx + 1;
    ctorRe.lastIndex = lastIdx;
  }
  out = result + out.slice(lastIdx);

  // 8. Strip abstract method declarations
  out = out.replace(/\b(?:public|protected)\s+abstract\s+[^;]+;/g, '');

  // 9. Convert method signatures PRESERVING static (P0-3 splitTopLevelParams)
  out = out.replace(/\b(?:public|protected|private)\s+((?:(?:static|virtual|override|new)\s+)*)(?:List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*\(([^)]*)\)\s*\{/g, (_, mods, mName, rawParams) => {
    members.add(mName);
    const isStatic = /\bstatic\b/.test(mods) ? 'static ' : '';
    const pNames = rawParams.trim() ? splitTopLevelParams(rawParams).map(p => p.trim().split(/\s+/).pop()).join(', ') : '';
    return `${isStatic}${mName}(${pNames}) {`;
  });

  // 10. Remaining field declarations (with or without explicit modifier — P2-5)
  out = out.replace(/\b(?:public|private|protected)\s+(?:readonly\s+)?(List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*(?:=\s*([^;]+))?;/g, (_, fType, fName, initVal) => {
    members.add(fName);
    const defVal = initVal ? initVal.trim() : (fType === 'string' ? 'null' : (fType === 'bool' ? 'false' : (/^(int|double|float)$/.test(fType) ? '0' : 'null')));
    return `${fName} = ${defVal};`;
  });
  out = out.replace(/(^|\n)([ \t]*)(?:readonly\s+)?(List<[^>]+>|int|double|float|string|bool|char)\s+(\w+)\s*(?:=\s*([^;]+))?;/g, (full, pre, ind, fType, fName, initVal) => {
    members.add(fName);
    const defVal = initVal ? initVal.trim() : (fType === 'string' ? 'null' : (fType === 'bool' ? 'false' : (/^(int|double|float)$/.test(fType) ? '0' : 'null')));
    return `${pre}${ind}${fName} = ${defVal};`;
  });

  // 11. Build unified JS constructor(s) + abstract guard (P7!)
  const absGuard = isAbstract ? `if (new.target === ${className}) throw new Error("CS0144: Impossible d'instancier la classe abstraite '${className}'.");\n` : '';
  let ctorJS = '';
  if (ctors.length === 0 && isAbstract) {
    ctorJS = `constructor(...__args) {\n${parentName ? 'super(...__args);\n' : ''}${absGuard}}\n`;
  } else if (ctors.length === 1) {
    const c = ctors[0];
    const superCall = c.chainKind === 'base' ? `super(${c.chainArgs});\n` : (parentName ? 'super();\n' : '');
    ctorJS = `constructor(${c.paramNames.join(', ')}) {\n${superCall}${absGuard}${c.body}\n}\n`;
  } else if (ctors.length > 1) {
    const helpers = ctors.map((c, ci) => {
      const chainCall = c.chainKind === 'this' ? `this.__dispatchCtor(${c.chainArgs});\n` : '';
      return `__ctor_${ci}(${c.paramNames.join(', ')}) {\n${chainCall}${c.body}\n}`;
    }).join('\n');
    const strictDispatch = ctors.map((c, ci) => `if (__csMatchArgs(__args, ${JSON.stringify(c.paramTypes)}, true)) return this.__ctor_${ci}(...__args);`).join('\n');
    const looseDispatch = ctors.map((c, ci) => `if (__csMatchArgs(__args, ${JSON.stringify(c.paramTypes)}, false)) return this.__ctor_${ci}(...__args);`).join('\n');
    const fallbackDispatch = ctors.map((c, ci) => `if (__args.length === ${c.paramNames.length}) return this.__ctor_${ci}(...__args);`).join('\n');
    const superCall = parentName ? 'super(...__args);\n' : '';
    ctorJS = `constructor(...__args) {\n${superCall}${absGuard}this.__dispatchCtor(...__args);\n}\n__dispatchCtor(...__args) {\n${strictDispatch}\n${looseDispatch}\n${fallbackDispatch}\n}\n${helpers}\n`;
  }

  knownMembersByClass[className] = Array.from(members);

  // 12. Auto-prefix bare member accesses with this. ONLY inside NON-STATIC methods/accessors/constructors (P4!)
  let combined = ctorJS + '\n' + out;
  const memberList = Array.from(members).filter(n => n.length > 0 && n !== className && n !== 'ToString');
  if (memberList.length > 0) {
    const memberSet = new Set(memberList);
    const blockRe = /(static\s+)?((?:get\s+|set\s+)?\w+)\s*\(([^)]*)\)\s*\{/g;
    let res2 = '', l2 = 0, bm;
    while ((bm = blockRe.exec(combined)) !== null) {
      const isStat = !!bm[1];
      const fnName = bm[2].trim();
      if (['if', 'for', 'while', 'switch', 'catch'].includes(fnName)) continue;
      const openIdx = bm.index + bm[0].length - 1;
      const closeIdx = findMatchingBrace(combined, openIdx);
      if (closeIdx === -1) break;
      if (isStat) {
        res2 += combined.slice(l2, closeIdx + 1);
        l2 = closeIdx + 1;
        blockRe.lastIndex = l2;
        continue;
      }
      const params = new Set(splitTopLevelParams(bm[3]).map(p => p.trim().replace(/^\.\.\./, '')).filter(Boolean));
      let mBody = combined.slice(openIdx + 1, closeIdx);
      mBody.replace(/\b(?:int|double|float|string|bool|char|var|let|List<[^>]+>|[\w]+\[\]?)\s+(\w+)/g, (_, v) => { params.add(v); return _; });
      const prefixMembers = (text) => text.replace(/(?<!\.)\b([A-Za-z_]\w*)\b/g, (match, id, offset, full) => {
        if (!memberSet.has(id) || params.has(id)) return match;
        const prev = full.slice(Math.max(0, offset - 12), offset);
        if (/\bnew\s+$/.test(prev) || /\.\s*$/.test(prev)) return match;
        const after = full.slice(offset + match.length);
        if (/^\s*:(?!:)/.test(after)) {
          if (/\bcase\s+$/.test(prev)) return match;
          if (!/\?[^?:]*$/.test(full.slice(0, offset)) && /[({,]\s*$/.test(prev)) return match;
        }
        return 'this.' + id;
      });
      mBody = prefixMembers(mBody);
      if (strings) {
        mBody = mBody.replace(/__STR_(\d+)__/g, (tok, idxStr) => {
          const idx = parseInt(idxStr, 10);
          const raw = strings[idx];
          if (!raw || !raw.startsWith('$"')) return tok;
          const updated = raw.replace(/\{([^}:]+)(:[^}]+)?\}/g, (_, expr, fmt) => '{' + prefixMembers(expr) + (fmt || '') + '}');
          if (updated === raw) return tok;
          const newIdx = strings.length;
          strings.push(updated);
          return `__STR_${newIdx}__`;
        });
      }
      res2 += combined.slice(l2, openIdx + 1) + mBody + '}';
      l2 = closeIdx + 1;
      blockRe.lastIndex = l2;
    }
    combined = res2 + combined.slice(l2);
  }
  // P2-5: Bridge JS string concatenation ("x" + obj) to C# ToString()
  if (/\bToString\s*\(\s*\)\s*\{/.test(combined) && !/\btoString\s*\(\s*\)\s*\{/.test(combined)) {
    combined += '\ntoString() { return this.ToString(); }\n';
  }
  return combined;
}

function transpileCSharpToJS(rawCode) {
  const { code: masked, strings } = maskLiteralsAndComments(rawCode);
  let js = masked;

  // Track integer & char variable names (P2-5: supports multiple declarations like int a = 7, b = 2;)
  const intVars = new Set();
  const charVars = new Set();
  js.replace(/\b(?:const\s+)?int\s+([^;()]+);/g, (_, declList) => {
    declList.split(',').forEach(part => {
      const m = part.trim().match(/^(\w+)/);
      if (m) intVars.add(m[1]);
    });
    return _;
  });
  js.replace(/\bint\s+(\w+)\b/g, (_, v) => { intVars.add(v); return _; });
  js.replace(/\bchar\s+([^;()]+);/g, (_, declList) => {
    declList.split(',').forEach(part => {
      const m = part.trim().match(/^(\w+)/);
      if (m) charVars.add(m[1]);
    });
    return _;
  });
  // P2-5: const primitive declarations -> strip const keyword before C# type so normal variable rule turns it into let
  js = js.replace(/\bconst\s+(?=(?:int|double|float|string|bool|char)\b)/g, '');

  // 1. Remove using statements
  js = js.replace(/\busing\s+[\w.]+\s*;/g, '');

  // 2. Truly unwrap namespace X { ... } (remove opening & matching closing brace for "use strict" scope!)
  let nsMatch;
  const nsRe = /\bnamespace\s+[\w.]+\s*\{/;
  while ((nsMatch = nsRe.exec(js)) !== null) {
    const openIdx = nsMatch.index + nsMatch[0].length - 1;
    const closeIdx = findMatchingBrace(js, openIdx);
    if (closeIdx === -1) break;
    js = js.slice(0, nsMatch.index) + js.slice(openIdx + 1, closeIdx) + js.slice(closeIdx + 1);
  }

  // 3. Collect & strip interfaces strictly from declarations (P6: no name heuristic!)
  const ifaceNames = new Set();
  const ifaceRe = /\b(?:public\s+)?interface\s+(\w+)\s*\{/g;
  let im, resI = '', lastI = 0;
  while ((im = ifaceRe.exec(js)) !== null) {
    ifaceNames.add(im[1]);
    const openIdx = im.index + im[0].length - 1, closeIdx = findMatchingBrace(js, openIdx);
    if (closeIdx === -1) break;
    resI += js.slice(lastI, im.index);
    lastI = closeIdx + 1;
    ifaceRe.lastIndex = lastI;
  }
  js = resI + js.slice(lastI);

  // 4. Convert structs -> JS classes with value-copy helper __isStruct (I8!)
  const structNames = new Set();
  const structRe = /\b(?:public\s+)?struct\s+(\w+)\s*\{/g;
  let sm, resS = '', lastS = 0;
  while ((sm = structRe.exec(js)) !== null) {
    const sName = sm[1];
    structNames.add(sName);
    const openIdx = sm.index + sm[0].length - 1, closeIdx = findMatchingBrace(js, openIdx);
    if (closeIdx === -1) break;
    const sBody = js.slice(openIdx + 1, closeIdx);
    const fields = [];
    sBody.replace(/\b(?:public|private)?\s*(int|double|float|string|bool|char)\s+(\w+)\s*;/g, (_, t, fn) => {
      const def = (t === 'string') ? '""' : (t === 'bool' ? 'false' : (t === 'char' ? "''" : '0'));
      fields.push({ fn, def });
      return '';
    });
    const ctorArgs = fields.map(f => `${f.fn} = ${f.def}`).join(', ');
    const ctorAssign = fields.map(f => `this.${f.fn} = ${f.fn};`).join(' ');
    resS += js.slice(lastS, sm.index) + `class ${sName} { constructor(${ctorArgs}) { ${ctorAssign} } __clone() { return Object.assign(new ${sName}(), this); } }`;
    lastS = closeIdx + 1;
    structRe.lastIndex = lastS;
  }
  js = resS + js.slice(lastS);

  // 5. Transform classes
  const knownMembersByClass = {};
  const classNames = new Set();
  const classRe = /\b(?:public\s+|internal\s+)?(abstract\s+|sealed\s+)?class\s+(\w+)(?:\s*:\s*([^{]+))?\s*\{/g;
  let cm, resC = '', lastC = 0;
  while ((cm = classRe.exec(js)) !== null) {
    const isAbs = (cm[1] || '').trim() === 'abstract';
    const cName = cm[2];
    const bases = (cm[3] || '').split(',').map(b => b.trim()).filter(Boolean);
    const realParent = bases.find(b => !ifaceNames.has(b)) || null;
    const openIdx = cm.index + cm[0].length - 1, closeIdx = findMatchingBrace(js, openIdx);
    if (closeIdx === -1) break;
    const cBody = js.slice(openIdx + 1, closeIdx);
    if (cName === 'Program') {
      resC += js.slice(lastC, cm.index) + '\n' + cBody + '\n';
    } else {
      classNames.add(cName);
      const tBody = transformClassBody(cName, realParent, isAbs, cBody, knownMembersByClass, strings);
      const ext = realParent ? ` extends ${realParent}` : '';
      resC += js.slice(lastC, cm.index) + `class ${cName}${ext} {\n${tBody}\n}`;
    }
    lastC = closeIdx + 1;
    classRe.lastIndex = lastC;
  }
  js = resC + js.slice(lastC);

  // 6. Static methods (including ref, out & arity overloading!)
  const staticRe = /\b(?:public\s+|private\s+)?static\s+(?:List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s*\(([^)]*)\)\s*\{/g;
  const staticDecls = [];
  const staticCounts = {};
  let fm, resF = '', lastF = 0;
  while ((fm = staticRe.exec(js)) !== null) {
    const fnName = fm[1], rawParams = fm[2].trim();
    const openIdx = fm.index + fm[0].length - 1, closeIdx = findMatchingBrace(js, openIdx);
    if (closeIdx === -1) break;
    let fBody = js.slice(openIdx + 1, closeIdx);
    const refParams = [];
    const paramTypes = [];
    const jsParams = rawParams ? splitTopLevelParams(rawParams).map(p => {
      const parts = p.trim().split(/\s+/);
      const isRefOut = parts[0] === 'ref' || parts[0] === 'out';
      const pName = parts[parts.length - 1];
      const pType = parts.slice(isRefOut ? 1 : 0, -1).join(' ') || 'object';
      if (isRefOut) refParams.push(pName);
      paramTypes.push(pType);
      return pName;
    }) : [];
    for (const rp of refParams) {
      fBody = fBody.replace(new RegExp(`(?<!\\.)\\b${rp}\\b`, 'g'), `${rp}.v`);
    }
    staticCounts[fnName] = (staticCounts[fnName] || 0) + 1;
    staticDecls.push({ fnName, jsParams, paramTypes, fBody, start: fm.index, end: closeIdx + 1 });
    staticRe.lastIndex = closeIdx + 1;
  }
  const overloadedDispatch = {};
  let ovCounter = 0;
  for (const d of staticDecls) {
    resF += js.slice(lastF, d.start);
    if (staticCounts[d.fnName] > 1) {
      const alias = `__ov_${d.fnName}_${ovCounter++}`;
      if (!overloadedDispatch[d.fnName]) overloadedDispatch[d.fnName] = [];
      overloadedDispatch[d.fnName].push({ arity: d.jsParams.length, paramTypes: d.paramTypes, alias });
      resF += `function ${alias}(${d.jsParams.join(', ')}) {${d.fBody}}`;
    } else {
      resF += `function ${d.fnName}(${d.jsParams.join(', ')}) {${d.fBody}}`;
    }
    lastF = d.end;
  }
  js = resF + js.slice(lastF);
  for (const [fnName, variants] of Object.entries(overloadedDispatch)) {
    const strictCases = variants.map(v => `if (__csMatchArgs(__args, ${JSON.stringify(v.paramTypes)}, true)) return ${v.alias}(...__args);`).join(' ');
    const looseCases = variants.map(v => `if (__csMatchArgs(__args, ${JSON.stringify(v.paramTypes)}, false)) return ${v.alias}(...__args);`).join(' ');
    const fallbackCases = variants.map(v => `if (__args.length === ${v.arity}) return ${v.alias}(...__args);`).join(' ');
    js += `\nfunction ${fnName}(...__args) { ${strictCases} ${looseCases} ${fallbackCases} throw new Error("Aucune surcharge de ${fnName} avec " + __args.length + " argument(s)."); }\n`;
  }

  // 7. Call-site ref / out argument boxing
  js = js.replace(/\b(?:ref|out)\s+([A-Za-z_]\w*(?:\[[^\]]+\]|\.[A-Za-z_]\w*)*)/g, (_, expr) => {
    return `{ get v() { return ${expr}; }, set v(__val) { ${expr} = __val; } }`;
  });

  // 8. foreach (Type x in coll) -> for (let x of coll)
  js = js.replace(/\bforeach\s*\(\s*(?:var|List<[^>]+>|[\w<>\[\],]+)\s+(\w+)\s+in\s+([^)]+)\)/g, 'for (let $1 of $2)');

  // 9. Bounds-checked 2D & 1D arrays (Page 2 #7, I6, I7!)
  js = js.replace(/\bnew\s+(?:int|double|float)\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]/g, '__make2D($1, $2, 0)');
  js = js.replace(/\bnew\s+string\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]/g, '__make2D($1, $2, "")');
  js = js.replace(/\bnew\s+bool\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]/g, '__make2D($1, $2, false)');
  js = js.replace(/\bnew\s+(?:int|double|float)\s*\[\s*([^\]]+)\s*\]/g, '__csArr(new Array($1).fill(0))');
  js = js.replace(/\bnew\s+string\s*\[\s*([^\]]+)\s*\]/g, '__csArr(new Array($1).fill(null))');
  js = js.replace(/\bnew\s+bool\s*\[\s*([^\]]+)\s*\]/g, '__csArr(new Array($1).fill(false))');
  js = js.replace(/\bnew\s+([A-Z]\w*)\s*\[\s*([^\]]+)\s*\]/g, '__csArr(new Array($2).fill(null))');
  js = js.replace(/\bnew\s+List\s*<[^>]+>\s*(?:\(\s*\))?\s*\{([^}]*)\}/g, '[$1]');
  js = js.replace(/\bnew\s+List\s*<[^>]+>\s*\(\s*\)/g, '[]');
  js = js.replace(/\bnew\s+(?:int|double|string|bool|char)\s*\[\s*\]\s*\{([^}]+)\}/g, '__csArr([$1])');
  js = js.replace(/\b(?:int|double|string|bool)\s*\[\s*,\s*\]\s+(\w+)\s*=\s*\{(\s*\{[\s\S]*?\}\s*)\}\s*;/g, (_, name, inner) => {
    const arr = '[' + inner.replace(/\{/g, '[').replace(/\}/g, ']') + ']';
    return `let ${name} = __wrap2D(${arr});`;
  });
  js = js.replace(/\b(?:int|double|float|string|bool|char)\s*\[\s*\]\s+(\w+)\s*=\s*\{([^}]+)\}\s*;/g, 'let $1 = __csArr([$2]);');
  // 2D indexing with bounds check + ++ / -- / += / -= (TEC-08)
  js = js.replace(/(\w+)\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]\s*\+\+/g, '__set2D($1, $2, $3, __get2D($1, $2, $3) + 1)');
  js = js.replace(/(\w+)\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]\s*--/g, '__set2D($1, $2, $3, __get2D($1, $2, $3) - 1)');
  js = js.replace(/(\w+)\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]\s*([+\-*/])=\s*([^;]+);/g, '__set2D($1, $2, $3, __get2D($1, $2, $3) $4 ($5));');
  js = js.replace(/(\w+)\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]\s*=\s*([^;]+);/g, '__set2D($1, $2, $3, $4);');
  js = js.replace(/(\w+)\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]/g, '__get2D($1, $2, $3)');

  // 10. Struct declaration without new: StructName s; -> let s = new StructName();
  for (const sName of structNames) {
    js = js.replace(new RegExp(`\\b${sName}\\s+(\\w+)\\s*;`, 'g'), `let $1 = new ${sName}();`);
    // Struct copy on assignment: StructName b = a; -> let b = __cloneStruct(a);
    js = js.replace(new RegExp(`\\b${sName}\\s+(\\w+)\\s*=\\s*(\\w+)\\s*;`, 'g'), `let $1 = __cloneStruct($2);`);
  }

  // 11. Variable declarations (incl. long, decimal) & numeric suffixes (3.5f, 2.5m, 100L)
  js = js.replace(/\b(?:List<[^>]+>|(?:int|long|double|float|decimal|string|bool|char)\s*\[(?:,)?\]|int|long|double|float|decimal|string|bool|char|var)\s+(\w+)/g, 'let $1');
  js = js.replace(/\b(\d+(?:\.\d+)?)[fFmMdDlL]\b/g, '$1');
  for (const cName of [...classNames, ...structNames, ...ifaceNames]) {
    js = js.replace(new RegExp(`\\b${cName}(?:\\[\\])?\\s+(\\w+)(?=\\s*[=;])`, 'g'), 'let $1');
  }

  // 12. Fixed C# Casts (Page 2 #9 & Mission 2.3!): (int)3.5 -> Math.trunc(3.5), (double)(a+b) -> Number((a+b))
  js = js.replace(/\(\s*double\s*\)\s*(\([^)]*\)|[\w.]+)/g, 'Number($1)');
  js = js.replace(/\(\s*int\s*\)\s*(\([^)]*\)|-?\d+(?:\.\d+)?|[\w.]+)/g, 'Math.trunc($1)');

  // 13. C# Integer Division (TEC-05: handles chained integer division like 10 / 3 / 2 => 1)
  const isIntToken = (e) => {
    const t = e.trim();
    if (/^-?\d+$/.test(t)) return true;
    if (intVars.has(t)) return true;
    if (t.startsWith('__idiv(')) return true;
    if (t.startsWith('(') && t.endsWith(')') && !/Number\(|\d+\.\d+/.test(t)) {
      const ids = t.match(/\b[A-Za-z_]\w*\b/g) || [];
      return ids.length > 0 && ids.every(id => intVars.has(id));
    }
    return false;
  };
  let prevDivJs;
  do {
    prevDivJs = js;
    js = js.replace(/(__idiv\([^()]+\)|\(\s*[^()]+\s*\)|(?<!\.)\b\d+\b(?![.\d])|\b[A-Za-z_]\w*\b)\s*\/\s*(\(\s*[^()]+\s*\)|(?<!\.)\b\d+\b(?![.\d])|\b[A-Za-z_]\w*\b)/, (full, lhs, rhs) => {
      if (isIntToken(lhs) && isIntToken(rhs)) return `__idiv(${lhs}, ${rhs})`;
      return full;
    });
  } while (js !== prevDivJs);
  // TEC-11 (P0-1 FIXED): 32-bit signed int wrap-around on ++ / -- for int variables
  for (const iv of intVars) {
    js = js.replace(new RegExp(`(?<!\\.)\\b${iv}\\s*\\+\\+`, 'g'), `(${iv} = (${iv} + 1) | 0)`);
    js = js.replace(new RegExp(`(?<!\\.)\\b${iv}\\s*--`, 'g'), `(${iv} = (${iv} - 1) | 0)`);
  }
  // P2-5: char++ / char-- and char literal arithmetic ('A' + 1 => 66)
  for (const cv of charVars) {
    js = js.replace(new RegExp(`(?<!\\.)\\b${cv}\\s*\\+\\+`, 'g'), `(${cv} = String.fromCharCode(${cv}.charCodeAt(0) + 1))`);
    js = js.replace(new RegExp(`(?<!\\.)\\b${cv}\\s*--`, 'g'), `(${cv} = String.fromCharCode(${cv}.charCodeAt(0) - 1))`);
  }
  js = js.replace(/__STR_(\d+)__\s*([+-])\s*(\d+|\w+)/g, (full, idxStr, op, rhs) => {
    const raw = strings[parseInt(idxStr, 10)] || '';
    if (raw.startsWith("'") && raw.endsWith("'") && raw.length === 3) {
      return `(${raw.charCodeAt(1)} ${op} ${rhs})`;
    }
    return full;
  });
  // P2-5: 'x is Type' operator
  js = js.replace(/\b([A-Za-z_]\w*)\s+is\s+([A-Z]\w*)\b/g, '($1 instanceof $2)');

  // 14. Built-ins (NO Object.prototype mutation! A06 fixed!)
  js = js.replace(/\bint\.MaxValue\b/g, '2147483647');
  js = js.replace(/\bint\.MinValue\b/g, '-2147483648');
  js = js.replace(/\bConsole\.WriteLine\s*\(/g, '__println(');
  js = js.replace(/\bConsole\.Write\s*\(/g, '__print(');
  js = js.replace(/\bint\.Parse\s*\(/g, '__csParseInt(');
  js = js.replace(/\bConvert\.ToInt32\s*\(/g, '__csParseInt(');
  js = js.replace(/\bstring\.Join\s*\(/g, '__csJoin(');
  js = js.replace(/\bstring\.Format\s*\(/g, '__csStringFormat(');
  js = js.replace(/\bArray\.Sort\s*\(/g, '__csSort(');
  js = js.replace(/\bdouble\.Parse\s*\(/g, '__csParseDouble(');
  js = js.replace(/\bMath\.Round\s*\(/g, '__csRound(');
  js = js.replace(/\bMath\.Sqrt\b/g, 'Math.sqrt');
  js = js.replace(/\bMath\.Abs\b/g, 'Math.abs');
  js = js.replace(/\bMath\.Max\b/g, 'Math.max');
  js = js.replace(/\bMath\.Min\b/g, 'Math.min');
  js = js.replace(/\bMath\.Pow\b/g, 'Math.pow');
  js = js.replace(/\.Length\b/g, '.length');
  js = js.replace(/\.Count\b/g, '.length');
  js = js.replace(/\.Add\s*\(/g, '.push(');
  js = js.replace(/\.ToUpper\s*\(\s*\)/g, '.toUpperCase()');
  js = js.replace(/\.ToLower\s*\(\s*\)/g, '.toLowerCase()');
  js = js.replace(/\.Contains\s*\(/g, '.includes(');
  js = js.replace(/\bbase\./g, 'super.');

  // 15. Loop guard (even for braced loops; Worker timeout kills brace-less loops & recursion too!)
  js = js.replace(/\b(for\s*\([^)]*\)|while\s*\([^)]*\)|do)\s*\{/g, '$1 { __tick(); ');

  // 16. Restore literals
  js = restoreLiterals(js, strings);
  return js;
}

function buildIsolatedWorkerSource() {
  return `
    // Neutralize network & external loading inside the isolated Worker (A03)
    try { self.fetch = undefined; } catch(e){}
    try { self.XMLHttpRequest = undefined; } catch(e){}
    try { self.WebSocket = undefined; } catch(e){}
    try { self.EventSource = undefined; } catch(e){}
    try { self.importScripts = undefined; } catch(e){}

    self.onmessage = function(ev) {
      const { jsCode, tests } = ev.data;
      const testResults = [];
      let allPassed = true;
      let lastLogs = [];

      for (let ti = 0; ti < tests.length; ti++) {
        const t = tests[ti];
        try {
          // Strict harness encapsulation (A05): student code cannot mutate __lines, __steps or __results
          const runOne = new Function('__t', \`
            "use strict";
            let __steps = 0;
            let __buf = "";
            let __totalChars = 0;
            const __lines = [];
            function __tick() {
              if (++__steps > 60000) throw new Error("BOUCLE_INFINIE");
            }
            function __idiv(a, b) {
              if (b === 0) throw new Error("DivideByZeroException: Tentative de division par zéro.");
              return ((a / b) | 0);
            }
            const __NL = String.fromCharCode(10);
            const __CRLF = String.fromCharCode(13, 10);
            function __csParseInt(s) {
              const t = String(s).trim();
              if (!/^[+-]?[0-9]+$/.test(t)) throw new Error("FormatException: La chaîne d'entrée '" + s + "' n'est pas un entier valide.");
              const n = Number(t);
              if (n < -2147483648 || n > 2147483647) throw new Error("OverflowException: Valeur hors limites Int32.");
              return n | 0;
            }
            function __csParseDouble(s) {
              const t = String(s).trim().replace(',', '.');
              if (!/^[+-]?(?:[0-9]+[.]?[0-9]*|[.][0-9]+)(?:[eE][+-]?[0-9]+)?$/.test(t)) throw new Error("FormatException: La chaîne d'entrée '" + s + "' n'est pas un nombre valide.");
              return Number(t);
            }
            function __csFmtSpec(v, spec) {
              const m = /^F([0-9]*)$/i.exec(spec || '');
              if (m && typeof v === 'number') return v.toFixed(m[1] ? parseInt(m[1], 10) : 2);
              return __csFmt(v);
            }
            function __csFmt(v) {
              if (v === true) return "True";
              if (v === false) return "False";
              if (v === null || v === undefined) return "";
              if (typeof v === "object" && typeof v.ToString === "function") return v.ToString();
              return String(v);
            }
            function __csJoin(sep, arr) { return Array.isArray(arr) ? arr.map(__csFmt).join(sep) : ""; }
            function __csStringFormat(fmt, ...args) {
              return String(fmt).replace(/[{]([0-9]+)(?::([^}]+))?[}]/g, (_, i, spec) => {
                const v = args[Number(i)];
                return spec ? __csFmtSpec(v, spec) : __csFmt(v);
              });
            }
            function __csSort(arr) { if (Array.isArray(arr)) arr.sort((a, b) => (typeof a === "number" && typeof b === "number") ? a - b : String(a).localeCompare(String(b))); }
            if (!Number.prototype.ToString) Object.defineProperty(Number.prototype, "ToString", { value: function(spec) { return spec ? __csFmtSpec(this.valueOf(), spec) : __csFmt(this.valueOf()); }, configurable: true });
            if (!Boolean.prototype.ToString) Object.defineProperty(Boolean.prototype, "ToString", { value: function() { return __csFmt(this.valueOf()); }, configurable: true });
            if (!String.prototype.Substring) Object.defineProperty(String.prototype, "Substring", { value: function(start, len) { return len === undefined ? this.slice(start) : this.slice(start, start + len); }, configurable: true });
            if (!String.prototype.IndexOf) Object.defineProperty(String.prototype, "IndexOf", { value: function(sub) { return this.indexOf(sub); }, configurable: true });
            function __println(v = "") {
              const s = __buf + __csFmt(v);
              __buf = "";
              __totalChars += s.length;
              const parts = s.split(__CRLF).join(__NL).split(__NL);
              if (__lines.length + parts.length > 500 || __totalChars > 32768) throw new Error("SORTIE_TROP_GRANDE");
              for (const p of parts) __lines.push(p);
            }
            function __print(v = "") {
              const s = __csFmt(v).split(__CRLF).join(__NL);
              __totalChars += s.length;
              if (__totalChars > 32768) throw new Error("SORTIE_TROP_GRANDE");
              if (s.includes(__NL)) {
                const parts = (__buf + s).split(__NL);
                __buf = parts.pop();
                if (__lines.length + parts.length > 500) throw new Error("SORTIE_TROP_GRANDE");
                for (const p of parts) __lines.push(p);
              } else {
                __buf += s;
              }
            }
            function __csRound(x) {
              const r = Math.floor(x);
              const f = x - r;
              if (Math.abs(f - 0.5) < 1e-12) return (r % 2 === 0) ? r : r + 1;
              return Math.round(x);
            }
            function __cloneStruct(o) {
              return (o && typeof o.__clone === "function") ? o.__clone() : o;
            }
            function __csMatchType(val, typeName, strict) {
              const t = String(typeName || '').trim();
              if (!t || t === 'object' || t === 'var') return true;
              if (t === 'string') return typeof val === 'string';
              if (t === 'char') return typeof val === 'string' && val.length === 1;
              if (t === 'bool') return typeof val === 'boolean';
              if (t === 'int' || t === 'long') return typeof val === 'number' && Number.isInteger(val);
              if (t === 'double' || t === 'float' || t === 'decimal') {
                return typeof val === 'number' && (strict ? !Number.isInteger(val) : true);
              }
              if (t.endsWith('[]') || t.startsWith('List<')) return Array.isArray(val);
              if (t.includes('[,]')) return !!(val && val.__rows);
              return val === null || (typeof val === 'object' && val.constructor && val.constructor.name === t);
            }
            function __csMatchArgs(args, types, strict) {
              if (!Array.isArray(types) || args.length !== types.length) return false;
              for (let i = 0; i < types.length; i++) {
                if (!__csMatchType(args[i], types[i], strict)) return false;
              }
              return true;
            }
            function __csArr(arr) {
              return new Proxy(arr, {
                get(target, prop, receiver) {
                  if (typeof prop === "string" && /^-?[0-9]+$/.test(prop)) {
                    const idx = Number(prop);
                    if (idx < 0 || idx >= target.length) throw new Error("IndexOutOfRangeException: indice " + idx + " hors limites [0.." + (target.length - 1) + "]");
                  }
                  return Reflect.get(target, prop, receiver);
                },
                set(target, prop, val, receiver) {
                  if (typeof prop === "string" && /^-?[0-9]+$/.test(prop)) {
                    const idx = Number(prop);
                    if (idx < 0 || idx >= target.length) throw new Error("IndexOutOfRangeException: indice " + idx + " hors limites");
                  }
                  return Reflect.set(target, prop, val, receiver);
                }
              });
            }
            function __wrap2D(rows) {
              const rCount = rows.length, cCount = rows[0] ? rows[0].length : 0;
              return {
                __rows: rows,
                length: rCount * cCount,
                GetLength(d) {
                  if (d === 0) return rCount;
                  if (d === 1) return cCount;
                  throw new Error("IndexOutOfRangeException: dimension " + d);
                }
              };
            }
            function __make2D(r, c, def) {
              return __wrap2D(Array.from({ length: r }, () => Array.from({ length: c }, () => def)));
            }
            function __get2D(m, i, j) {
              const rows = m && m.__rows ? m.__rows : m;
              if (i < 0 || i >= rows.length || j < 0 || j >= rows[i].length) {
                throw new Error("IndexOutOfRangeException: [" + i + "," + j + "]");
              }
              return rows[i][j];
            }
            function __set2D(m, i, j, val) {
              const rows = m && m.__rows ? m.__rows : m;
              if (i < 0 || i >= rows.length || j < 0 || j >= rows[i].length) {
                throw new Error("IndexOutOfRangeException: [" + i + "," + j + "]");
              }
              rows[i][j] = val;
            }
            \${t.setup || ''}
            \${jsCode}
            if (typeof Main === "function" && \${t.callMain !== false}) { Main(); }
            if (__buf.length > 0) { __lines.push(__buf); __buf = ""; }
            const __pass = (function() { \${t.assert} })();
            return { pass: !!__pass, logs: __lines.slice() };
          \`);
          const res = runOne(t);
          lastLogs = res.logs;
          let failDetail = t.failMsg || "Résultat inattendu";
          let gotOut = null, expOut = null;
          if (!res.pass && /__lines/.test(t.assert || "")) {
            gotOut = res.logs.length ? res.logs.join(" | ") : "(aucune sortie)";
            const mExp = /===[ ]*'([^']+)'/.exec(t.assert || "");
            if (mExp && !/&&/.test(t.assert || "")) expOut = mExp[1];
            else if (t.failMsg && t.failMsg.indexOf("Attendu :") !== -1) {
              expOut = t.failMsg.split("Attendu :")[1].trim();
            }
            if (!t.failMsg) failDetail = "Résultat inattendu — Sortie obtenue : " + gotOut;
          }
          testResults.push({ label: t.label, pass: res.pass, detail: res.pass ? "OK" : failDetail, gotOut, expOut });
          if (!res.pass) allPassed = false;
        } catch (err) {
          allPassed = false;
          const m = String(err && err.message ? err.message : err);
          const isLoop = m.includes("BOUCLE_INFINIE") || m.includes("Maximum call stack");
          let detail;
          if (m.includes("BOUCLE_INFINIE")) {
            detail = "BOUCLE INFINIE DÉTECTÉE (> 60 000 itérations) ! Vérifie ta condition d'arrêt.";
          } else if (m.includes("SORTIE_TROP_GRANDE")) {
            detail = "Sortie console trop volumineuse (> 500 lignes / 32 Ko).";
          } else if (/Unexpected token|Unexpected identifier|Unexpected number|is not defined|is not a function|missing [)]/i.test(m)) {
            detail = "Erreur du simulateur (syntaxe ou méthode C# non reconnue) : " + m;
          } else {
            detail = "Erreur à l'exécution : " + m;
          }
          testResults.push({ label: t.label, pass: false, detail, infiniteLoop: isLoop });
        }
      }
      self.postMessage({ ok: allPassed, logs: lastLogs, testResults });
    };
  `;
}

function cancelRunningWorker(notifyCancel = false) {
  if (activeWorker) {
    try { activeWorker.terminate(); } catch (e) {}
    activeWorker = null;
  }
  if (activeWorkerTimer) {
    clearTimeout(activeWorkerTimer);
    activeWorkerTimer = null;
  }
  const cb = activeWorkerCancelCb;
  activeWorkerCancelCb = null;
  const btnCancel = document.getElementById('btn-cancel-run');
  const btnRun = document.getElementById('btn-run-code');
  if (btnCancel) btnCancel.classList.add('hidden');
  if (btnRun) btnRun.disabled = false;
  if (notifyCancel && cb) {
    cb({ ok: false, perfect: false, compilerError: "Exécution annulée par l'utilisateur.", logs: [], testResults: [] });
  }
}

async function executeCSharpMissionAsync(rawCode, mission, onDone) {
  if (isBackendConfigured() && fbAuth && fbAuth.currentUser) {
    try {
      const token = await fbAuth.currentUser.getIdToken();
      const resp = await fetch(getApiBaseUrl() + '/api/compile-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ missionId: mission.id || null, code: rawCode, tests: mission.tests || [] })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || ('HTTP ' + resp.status));
      onDone({
        ok: !!data.ok,
        perfect: !!data.perfect,
        official: true,
        compilerError: data.compilerError || null,
        docId: data.docId || mission.docId,
        logs: data.logs || [],
        testResults: data.testResults || []
      });
      return;
    } catch (err) {
      showPersistAlert("Backend .NET indisponible (" + err.message + "). Bascule sur le simulateur local (non certifiant).");
    }
  }
  const lint = lintCSharp(rawCode, mission);
  if (lint.errors.length > 0) {
    onDone({ ok: false, perfect: false, compilerError: lint.errors[0].msg, docId: lint.errors[0].docId, logs: [], testResults: [] });
    return;
  }
  let jsCode;
  try {
    jsCode = transpileCSharpToJS(rawCode);
  } catch (e) {
    onDone({ ok: false, perfect: false, compilerError: "Erreur de traduction C# : " + e.message, docId: mission.docId, logs: [], testResults: [] });
    return;
  }

  const shinyIssue = lint.warnings.length > 0 ? lint.warnings[0] : null;
  const serializedTests = mission.tests.map(t => ({
    label: t.label, setup: t.setup || '', callMain: t.callMain !== false, assert: t.assert, failMsg: t.failMsg || ''
  }));

  cancelRunningWorker();
  try {
    const blob = new Blob([buildIsolatedWorkerSource()], { type: 'application/javascript' });
    const wUrl = URL.createObjectURL(blob);
    const worker = new Worker(wUrl);
    activeWorker = worker;
    activeWorkerCancelCb = onDone;
    document.getElementById('btn-cancel-run').classList.remove('hidden');
    document.getElementById('btn-run-code').disabled = true;

    activeWorkerTimer = setTimeout(() => {
      cancelRunningWorker();
      URL.revokeObjectURL(wUrl);
      onDone({
        ok: false, perfect: false, shinyIssue, docId: mission.docId, logs: [],
        testResults: [{ label: "Timeout sécurité (2.5s)", pass: false, detail: "Exécution interrompue : boucle infinie, récursion ou calcul trop lourd.", infiniteLoop: true }]
      });
    }, 2500);

    worker.onmessage = (ev) => {
      cancelRunningWorker();
      URL.revokeObjectURL(wUrl);
      const d = ev.data;
      onDone({
        ok: d.ok,
        perfect: d.ok && !shinyIssue,
        shinyIssue,
        docId: shinyIssue ? shinyIssue.docId : mission.docId,
        logs: d.logs || [],
        testResults: d.testResults || []
      });
    };
    worker.onerror = (err) => {
      cancelRunningWorker();
      URL.revokeObjectURL(wUrl);
      onDone({
        ok: false, perfect: false, compilerError: "Erreur syntaxique / d'exécution : " + (err.message || "inconnue"),
        docId: mission.docId, logs: [], testResults: []
      });
    };
    worker.postMessage({ jsCode, tests: serializedTests });
  } catch (e) {
    cancelRunningWorker();
    onDone({ ok: false, perfect: false, compilerError: "Impossible de démarrer le moteur d'exécution : " + e.message, docId: mission.docId, logs: [], testResults: [] });
  }
}
