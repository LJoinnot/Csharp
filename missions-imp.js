// ============================================================================
// 7. MISSIONS IMPÉRATIF (10 SECTEURS x 5 MISSIONS + 3 VOIE ASTRALE = 53)
// ============================================================================
const SECTORS_IMP = [
  { id:1, title:'1. Base Auralis (Namespace & Console)', biome:'orbit', cardId:'i_s1', sprite:'station' },
  { id:2, title:'2. Usine à Variables & Types', biome:'canyon', cardId:'i_s2', sprite:'canyon' },
  { id:3, title:'3. Carrefour Logique (if / switch)', biome:'dunes', cardId:'i_s3', sprite:'pyramide' },
  { id:4, title:'4. Portes Booléennes (&&, ||, !)', biome:'forest', cardId:'i_s4', sprite:'foret' },
  { id:5, title:'5. Citadelle des Boucles', biome:'citadel', cardId:'i_s5', sprite:'kryx' },
  { id:6, title:'6. Archives 1D (Tableaux)', biome:'ocean', cardId:'i_s6', sprite:'calmar' },
  { id:7, title:'7. Grilles 2D (Matrices)', biome:'ghost', cardId:'i_s7', sprite:'spectre' },
  { id:8, title:'8. Forge des Structures (struct)', biome:'glacier', cardId:'i_s8', sprite:'glacier' },
  { id:9, title:'9. Procédures, Fonctions, ref & out', biome:'fleet', cardId:'i_s9', sprite:'flotte' },
  { id:10, title:'10. Citadelle Noire (Synthèse)', biome:'boss', cardId:'i_s10', sprite:'kryx' },
  { id:11, title:'★ Voie Astrale (Défis Algo)', biome:'astral', cardId:'i_astral', sprite:'lyra', secret:true }
];

const MISSIONS_IMP = [
  // ================= SECTEUR 1 : NAMESPACE & CONSOLE =================
  {
    id:'i_1_1', sector:1, code:'1.1', title:'Amorçage du Terminal', kind:'normal', biome:'orbit', cardId:'i_s1', docId:'imp_ns',
    objective:"Affiche exactement 'AURALIS PRET' dans la console avec Console.WriteLine.",
    hint:"Utilise Console.WriteLine(\"AURALIS PRET\"); sans oublier le point-virgule.",
    shinyRule:"Réussir du 1er coup avec un ; propre et sans erreur de syntaxe.",
    starter:"using System;\nnamespace GalaxieAuralis {\n    class Program {\n        static void Main() {\n            // Écris ton affichage ici\n            \n        }\n    }\n}",
    mustHave:[{ re:/Console\.WriteLine\s*\(/, msg:"Utilise Console.WriteLine(...).", docId:'imp_ns' }],
    tests:[{ label:"Affichage exact", assert:"return __lines.join('\\n').trim() === 'AURALIS PRET';", failMsg:"Attendu : AURALIS PRET" }]
  },
  {
    id:'i_1_2', sector:1, code:'1.2', title:'Déclarer le Namespace', kind:'normal', biome:'orbit', cardId:'i_s1', docId:'imp_ns',
    objective:"Encadre ce programme dans un namespace nommé exactement 'StationAuralis' et affiche 'ORBITAL OK'.",
    hint:"Syntaxe : namespace StationAuralis { ... }",
    shinyRule:"Utiliser 'namespace StationAuralis' correctement accoladé.",
    starter:"using System;\n// Ajoute le namespace StationAuralis autour de la classe Program\nclass Program {\n    static void Main() {\n        Console.WriteLine(\"...\");\n    }\n}",
    mustHave:[{ re:/namespace\s+StationAuralis\b/, msg:"Le namespace 'StationAuralis' est manquant !", docId:'imp_ns' }],
    tests:[{ label:"Sortie ORBITAL OK", assert:"return __lines.join('\\n').trim() === 'ORBITAL OK';", failMsg:"Attendu : ORBITAL OK" }]
  },
  {
    id:'i_1_3', sector:1, code:'1.3', title:'[DEBUG] Signal Brouillé', kind:'debug', biome:'orbit', cardId:'i_s1', docId:'imp_ns',
    objective:"Ce code contient 3 erreurs de syntaxe C# (casse, point-virgule, guillemets). Corrige-le pour afficher 'REACTEUR ON'.",
    hint:"Vérifie Console.WriteLine (majuscules), les guillemets doubles et le point-virgule.",
    shinyRule:"Corriger les 3 bugs du 1er coup.",
    starter:"using System;\nnamespace GalaxieAuralis {\n    class Program {\n        static void Main() {\n            console.writeline('REACTEUR ON')\n        }\n    }\n}",
    mustHave:[{ re:/Console\.WriteLine\s*\(/, msg:"Respecte la casse Console.WriteLine(...) avec guillemets doubles et ;.", docId:'imp_ns' }],
    tests:[{ label:"Sortie REACTEUR ON", assert:"return __lines.join('\\n').trim() === 'REACTEUR ON';", failMsg:"Attendu : REACTEUR ON" }]
  },
  {
    id:'i_1_4', sector:1, code:'1.4', title:'Write vs WriteLine', kind:'normal', biome:'orbit', cardId:'i_s1', docId:'imp_ns',
    objective:"Utilise Console.Write pour écrire 'CODE:' puis '42' sur LA MÊME ligne, puis Console.WriteLine pour écrire 'VALIDE' sur la 2e ligne.",
    hint:"Console.Write ne passe pas à la ligne ; Console.WriteLine oui.",
    shinyRule:"Utiliser à la fois Console.Write et Console.WriteLine.",
    starter:"using System;\nnamespace GalaxieAuralis {\n    class Program {\n        static void Main() {\n            // Ligne 1 : CODE:42 (avec Console.Write)\n            // Ligne 2 : VALIDE\n        }\n    }\n}",
    mustHave:[{ re:/Console\.Write\s*\(/, msg:"Utilise au moins une fois Console.Write(...).", docId:'imp_ns' }],
    tests:[{ label:"2 lignes exactes", assert:"return __lines.length === 2 && __lines[0] === 'CODE:42' && __lines[1] === 'VALIDE';", failMsg:"Ligne 1 attendue: 'CODE:42', Ligne 2: 'VALIDE'" }]
  },
  {
    id:'i_1_5', sector:1, code:'1.5', title:'[GARDIEN] Fiche de Vol', kind:'boss', biome:'orbit', cardId:'i_s1', docId:'imp_ns',
    objective:"Dans le namespace 'AcademieAuralis', affiche 3 lignes :\nLigne 1 : === AURALIS ===\nLigne 2 : STATUT: ACTIF\nLigne 3 : CAP: CANYON",
    hint:"Respecte exactement les espaces et majuscules sur les 3 lignes.",
    shinyRule:"Namespace exact + 3 lignes parfaites du 1er coup.",
    starter:"using System;\nnamespace AcademieAuralis {\n    class Program {\n        static void Main() {\n            \n        }\n    }\n}",
    mustHave:[{ re:/namespace\s+AcademieAuralis\b/, msg:"Conserve 'namespace AcademieAuralis'.", docId:'imp_ns' }],
    tests:[{ label:"Fiche 3 lignes", assert:"return __lines.length===3 && __lines[0]==='=== AURALIS ===' && __lines[1]==='STATUT: ACTIF' && __lines[2]==='CAP: CANYON';", failMsg:"Vérifie exactement les 3 lignes demandées." }]
  },
  {id:"i_1_6", sector:1, code:"1.6", title:"Retour à la Ligne (\\n)", kind:"normal", biome:"orbit", cardId:"i_s1", docId:"imp_ns", objective:"Avec UN SEUL Console.WriteLine, affiche 'ALPHA' sur la 1re ligne et 'BETA' sur la 2e ligne grâce à \\n.", hint:"Console.WriteLine(\"ALPHA\\nBETA\");", shinyRule:"Utiliser \\n dans un seul Console.WriteLine.", starter:"using System;\nnamespace GalaxieAuralis {\n    class Program {\n        static void Main() {\n            \n        }\n    }\n}", mustHave:[{re:/Console\.WriteLine\s*\(/, msg:"Utilise Console.WriteLine(...).", docId:"imp_ns"}], tests:[{label:"2 lignes ALPHA puis BETA", assert:"return __lines.join('\\n').trim()==='ALPHA\\nBETA';"}]},
  {id:"i_1_7", sector:1, code:"1.7", title:"Commentaires & Nettoyage", kind:"debug", biome:"orbit", cardId:"i_s1", docId:"imp_ns", objective:"Ce programme affiche une fausse alerte 'ERREUR' avant 'SYSTEME OK'. Commente la ligne d'erreur avec // sans la supprimer.", hint:"Ajoute // devant Console.WriteLine(\"ERREUR\");", shinyRule:"Commenter proprement du 1er coup.", starter:"using System;\nnamespace GalaxieAuralis {\n    class Program {\n        static void Main() {\n            Console.WriteLine(\"ERREUR\");\n            Console.WriteLine(\"SYSTEME OK\");\n        }\n    }\n}", tests:[{label:"Affiche uniquement SYSTEME OK", assert:"return __lines.length===1 && __lines[0]==='SYSTEME OK';"}]},
  {id:"i_1_8", sector:1, code:"1.8", title:"Bannière Étoile", kind:"normal", biome:"orbit", cardId:"i_s1", docId:"imp_ns", objective:"Affiche un encadré de 3 lignes :\n*****\n*C# *\n*****", hint:"Utilise 3 appels Console.WriteLine.", shinyRule:"Respect exact des espaces.", starter:"using System;\nnamespace GalaxieAuralis {\n    class Program {\n        static void Main() {\n            \n        }\n    }\n}", tests:[{label:"Encadré 3 lignes", assert:"return __lines.length===3 && __lines[0]==='*****' && __lines[1]==='*C# *' && __lines[2]==='*****';"}]},
  {id:"i_1_9", sector:1, code:"1.9", title:"[DEBUG] Accolades Manquantes", kind:"debug", biome:"orbit", cardId:"i_s1", docId:"imp_ns", objective:"Répare les accolades et le point-virgule pour afficher 'DECOLLAGE' dans le namespace 'BaseOrbital'.", hint:"Vérifie l'ouverture/fermeture de chaque { } et le ; final.", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace BaseOrbital {\n    class Program {\n        static void Main() {\n            Console.WriteLine(\"DECOLLAGE\")\n        }\n    }\n", mustHave:[{re:/namespace\s+BaseOrbital\b/, msg:"Conserve namespace BaseOrbital.", docId:"imp_ns"}], tests:[{label:"Sortie DECOLLAGE", assert:"return __lines.join('').trim()==='DECOLLAGE';"}]},
  {id:"i_1_10", sector:1, code:"1.10", title:"[BOSS SECTEUR 1] Journal de Bord", kind:"boss", biome:"orbit", cardId:"i_s1", docId:"imp_ns", objective:"Dans le namespace 'AuralisLog', utilise Console.Write pour écrire 'SECTEUR:' puis '1' sur la ligne 1, puis Console.WriteLine pour écrire 'MISSION COMPLETE' sur la ligne 2.", hint:"Ligne 1 : Console.Write(\"SECTEUR:\"); Console.WriteLine(\"1\");", shinyRule:"Combine Write, WriteLine et namespace exact.", starter:"using System;\nnamespace AuralisLog {\n    class Program {\n        static void Main() {\n            \n        }\n    }\n}", mustHave:[{re:/namespace\s+AuralisLog\b/, msg:"Conserve namespace AuralisLog.", docId:"imp_ns"}, {re:/Console\.Write\s*\(/, msg:"Utilise Console.Write.", docId:"imp_ns"}], tests:[{label:"2 lignes exactes", assert:"return __lines.length===2 && __lines[0]==='SECTEUR:1' && __lines[1]==='MISSION COMPLETE';"}]},

  // ================= SECTEUR 2 : VARIABLES & TYPES =================
  {
    id:'i_2_1', sector:2, code:'2.1', title:'Inventaire Typé', kind:'normal', biome:'canyon', cardId:'i_s2', docId:'imp_vars',
    objective:"Déclare 3 variables : string nom = \"Cosmo\"; int carburant = 80; bool pret = true; puis affiche $\"{nom}-{carburant}-{pret}\" (en C#, un bool vrai s'affiche True).",
    hint:"Utilise l'interpolation $\"{nom}-{carburant}-{pret}\" ou la concaténation +.",
    shinyRule:"Utiliser les 3 types explicites string, int, bool (pas var).",
    starter:"using System;\nnamespace Canyon {\n    class Program {\n        static void Main() {\n            // Déclare nom, carburant, pret et affiche\n        }\n    }\n}",
    mustHave:[
      { re:/\bstring\s+nom\b/, msg:"Déclare 'string nom'.", docId:'imp_vars' },
      { re:/\bint\s+carburant\b/, msg:"Déclare 'int carburant'.", docId:'imp_vars' },
      { re:/\bbool\s+pret\b/, msg:"Déclare 'bool pret'.", docId:'imp_vars' }
    ],
    tests:[{ label:"Affichage Cosmo-80-true", assert:"return __lines.join('').trim() === 'Cosmo-80-True';", failMsg:"Attendu : Cosmo-80-True (en C#, true s'affiche True)" }]
  },
  {
    id:'i_2_2', sector:2, code:'2.2', title:'Modulo & Reste', kind:'normal', biome:'canyon', cardId:'i_s2', docId:'imp_vars',
    objective:"Complète la fonction 'static int ResteCaisses(int total, int parNavette)' pour renvoyer le reste de la division de total par parNavette.",
    hint:"L'opérateur modulo s'écrit % en C#.",
    shinyRule:"Utiliser l'opérateur %.",
    starter:"using System;\nnamespace Canyon {\n    class Program {\n        static int ResteCaisses(int total, int parNavette) {\n            return 0;\n        }\n    }\n}",
    mustHave:[{ re:/%/, msg:"Utilise l'opérateur modulo (%).", docId:'imp_vars' }],
    tests:[
      { label:"23 caisses / 5", callMain:false, assert:"return ResteCaisses(23, 5) === 3;" },
      { label:"20 caisses / 4", callMain:false, assert:"return ResteCaisses(20, 4) === 0;" },
      { label:"17 caisses / 6", callMain:false, assert:"return ResteCaisses(17, 6) === 5;" }
    ]
  },
  {
    id:'i_2_3', sector:2, code:'2.3', title:'[DEBUG] Division Entière', kind:'debug', biome:'canyon', cardId:'i_s2', docId:'imp_vars',
    objective:"Cette fonction doit calculer la moyenne réelle (double) de deux entiers a et b. Corrige le cast pour que Moyenne(5, 2) retourne 3.5.",
    hint:"Convertis le numérateur en (double) ou divise par 2.0.",
    shinyRule:"Utiliser (double) ou 2.0 proprement.",
    starter:"using System;\nnamespace Canyon {\n    class Program {\n        static double Moyenne(int a, int b) {\n            return (a + b) / 2;\n        }\n    }\n}",
    mustHave:[{ re:/(\(double\)|2\.0)/, msg:"En C#, (a + b) / 2 fait une division entière ! Utilise (double) ou 2.0.", docId:'imp_vars' }],
    tests:[
      { label:"Moyenne(5, 2) == 3.5", callMain:false, assert:"return Math.abs(Moyenne(5, 2) - 3.5) < 0.001;" },
      { label:"Moyenne(7, 4) == 5.5", callMain:false, assert:"return Math.abs(Moyenne(7, 4) - 5.5) < 0.001;" }
    ]
  },
  {
    id:'i_2_4', sector:2, code:'2.4', title:'Conversion int.Parse', kind:'normal', biome:'canyon', cardId:'i_s2', docId:'imp_vars',
    objective:"Complète 'static int AjouterBonus(string scoreTexte, int bonus)' : convertis scoreTexte en entier avec int.Parse puis ajoute bonus.",
    hint:"int val = int.Parse(scoreTexte);",
    shinyRule:"Utiliser int.Parse.",
    starter:"using System;\nnamespace Canyon {\n    class Program {\n        static int AjouterBonus(string scoreTexte, int bonus) {\n            return 0;\n        }\n    }\n}",
    mustHave:[{ re:/int\.Parse\s*\(/, msg:"Utilise int.Parse(...) pour convertir la chaîne.", docId:'imp_vars' }],
    tests:[
      { label:"'120' + 30 == 150", callMain:false, assert:"return AjouterBonus('120', 30) === 150;" },
      { label:"'45' + 5 == 50", callMain:false, assert:"return AjouterBonus('45', 5) === 50;" }
    ]
  },
  {
    id:'i_2_5', sector:2, code:'2.5', title:'[GARDIEN] Saut Hyperespace', kind:'boss', biome:'canyon', cardId:'i_s2', docId:'imp_vars',
    objective:"Complète 'static double CoutSaut(int distance, double consoParKm, int taxeFixe)' qui retourne distance * consoParKm + taxeFixe.",
    hint:"Retourne simplement le calcul en double.",
    shinyRule:"Calcul exact sur tous les cas de tests du 1er coup.",
    starter:"using System;\nnamespace Canyon {\n    class Program {\n        static double CoutSaut(int distance, double consoParKm, int taxeFixe) {\n            return 0;\n        }\n    }\n}",
    tests:[
      { label:"100 km, 1.5, taxe 20", callMain:false, assert:"return Math.abs(CoutSaut(100, 1.5, 20) - 170) < 0.001;" },
      { label:"50 km, 2.2, taxe 10", callMain:false, assert:"return Math.abs(CoutSaut(50, 2.2, 10) - 120) < 0.001;" },
      { label:"0 km, 3.0, taxe 15", callMain:false, assert:"return Math.abs(CoutSaut(0, 3.0, 15) - 15) < 0.001;" }
    ]
  },
  {id:"i_2_6", sector:2, code:"2.6", title:"Aire d'un Rectangle", kind:"normal", biome:"canyon", cardId:"i_s2", docId:"imp_vars", objective:"Complète 'static double Aire(double largeur, double hauteur)' qui retourne largeur * hauteur.", hint:"return largeur * hauteur;", shinyRule:"Calcul exact du 1er coup.", starter:"using System;\nnamespace Canyon {\n    class Program {\n        static double Aire(double largeur, double hauteur) {\n            return 0;\n        }\n    }\n}", tests:[{label:"4.5 * 2 == 9", callMain:false, assert:"return Math.abs(Aire(4.5, 2) - 9) < 0.001;"}, {label:"3.2 * 5 == 16", callMain:false, assert:"return Math.abs(Aire(3.2, 5) - 16) < 0.001;"}]},
  {id:"i_2_7", sector:2, code:"2.7", title:"Heures & Minutes", kind:"normal", biome:"canyon", cardId:"i_s2", docId:"imp_vars", objective:"Complète 'static string FormaterDuree(int totalMinutes)' pour retourner \"{h}h{m}\" (ex: 135 => \"2h15\").", hint:"int h = totalMinutes / 60; int m = totalMinutes % 60; return $\"{h}h{m}\";", shinyRule:"Utiliser / et %.", starter:"using System;\nnamespace Canyon {\n    class Program {\n        static string FormaterDuree(int totalMinutes) {\n            return \"\";\n        }\n    }\n}", mustHave:[{re:/%/, msg:"Utilise l'opérateur %.", docId:"imp_vars"}], tests:[{label:"135 -> 2h15", callMain:false, assert:"return FormaterDuree(135)==='2h15';"}, {label:"60 -> 1h0", callMain:false, assert:"return FormaterDuree(60)==='1h0';"}]},
  {id:"i_2_8", sector:2, code:"2.8", title:"[DEBUG] Types Incompatibles", kind:"debug", biome:"canyon", cardId:"i_s2", docId:"imp_vars", objective:"Corrige les types des variables pour que Main() calcule 12.5 * 2 et affiche 25.", hint:"Un nombre décimal nécessite 'double', pas 'int'.", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace Canyon {\n    class Program {\n        static void Main() {\n            int prix = 12.5;\n            int qte = \"2\";\n            Console.WriteLine(prix * qte);\n        }\n    }\n}", tests:[{label:"Affiche 25", assert:"return Number(__lines.join('').trim())===25;"}]},
  {id:"i_2_9", sector:2, code:"2.9", title:"TVA 21%", kind:"normal", biome:"canyon", cardId:"i_s2", docId:"imp_vars", objective:"Complète 'static double PrixTTC(double ht)' qui ajoute 21% de TVA (ht * 1.21).", hint:"return ht * 1.21;", shinyRule:"Calcul double précis.", starter:"using System;\nnamespace Canyon {\n    class Program {\n        static double PrixTTC(double ht) {\n            return 0;\n        }\n    }\n}", tests:[{label:"100 -> 121", callMain:false, assert:"return Math.abs(PrixTTC(100) - 121) < 0.001;"}, {label:"50 -> 60.5", callMain:false, assert:"return Math.abs(PrixTTC(50) - 60.5) < 0.001;"}]},
  {id:"i_2_10", sector:2, code:"2.10", title:"[BOSS SECTEUR 2] Convertisseur Température", kind:"boss", biome:"canyon", cardId:"i_s2", docId:"imp_vars", objective:"Complète 'static double CelsiusVersFahrenheit(int c)' avec la formule c * 9.0 / 5.0 + 32.", hint:"Attention à la division entière : utilise 9.0 / 5.0 ou (double).", shinyRule:"Éviter la division entière du 1er coup.", starter:"using System;\nnamespace Canyon {\n    class Program {\n        static double CelsiusVersFahrenheit(int c) {\n            return 0;\n        }\n    }\n}", tests:[{label:"0°C -> 32°F", callMain:false, assert:"return Math.abs(CelsiusVersFahrenheit(0)-32)<0.001;"}, {label:"25°C -> 77°F", callMain:false, assert:"return Math.abs(CelsiusVersFahrenheit(25)-77)<0.001;"}, {label:"100°C -> 212°F", callMain:false, assert:"return Math.abs(CelsiusVersFahrenheit(100)-212)<0.001;"}]},

  // ================= SECTEUR 3 : CONDITIONS (IF / SWITCH) =================
  {
    id:'i_3_1', sector:3, code:'3.1', title:'Seuil d\'Énergie', kind:'normal', biome:'dunes', cardId:'i_s3', docId:'imp_if',
    objective:"Complète 'static string VerifierSas(int energie)' : retourne \"OUVERT\" si energie >= 50, sinon \"FERME\".",
    hint:"if (energie >= 50) return \"OUVERT\"; else return \"FERME\";",
    shinyRule:"Utiliser if / else proprement.",
    starter:"using System;\nnamespace Dunes {\n    class Program {\n        static string VerifierSas(int energie) {\n            return \"\";\n        }\n    }\n}",
    mustHave:[{ re:/\bif\s*\(/, msg:"Utilise une instruction if.", docId:'imp_if' }],
    tests:[
      { label:"energie = 50 -> OUVERT", callMain:false, assert:"return VerifierSas(50) === 'OUVERT';" },
      { label:"energie = 80 -> OUVERT", callMain:false, assert:"return VerifierSas(80) === 'OUVERT';" },
      { label:"energie = 49 -> FERME", callMain:false, assert:"return VerifierSas(49) === 'FERME';" }
    ]
  },
  {
    id:'i_3_2', sector:3, code:'3.2', title:'Paliers d\'Alerte', kind:'normal', biome:'dunes', cardId:'i_s3', docId:'imp_if',
    objective:"Complète 'static string NiveauAlerte(int temp)' : < 40 => \"VERT\", entre 40 et 79 inclus => \"ORANGE\", >= 80 => \"ROUGE\".",
    hint:"Utilise if / else if / else.",
    shinyRule:"Utiliser else if pour éviter les tests redondants.",
    starter:"using System;\nnamespace Dunes {\n    class Program {\n        static string NiveauAlerte(int temp) {\n            return \"\";\n        }\n    }\n}",
    shinyCheck:[{ re:/\belse\s+if\b/, msg:"Utilise 'else if' pour un code propre et optimal !", docId:'imp_if' }],
    tests:[
      { label:"temp 20 -> VERT", callMain:false, assert:"return NiveauAlerte(20) === 'VERT';" },
      { label:"temp 40 -> ORANGE", callMain:false, assert:"return NiveauAlerte(40) === 'ORANGE';" },
      { label:"temp 79 -> ORANGE", callMain:false, assert:"return NiveauAlerte(79) === 'ORANGE';" },
      { label:"temp 80 -> ROUGE", callMain:false, assert:"return NiveauAlerte(80) === 'ROUGE';" }
    ]
  },
  {
    id:'i_3_3', sector:3, code:'3.3', title:'[DEBUG] Double Piège du If', kind:'debug', biome:'dunes', cardId:'i_s3', docId:'imp_if',
    objective:"Ce code contient deux bugs classiques dans le if (= au lieu de == et un ; en trop). Corrige-le !",
    hint:"En C#, on compare avec == et on ne met jamais de ; après if (...).",
    shinyRule:"Corriger les deux bugs du 1er coup.",
    starter:"using System;\nnamespace Dunes {\n    class Program {\n        static string CodeSecret(int code) {\n            if (code = 777);\n            {\n                return \"ACCES\";\n            }\n            return \"REFUS\";\n        }\n    }\n}",
    tests:[
      { label:"code 777 -> ACCES", callMain:false, assert:"return CodeSecret(777) === 'ACCES';" },
      { label:"code 123 -> REFUS", callMain:false, assert:"return CodeSecret(123) === 'REFUS';" }
    ]
  },
  {
    id:'i_3_4', sector:3, code:'3.4', title:'Aiguillage Switch', kind:'normal', biome:'dunes', cardId:'i_s3', docId:'imp_if',
    objective:"Utilise un 'switch (secteur)' dans 'static string NomDirection(int secteur)' : 1->\"NORD\", 2->\"EST\", 3->\"SUD\", 4->\"OUEST\", autre->\"INCONNU\".",
    hint:"N'oublie pas default: pour tous les autres cas.",
    shinyRule:"Utiliser switch avec case et default.",
    starter:"using System;\nnamespace Dunes {\n    class Program {\n        static string NomDirection(int secteur) {\n            switch (secteur) {\n                // Complète ici\n            }\n        }\n    }\n}",
    mustHave:[{ re:/\bswitch\s*\(/, msg:"Utilise l'instruction switch.", docId:'imp_if' }],
    tests:[
      { label:"1 -> NORD", callMain:false, assert:"return NomDirection(1)==='NORD';" },
      { label:"3 -> SUD", callMain:false, assert:"return NomDirection(3)==='SUD';" },
      { label:"9 -> INCONNU", callMain:false, assert:"return NomDirection(9)==='INCONNU';" }
    ]
  },
  {
    id:'i_3_5', sector:3, code:'3.5', title:'[GARDIEN] Péage Solaire', kind:'boss', biome:'dunes', cardId:'i_s3', docId:'imp_if',
    objective:"Complète 'static int TarifPeage(string cat, int poids)' :\n- Si cat == \"VIP\" -> 0\n- Sinon si poids <= 10 -> 20\n- Sinon si poids <= 50 -> 50\n- Sinon -> 100",
    hint:"Vérifie d'abord la catégorie VIP avant les paliers de poids.",
    shinyRule:"Réussir tous les paliers du 1er coup.",
    starter:"using System;\nnamespace Dunes {\n    class Program {\n        static int TarifPeage(string cat, int poids) {\n            return -1;\n        }\n    }\n}",
    tests:[
      { label:"VIP, 80t -> 0", callMain:false, assert:"return TarifPeage('VIP', 80)===0;" },
      { label:"STD, 10t -> 20", callMain:false, assert:"return TarifPeage('STD', 10)===20;" },
      { label:"STD, 35t -> 50", callMain:false, assert:"return TarifPeage('STD', 35)===50;" },
      { label:"STD, 60t -> 100", callMain:false, assert:"return TarifPeage('STD', 60)===100;" }
    ]
  },
  {id:"i_3_6", sector:3, code:"3.6", title:"Pair ou Impair", kind:"normal", biome:"dunes", cardId:"i_s3", docId:"imp_if", objective:"Complète 'static string Parite(int n)' : retourne \"PAIR\" si n est divisible par 2, sinon \"IMPAIR\".", hint:"if (n % 2 == 0) return \"PAIR\"; else return \"IMPAIR\";", shinyRule:"Utiliser % 2 == 0.", starter:"using System;\nnamespace Dunes {\n    class Program {\n        static string Parite(int n) {\n            return \"\";\n        }\n    }\n}", tests:[{label:"8 -> PAIR", callMain:false, assert:"return Parite(8)==='PAIR';"}, {label:"7 -> IMPAIR", callMain:false, assert:"return Parite(7)==='IMPAIR';"}]},
  {id:"i_3_7", sector:3, code:"3.7", title:"Maximum de 3 Nombres", kind:"normal", biome:"dunes", cardId:"i_s3", docId:"imp_if", objective:"Complète 'static int Max3(int a, int b, int c)' qui retourne le plus grand des trois entiers.", hint:"int m = a; if (b > m) m = b; if (c > m) m = c; return m;", shinyRule:"Gérer aussi les nombres négatifs.", starter:"using System;\nnamespace Dunes {\n    class Program {\n        static int Max3(int a, int b, int c) {\n            return 0;\n        }\n    }\n}", tests:[{label:"(3, 9, 5) -> 9", callMain:false, assert:"return Max3(3,9,5)===9;"}, {label:"(-5, -2, -8) -> -2", callMain:false, assert:"return Max3(-5,-2,-8)===-2;"}]},
  {id:"i_3_8", sector:3, code:"3.8", title:"[DEBUG] Switch sans Break", kind:"debug", biome:"dunes", cardId:"i_s3", docId:"imp_if", objective:"Ce switch retourne toujours 'INCONNU' à cause de case manquants/mauvais. Corrige-le : 'A'->10, 'B'->20, 'C'->30, autre->0.", hint:"Complète les case 'A', 'B', 'C' et default.", shinyRule:"Switch propre du 1er coup.", starter:"using System;\nnamespace Dunes {\n    class Program {\n        static int PointsRang(char rang) {\n            switch (rang) {\n                case 'A': return 0;\n                default: return 0;\n            }\n        }\n    }\n}", mustHave:[{re:/\bswitch\s*\(/, msg:"Conserve le switch.", docId:"imp_if"}], tests:[{label:"A->10, B->20, C->30, Z->0", callMain:false, assert:"return PointsRang('A')===10 && PointsRang('B')===20 && PointsRang('C')===30 && PointsRang('Z')===0;"}]},
  {id:"i_3_9", sector:3, code:"3.9", title:"Mention Scolaire", kind:"normal", biome:"dunes", cardId:"i_s3", docId:"imp_if", objective:"Complète 'static string Mention(int note)' : >=16 => \"TB\", >=14 => \"B\", >=12 => \"AB\", >=10 => \"P\", sinon \"ECHEC\".", hint:"Enchaîne if / else if dans l'ordre décroissant.", shinyRule:"Utiliser else if.", starter:"using System;\nnamespace Dunes {\n    class Program {\n        static string Mention(int note) {\n            return \"\";\n        }\n    }\n}", shinyCheck:[{re:/\belse\s+if\b/, msg:"Utilise else if.", docId:"imp_if"}], tests:[{label:"17->TB, 14->B, 12->AB, 10->P, 8->ECHEC", callMain:false, assert:"return Mention(17)==='TB' && Mention(14)==='B' && Mention(12)==='AB' && Mention(10)==='P' && Mention(8)==='ECHEC';"}]},
  {id:"i_3_10", sector:3, code:"3.10", title:"[BOSS SECTEUR 3] Calculatrice Switch", kind:"boss", biome:"dunes", cardId:"i_s3", docId:"imp_if", objective:"Complète 'static int Calculer(int a, int b, char op)' avec un switch sur op : '+'->a+b, '-'->a-b, '*'->a*b, '/'->(b!=0 ? a/b : 0), autre->0.", hint:"Protège la division par 0 dans case '/'.", shinyRule:"Switch + sécurité division par 0.", starter:"using System;\nnamespace Dunes {\n    class Program {\n        static int Calculer(int a, int b, char op) {\n            switch (op) {\n                default: return 0;\n            }\n        }\n    }\n}", mustHave:[{re:/\bswitch\s*\(/, msg:"Utilise switch.", docId:"imp_if"}], tests:[{label:"+, -, *, /, div0", callMain:false, assert:"return Calculer(6,3,'+')===9 && Calculer(6,3,'-')===3 && Calculer(6,3,'*')===18 && Calculer(6,3,'/')===2 && Calculer(6,0,'/')===0;"}]},

  // ================= SECTEUR 4 : CONDITIONS COMPOSÉES =================
  {
    id:'i_4_1', sector:4, code:'4.1', title:'Double Verrou (&&)', kind:'normal', biome:'forest', cardId:'i_s4', docId:'imp_bool',
    objective:"Complète 'static bool OuvrirSas(bool aCle, int energie)' : retourne true UNIQUEMENT si aCle est vrai ET energie > 20.",
    hint:"return aCle && energie > 20;",
    shinyRule:"Utiliser l'opérateur &&.",
    starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool OuvrirSas(bool aCle, int energie) {\n            return false;\n        }\n    }\n}",
    mustHave:[{ re:/&&/, msg:"Utilise l'opérateur logique &&.", docId:'imp_bool' }],
    tests:[
      { label:"true, 30 -> true", callMain:false, assert:"return OuvrirSas(true, 30)===true;" },
      { label:"true, 20 -> false", callMain:false, assert:"return OuvrirSas(true, 20)===false;" },
      { label:"false, 50 -> false", callMain:false, assert:"return OuvrirSas(false, 50)===false;" }
    ]
  },
  {
    id:'i_4_2', sector:4, code:'4.2', title:'Alarme Critique (||)', kind:'normal', biome:'forest', cardId:'i_s4', docId:'imp_bool',
    objective:"Complète 'static bool Alarme(int oxygene, int pression)' : retourne true si oxygene < 15 OU pression > 100.",
    hint:"Utilise l'opérateur ||.",
    shinyRule:"Utiliser || sur une condition claire.",
    starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool Alarme(int oxygene, int pression) {\n            return false;\n        }\n    }\n}",
    mustHave:[{ re:/\|\|/, msg:"Utilise l'opérateur logique ||.", docId:'imp_bool' }],
    tests:[
      { label:"10, 50 -> true", callMain:false, assert:"return Alarme(10, 50)===true;" },
      { label:"50, 120 -> true", callMain:false, assert:"return Alarme(50, 120)===true;" },
      { label:"50, 80 -> false", callMain:false, assert:"return Alarme(50, 80)===false;" }
    ]
  },
  {
    id:'i_4_3', sector:4, code:'4.3', title:'[DEBUG] Priorité && / ||', kind:'debug', biome:'forest', cardId:'i_s4', docId:'imp_bool',
    objective:"Le tir est autorisé si (estAdmin OU aBadge) ET munitions > 0. Ajoute les parenthèses manquantes pour corriger la priorité !",
    hint:"Sans parenthèses, && est évalué avant ||.",
    shinyRule:"Corriger la priorité avec des parenthèses.",
    starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool PeutTirer(bool estAdmin, bool aBadge, int munitions) {\n            return estAdmin || aBadge && munitions > 0;\n        }\n    }\n}",
    tests:[
      { label:"admin sans munitions -> false", callMain:false, assert:"return PeutTirer(true, false, 0)===false;" },
      { label:"admin avec 5 munitions -> true", callMain:false, assert:"return PeutTirer(true, false, 5)===true;" },
      { label:"badge avec 2 munitions -> true", callMain:false, assert:"return PeutTirer(false, true, 2)===true;" }
    ]
  },
  {
    id:'i_4_4', sector:4, code:'4.4', title:'Année Bissextile Galactique', kind:'normal', biome:'forest', cardId:'i_s4', docId:'imp_bool',
    objective:"Complète 'static bool EstBissextile(int annee)' : vraie si divisible par 400 OU (divisible par 4 ET pas par 100).",
    hint:"(annee % 400 == 0) || (annee % 4 == 0 && annee % 100 != 0)",
    shinyRule:"Combiner &&, || et != en une expression propre.",
    starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool EstBissextile(int annee) {\n            return false;\n        }\n    }\n}",
    mustHave:[{ re:/&&/, msg:"Utilise && et ||.", docId:'imp_bool' }],
    tests:[
      { label:"2024 -> true", callMain:false, assert:"return EstBissextile(2024)===true;" },
      { label:"1900 -> false", callMain:false, assert:"return EstBissextile(1900)===false;" },
      { label:"2000 -> true", callMain:false, assert:"return EstBissextile(2000)===true;" },
      { label:"2026 -> false", callMain:false, assert:"return EstBissextile(2026)===false;" }
    ]
  },
  {
    id:'i_4_5', sector:4, code:'4.5', title:'[GARDIEN] Tourelle Laser (!)', kind:'boss', biome:'forest', cardId:'i_s4', docId:'imp_bool',
    objective:"Complète 'static bool TirerLaser(bool cibleHostile, bool surchauffe, int charge, bool modeUrgence)' :\nVrai si cibleHostile ET NON surchauffe ET (charge >= 30 OU modeUrgence).",
    hint:"Utilise !surchauffe et des parenthèses autour du OU.",
    shinyRule:"Utiliser !, && et || sans erreur.",
    starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool TirerLaser(bool cibleHostile, bool surchauffe, int charge, bool modeUrgence) {\n            return false;\n        }\n    }\n}",
    mustHave:[{ re:/!/, msg:"Utilise l'opérateur de négation (!).", docId:'imp_bool' }],
    tests:[
      { label:"Hostile, froid, charge 40 -> true", callMain:false, assert:"return TirerLaser(true, false, 40, false)===true;" },
      { label:"Hostile, surchauffe -> false", callMain:false, assert:"return TirerLaser(true, true, 90, true)===false;" },
      { label:"Hostile, froid, charge 5, urgence -> true", callMain:false, assert:"return TirerLaser(true, false, 5, true)===true;" },
      { label:"Allié -> false", callMain:false, assert:"return TirerLaser(false, false, 90, true)===false;" }
    ]
  },
  {id:"i_4_6", sector:4, code:"4.6", title:"Intervalle Fermé", kind:"normal", biome:"forest", cardId:"i_s4", docId:"imp_bool", objective:"Complète 'static bool DansZone(int x, int min, int max)' : retourne true si x est compris entre min et max INCLUS.", hint:"return x >= min && x <= max;", shinyRule:"Utiliser && (jamais min <= x <= max).", starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool DansZone(int x, int min, int max) {\n            return false;\n        }\n    }\n}", mustHave:[{re:/&&/, msg:"Utilise &&.", docId:"imp_bool"}], tests:[{label:"5 in [1,10] -> true", callMain:false, assert:"return DansZone(5,1,10)===true && DansZone(1,1,10)===true && DansZone(11,1,10)===false;"}]},
  {id:"i_4_7", sector:4, code:"4.7", title:"Hors Limites (||)", kind:"normal", biome:"forest", cardId:"i_s4", docId:"imp_bool", objective:"Complète 'static bool HorsLimites(int temp)' : retourne true si temp < -20 OU temp > 60.", hint:"return temp < -20 || temp > 60;", shinyRule:"Utiliser ||.", starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool HorsLimites(int temp) {\n            return false;\n        }\n    }\n}", mustHave:[{re:/\|\|/, msg:"Utilise ||.", docId:"imp_bool"}], tests:[{label:"-25->true, 20->false, 65->true", callMain:false, assert:"return HorsLimites(-25)===true && HorsLimites(20)===false && HorsLimites(65)===true;"}]},
  {id:"i_4_8", sector:4, code:"4.8", title:"Triangle Valide", kind:"normal", biome:"forest", cardId:"i_s4", docId:"imp_bool", objective:"Complète 'static bool EstTriangle(int a, int b, int c)' : vrai si les 3 côtés sont > 0 ET la somme de deux côtés est toujours strictement > au 3e.", hint:"a > 0 && b > 0 && c > 0 && a + b > c && a + c > b && b + c > a", shinyRule:"Toutes les inégalités triangulaires.", starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool EstTriangle(int a, int b, int c) {\n            return false;\n        }\n    }\n}", tests:[{label:"(3,4,5)->true, (1,2,10)->false", callMain:false, assert:"return EstTriangle(3,4,5)===true && EstTriangle(1,2,10)===false && EstTriangle(0,4,5)===false;"}]},
  {id:"i_4_9", sector:4, code:"4.9", title:"[DEBUG] Négation Inversée", kind:"debug", biome:"forest", cardId:"i_s4", docId:"imp_bool", objective:"Un pilote peut décoller s'il n'est PAS fatigué ET n'est PAS blessé. Corrige la loi de De Morgan buguée !", hint:"!(fatigue || blesse) ou (!fatigue && !blesse).", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool PretVol(bool fatigue, bool blesse) {\n            return !fatigue || !blesse;\n        }\n    }\n}", tests:[{label:"F,F->true; T,F->false; F,T->false", callMain:false, assert:"return PretVol(false,false)===true && PretVol(true,false)===false && PretVol(false,true)===false;"}]},
  {id:"i_4_10", sector:4, code:"4.10", title:"[BOSS SECTEUR 4] Accès Salle des Machines", kind:"boss", biome:"forest", cardId:"i_s4", docId:"imp_bool", objective:"Complète 'static bool AccesMachines(int niveau, bool badge, bool urgence, bool bloque)' : vrai si NON bloque ET ((niveau >= 3 && badge) OU urgence).", hint:"return !bloque && ((niveau >= 3 && badge) || urgence);", shinyRule:"Combiner !, &&, || et parenthèses.", starter:"using System;\nnamespace Foret {\n    class Program {\n        static bool AccesMachines(int niveau, bool badge, bool urgence, bool bloque) {\n            return false;\n        }\n    }\n}", mustHave:[{re:/!/, msg:"Utilise !.", docId:"imp_bool"}], tests:[{label:"4 cas critiques", callMain:false, assert:"return AccesMachines(3,true,false,false)===true && AccesMachines(2,true,true,false)===true && AccesMachines(5,true,true,true)===false && AccesMachines(2,true,false,false)===false;"}]},

  // ================= SECTEUR 5 : BOUCLES =================
  {
    id:'i_5_1', sector:5, code:'5.1', title:'Somme de 1 à N (for)', kind:'normal', biome:'citadel', cardId:'i_s5', docId:'imp_loops',
    objective:"Complète 'static int SommeJusqua(int n)' avec une boucle for pour retourner 1 + 2 + ... + n.",
    hint:"Initialise int s = 0; puis for (int i = 1; i <= n; i++) s += i;",
    shinyRule:"Utiliser une boucle for.",
    starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int SommeJusqua(int n) {\n            int s = 0;\n            // Boucle for ici\n            return s;\n        }\n    }\n}",
    mustHave:[{ re:/\bfor\s*\(/, msg:"Utilise une boucle for.", docId:'imp_loops' }],
    tests:[
      { label:"n=5 -> 15", callMain:false, assert:"return SommeJusqua(5)===15;" },
      { label:"n=10 -> 55", callMain:false, assert:"return SommeJusqua(10)===55;" },
      { label:"n=0 -> 0", callMain:false, assert:"return SommeJusqua(0)===0;" }
    ]
  },
  {
    id:'i_5_2', sector:5, code:'5.2', title:'Multiples de 3', kind:'normal', biome:'citadel', cardId:'i_s5', docId:'imp_loops',
    objective:"Complète 'static int CompterMultiples3(int max)' : compte combien d'entiers de 1 à max (inclus) sont divisibles par 3.",
    hint:"Dans la boucle, teste if (i % 3 == 0) compteur++;",
    shinyRule:"Boucle for + modulo % propres.",
    starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int CompterMultiples3(int max) {\n            int c = 0;\n            return c;\n        }\n    }\n}",
    mustHave:[{ re:/\bfor\s*\(/, msg:"Utilise une boucle for.", docId:'imp_loops' }],
    tests:[
      { label:"max=10 -> 3 (3,6,9)", callMain:false, assert:"return CompterMultiples3(10)===3;" },
      { label:"max=12 -> 4", callMain:false, assert:"return CompterMultiples3(12)===4;" }
    ]
  },
  {
    id:'i_5_3', sector:5, code:'5.3', title:'[DEBUG] Boucle Infinie !', kind:'debug', biome:'citadel', cardId:'i_s5', docId:'imp_loops',
    objective:"Cette boucle while ne se termine jamais car 'jauge' n'est jamais décrémentée. Fais diminuer jauge de 'debit' à chaque tour et retourne le nombre de tours.",
    hint:"Ajoute jauge -= debit; dans la boucle.",
    shinyRule:"Corriger sans déclencher la boucle infinie.",
    starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int ViderJauge(int jauge, int debit) {\n            int tours = 0;\n            while (jauge > 0) {\n                tours++;\n            }\n            return tours;\n        }\n    }\n}",
    mustHave:[{ re:/\bwhile\s*\(/, msg:"Conserve la boucle while.", docId:'imp_loops' }],
    tests:[
      { label:"jauge 10, debit 3 -> 4 tours", callMain:false, assert:"return ViderJauge(10, 3)===4;" },
      { label:"jauge 9, debit 3 -> 3 tours", callMain:false, assert:"return ViderJauge(9, 3)===3;" }
    ]
  },
  {
    id:'i_5_4', sector:5, code:'5.4', title:'Factorielle (while ou for)', kind:'normal', biome:'citadel', cardId:'i_s5', docId:'imp_loops',
    objective:"Complète 'static int Factorielle(int n)' qui calcule n! (ex: 5! = 120, 0! = 1).",
    hint:"Initialise int res = 1; puis multiplie par i de 2 à n.",
    shinyRule:"Gérer correctement n = 0 et n >= 1.",
    starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int Factorielle(int n) {\n            int res = 1;\n            return res;\n        }\n    }\n}",
    tests:[
      { label:"5! == 120", callMain:false, assert:"return Factorielle(5)===120;" },
      { label:"0! == 1", callMain:false, assert:"return Factorielle(0)===1;" },
      { label:"6! == 720", callMain:false, assert:"return Factorielle(6)===720;" }
    ]
  },
  {
    id:'i_5_5', sector:5, code:'5.5', title:'[GARDIEN] Somme FizzBuzz', kind:'boss', biome:'citadel', cardId:'i_s5', docId:'imp_loops',
    objective:"Complète 'static int SommeSpeciale(int n)' : additionne tous les entiers de 1 à n qui sont multiples de 3 OU de 5.",
    hint:"if (i % 3 == 0 || i % 5 == 0) somme += i;",
    shinyRule:"Combiner boucle + condition composée ||.",
    starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int SommeSpeciale(int n) {\n            int s = 0;\n            return s;\n        }\n    }\n}",
    tests:[
      { label:"n=10 -> 3+5+6+9+10 = 33", callMain:false, assert:"return SommeSpeciale(10)===33;" },
      { label:"n=15 -> 60", callMain:false, assert:"return SommeSpeciale(15)===60;" }
    ]
  },
  {id:"i_5_6", sector:5, code:"5.6", title:"Puissance (a^b)", kind:"normal", biome:"citadel", cardId:"i_s5", docId:"imp_loops", objective:"Complète 'static int Puissance(int baseVal, int exp)' avec une boucle for (sans Math.Pow) pour calculer baseVal^exp (exp >= 0).", hint:"int r = 1; for (int i = 0; i < exp; i++) r *= baseVal; return r;", shinyRule:"Utiliser une boucle for.", starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int Puissance(int baseVal, int exp) {\n            int r = 1;\n            return r;\n        }\n    }\n}", mustHave:[{re:/\bfor\s*\(/, msg:"Utilise une boucle for.", docId:"imp_loops"}], tests:[{label:"2^5=32, 3^0=1, 5^3=125", callMain:false, assert:"return Puissance(2,5)===32 && Puissance(3,0)===1 && Puissance(5,3)===125;"}]},
  {id:"i_5_7", sector:5, code:"5.7", title:"Compter les Chiffres (while)", kind:"normal", biome:"citadel", cardId:"i_s5", docId:"imp_loops", objective:"Complète 'static int NbChiffres(int n)' qui compte le nombre de chiffres d'un entier n >= 0 (ex: 4096 => 4, 0 => 1).", hint:"Utilise do { n /= 10; c++; } while (n > 0);", shinyRule:"Gérer n == 0 correctement.", starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int NbChiffres(int n) {\n            int c = 0;\n            return c;\n        }\n    }\n}", tests:[{label:"4096->4, 7->1, 0->1", callMain:false, assert:"return NbChiffres(4096)===4 && NbChiffres(7)===1 && NbChiffres(0)===1;"}]},
  {id:"i_5_8", sector:5, code:"5.8", title:"[DEBUG] Off-by-one dans For", kind:"debug", biome:"citadel", cardId:"i_s5", docId:"imp_loops", objective:"Cette fonction doit additionner les entiers de 'debut' à 'fin' INCLUS, mais elle oublie toujours 'fin'. Corrige la boucle !", hint:"Remplace i < fin par i <= fin.", shinyRule:"Corriger la borne du 1er coup.", starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int SommeIntervalle(int debut, int fin) {\n            int s = 0;\n            for (int i = debut; i < fin; i++) s += i;\n            return s;\n        }\n    }\n}", tests:[{label:"[3..6] -> 18", callMain:false, assert:"return SommeIntervalle(3,6)===18 && SommeIntervalle(5,5)===5;"}]},
  {id:"i_5_9", sector:5, code:"5.9", title:"Nombre Premier", kind:"normal", biome:"citadel", cardId:"i_s5", docId:"imp_loops", objective:"Complète 'static bool EstPremier(int n)' : retourne true si n >= 2 n'a aucun diviseur entre 2 et n - 1.", hint:"Si n < 2 return false; boucle for (int i = 2; i * i <= n; i++) if (n % i == 0) return false;", shinyRule:"Gérer n <= 1.", starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static bool EstPremier(int n) {\n            return false;\n        }\n    }\n}", tests:[{label:"2,7,13->true; 1,9,15->false", callMain:false, assert:"return EstPremier(2)===true && EstPremier(7)===true && EstPremier(13)===true && EstPremier(1)===false && EstPremier(9)===false && EstPremier(15)===false;"}]},
  {id:"i_5_10", sector:5, code:"5.10", title:"[BOSS SECTEUR 5] Suite de Fibonacci", kind:"boss", biome:"citadel", cardId:"i_s5", docId:"imp_loops", objective:"Complète 'static int Fibo(int n)' qui retourne le n-ième terme de Fibonacci (Fibo(0)=0, Fibo(1)=1, Fibo(6)=8, Fibo(8)=21).", hint:"Utilise int a = 0, b = 1; puis boucle for.", shinyRule:"Version itérative sans erreur.", starter:"using System;\nnamespace Citadelle {\n    class Program {\n        static int Fibo(int n) {\n            return 0;\n        }\n    }\n}", tests:[{label:"F0=0, F1=1, F6=8, F8=21", callMain:false, assert:"return Fibo(0)===0 && Fibo(1)===1 && Fibo(6)===8 && Fibo(8)===21;"}]},

  // ================= SECTEUR 6 : TABLEAUX 1D =================
  {
    id:'i_6_1', sector:6, code:'6.1', title:'Somme d\'un Tableau', kind:'normal', biome:'ocean', cardId:'i_s6', docId:'imp_arr1d',
    objective:"Complète 'static int SommeTab(int[] tab)' pour retourner la somme de tous les éléments du tableau.",
    hint:"Parcours de i = 0 à i < tab.Length.",
    shinyRule:"Utiliser tab.Length.",
    starter:"using System;\nnamespace Ocean {\n    class Program {\n        static int SommeTab(int[] tab) {\n            int s = 0;\n            return s;\n        }\n    }\n}",
    mustHave:[{ re:/\.Length\b/, msg:"Utilise .Length pour connaître la taille du tableau.", docId:'imp_arr1d' }],
    tests:[
      { label:"[2, 5, 8] -> 15", callMain:false, assert:"return SommeTab([2,5,8])===15;" },
      { label:"[-3, 10, 4] -> 11", callMain:false, assert:"return SommeTab([-3,10,4])===11;" }
    ]
  },
  {
    id:'i_6_2', sector:6, code:'6.2', title:'Pic Sonar (Maximum)', kind:'normal', biome:'ocean', cardId:'i_s6', docId:'imp_arr1d',
    objective:"Complète 'static int TrouverMax(int[] tab)' qui retourne la plus grande valeur du tableau (attention aux nombres négatifs !).",
    hint:"Initialise max = tab[0] (et NON 0 !).",
    shinyRule:"Initialiser avec tab[0] pour gérer les tableaux négatifs.",
    starter:"using System;\nnamespace Ocean {\n    class Program {\n        static int TrouverMax(int[] tab) {\n            return 0;\n        }\n    }\n}",
    tests:[
      { label:"[4, 19, 7] -> 19", callMain:false, assert:"return TrouverMax([4,19,7])===19;" },
      { label:"[-10, -2, -50] -> -2", callMain:false, assert:"return TrouverMax([-10,-2,-50])===-2;" }
    ]
  },
  {
    id:'i_6_3', sector:6, code:'6.3', title:'[DEBUG] Hors des Bornes', kind:'debug', biome:'ocean', cardId:'i_s6', docId:'imp_arr1d',
    objective:"Ce parcours plante à la fin du tableau (IndexOutOfRange). Corrige la borne de la boucle pour compter les valeurs > 10.",
    hint:"Remplace <= par <.",
    shinyRule:"Corriger la borne du 1er coup.",
    starter:"using System;\nnamespace Ocean {\n    class Program {\n        static int CompterGrands(int[] tab) {\n            int c = 0;\n            for (int i = 0; i <= tab.Length; i++) {\n                if (tab[i] > 10) c++;\n            }\n            return c;\n        }\n    }\n}",
    mustHave:[{ re:/<\s*tab\.Length\b/, msg:"La condition doit être strictement < tab.Length !", docId:'imp_arr1d' }],
    tests:[
      { label:"[5, 12, 20, 10] -> 2", callMain:false, assert:"return CompterGrands([5,12,20,10])===2;" },
      { label:"[11, 15] -> 2", callMain:false, assert:"return CompterGrands([11,15])===2;" }
    ]
  },
  {
    id:'i_6_4', sector:6, code:'6.4', title:'Inverser un Tableau', kind:'normal', biome:'ocean', cardId:'i_s6', docId:'imp_arr1d',
    objective:"Complète 'static int[] Inverser(int[] tab)' qui retourne un NOUVEAU tableau contenant les éléments dans l'ordre inverse.",
    hint:"int[] res = new int[tab.Length]; puis res[i] = tab[tab.Length - 1 - i];",
    shinyRule:"Créer un nouveau tableau avec new int[tab.Length].",
    starter:"using System;\nnamespace Ocean {\n    class Program {\n        static int[] Inverser(int[] tab) {\n            int[] res = new int[tab.Length];\n            return res;\n        }\n    }\n}",
    tests:[
      { label:"[1,2,3,4] -> [4,3,2,1]", callMain:false, assert:"const r=Inverser([1,2,3,4]); return JSON.stringify(r)==='[4,3,2,1]';" },
      { label:"[9,5] -> [5,9]", callMain:false, assert:"const r=Inverser([9,5]); return JSON.stringify(r)==='[5,9]';" }
    ]
  },
  {
    id:'i_6_5', sector:6, code:'6.5', title:'[GARDIEN] Indice du Minimum', kind:'boss', biome:'ocean', cardId:'i_s6', docId:'imp_arr1d',
    objective:"Complète 'static int IndiceMin(int[] tab)' qui retourne l'INDICE (position) du plus petit élément du tableau.",
    hint:"Mémorise int idxMin = 0; et compare tab[i] < tab[idxMin].",
    shinyRule:"Retourner l'indice (et pas la valeur) du 1er coup.",
    starter:"using System;\nnamespace Ocean {\n    class Program {\n        static int IndiceMin(int[] tab) {\n            int idxMin = 0;\n            return idxMin;\n        }\n    }\n}",
    tests:[
      { label:"[8, 3, 9, 5] -> 1", callMain:false, assert:"return IndiceMin([8,3,9,5])===1;" },
      { label:"[4, 2, 1] -> 2", callMain:false, assert:"return IndiceMin([4,2,1])===2;" },
      { label:"[-5, 0, 2] -> 0", callMain:false, assert:"return IndiceMin([-5,0,2])===0;" }
    ]
  },
  {id:"i_6_6", sector:6, code:"6.6", title:"Moyenne d'un Tableau", kind:"normal", biome:"ocean", cardId:"i_s6", docId:"imp_arr1d", objective:"Complète 'static double MoyenneTab(int[] tab)' qui retourne la moyenne réelle (double) des éléments.", hint:"return (double)somme / tab.Length;", shinyRule:"Cast (double) propre.", starter:"using System;\nnamespace Ocean {\n    class Program {\n        static double MoyenneTab(int[] tab) {\n            return 0;\n        }\n    }\n}", tests:[{label:"[5, 2] -> 3.5", callMain:false, assert:"return Math.abs(MoyenneTab([5,2]) - 3.5) < 0.001;"}]},
  {id:"i_6_7", sector:6, code:"6.7", title:"Compter les Occurrences", kind:"normal", biome:"ocean", cardId:"i_s6", docId:"imp_arr1d", objective:"Complète 'static int Compter(int[] tab, int cible)' : compte combien de fois 'cible' apparaît dans tab.", hint:"if (tab[i] == cible) c++;", shinyRule:"Parcours complet avec .Length.", starter:"using System;\nnamespace Ocean {\n    class Program {\n        static int Compter(int[] tab, int cible) {\n            int c = 0;\n            return c;\n        }\n    }\n}", tests:[{label:"3 occurrences de 4", callMain:false, assert:"return Compter([4,1,4,2,4], 4)===3 && Compter([1,2], 9)===0;"}]},
  {id:"i_6_8", sector:6, code:"6.8", title:"Tableau Trié ?", kind:"normal", biome:"ocean", cardId:"i_s6", docId:"imp_arr1d", objective:"Complète 'static bool EstTrie(int[] tab)' : retourne true si les éléments sont rangés par ordre croissant (tab[i] <= tab[i+1]).", hint:"Attention à la borne : for (int i = 0; i < tab.Length - 1; i++).", shinyRule:"Ne pas dépasser tab.Length - 1.", starter:"using System;\nnamespace Ocean {\n    class Program {\n        static bool EstTrie(int[] tab) {\n            return true;\n        }\n    }\n}", tests:[{label:"[1,2,2,5]->true; [1,4,3]->false", callMain:false, assert:"return EstTrie([1,2,2,5])===true && EstTrie([1,4,3])===false;"}]},
  {id:"i_6_9", sector:6, code:"6.9", title:"[DEBUG] Écrasement de Tableau", kind:"debug", biome:"ocean", cardId:"i_s6", docId:"imp_arr1d", objective:"Cette fonction doit retourner un tableau avec tous les éléments multipliés par 2, mais la boucle commence à 1 au lieu de 0 ! Corrige-la.", hint:"Commence à int i = 0.", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace Ocean {\n    class Program {\n        static int[] DoublerTab(int[] tab) {\n            int[] res = new int[tab.Length];\n            for (int i = 1; i < tab.Length; i++) res[i] = tab[i] * 2;\n            return res;\n        }\n    }\n}", tests:[{label:"[3,5,7] -> [6,10,14]", callMain:false, assert:"return JSON.stringify(DoublerTab([3,5,7]))==='[6,10,14]';"}]},
  {id:"i_6_10", sector:6, code:"6.10", title:"[BOSS SECTEUR 6] Recherche Linéaire", kind:"boss", biome:"ocean", cardId:"i_s6", docId:"imp_arr1d", objective:"Complète 'static int ChercherIndice(int[] tab, int val)' : retourne le PREMIER indice où val apparaît, ou -1 si absent.", hint:"Dès que tab[i] == val, fais return i; après la boucle return -1;", shinyRule:"Sortie anticipée propre.", starter:"using System;\nnamespace Ocean {\n    class Program {\n        static int ChercherIndice(int[] tab, int val) {\n            return -1;\n        }\n    }\n}", tests:[{label:"Trouvé à 2, absent -> -1", callMain:false, assert:"return ChercherIndice([10,20,30,20], 30)===2 && ChercherIndice([10,20], 99)===-1;"}]},

  // ================= SECTEUR 7 : TABLEAUX 2D =================
  {
    id:'i_7_1', sector:7, code:'7.1', title:'Somme Matricielle', kind:'normal', biome:'ghost', cardId:'i_s7', docId:'imp_arr2d',
    objective:"Complète 'static int Somme2D(int[,] grille)' en utilisant deux boucles imbriquées avec GetLength(0) et GetLength(1).",
    hint:"for (int i = 0; i < grille.GetLength(0); i++) for (int j = 0; j < grille.GetLength(1); j++) total += grille[i, j];",
    shinyRule:"Utiliser GetLength(0), GetLength(1) et grille[i, j].",
    starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int Somme2D(int[,] grille) {\n            int total = 0;\n            return total;\n        }\n    }\n}",
    mustHave:[{ re:/GetLength\s*\(\s*0\s*\)/, msg:"Utilise grille.GetLength(0) pour les lignes.", docId:'imp_arr2d' },{ re:/GetLength\s*\(\s*1\s*\)/, msg:"Utilise grille.GetLength(1) pour les colonnes.", docId:'imp_arr2d' }],
    tests:[
      { label:"Matrice 2x3 -> 21", callMain:false, assert:"return Somme2D(__wrap2D([[1,2,3],[4,5,6]]))===21;" },
      { label:"Matrice 2x2 -> 10", callMain:false, assert:"return Somme2D(__wrap2D([[5,2],[1,2]]))===10;" }
    ]
  },
  {
    id:'i_7_2', sector:7, code:'7.2', title:'Détecteur de Mines 2D', kind:'normal', biome:'ghost', cardId:'i_s7', docId:'imp_arr2d',
    objective:"Sur un radar 'int[,] carte', les mines valent 1 et le vide vaut 0. Complète 'static int CompterMines(int[,] carte)'.",
    hint:"Incrémente un compteur quand carte[i, j] == 1.",
    shinyRule:"Parcours complet avec GetLength(0) et GetLength(1).",
    starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int CompterMines(int[,] carte) {\n            int mines = 0;\n            return mines;\n        }\n    }\n}",
    tests:[
      { label:"3 mines sur 3x3", callMain:false, assert:"return CompterMines(__wrap2D([[1,0,0],[0,1,0],[0,0,1]]))===3;" },
      { label:"2 mines sur 2x3", callMain:false, assert:"return CompterMines(__wrap2D([[1,1,0],[0,0,0]]))===2;" }
    ]
  },
  {
    id:'i_7_3', sector:7, code:'7.3', title:'[DEBUG] Lignes & Colonnes Inversées', kind:'debug', biome:'ghost', cardId:'i_s7', docId:'imp_arr2d',
    objective:"Cette fonction qui additionne une ligne précise échoue sur les matrices rectangulaires (lignes != colonnes). Corrige GetLength !",
    hint:"Pour parcourir les colonnes d'une ligne fixe, la borne est GetLength(1).",
    shinyRule:"Corriger GetLength(0) en GetLength(1).",
    starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int SommeLigne(int[,] m, int ligne) {\n            int s = 0;\n            for (int j = 0; j < m.GetLength(0); j++) {\n                s += m[ligne, j];\n            }\n            return s;\n        }\n    }\n}",
    tests:[
      { label:"Matrice 2x4, ligne 1 -> 26", callMain:false, assert:"return SommeLigne(__wrap2D([[1,2,3,4],[5,6,7,8]]), 1)===26;" },
      { label:"Matrice 2x4, ligne 0 -> 10", callMain:false, assert:"return SommeLigne(__wrap2D([[1,2,3,4],[5,6,7,8]]), 0)===10;" }
    ]
  },
  {
    id:'i_7_4', sector:7, code:'7.4', title:'Diagonale Principale', kind:'normal', biome:'ghost', cardId:'i_s7', docId:'imp_arr2d',
    objective:"Complète 'static int SommeDiagonale(int[,] carre)' qui additionne les cases de la diagonale principale (m[0,0] + m[1,1] + ...).",
    hint:"Une seule boucle for suffit : s += carre[i, i];",
    shinyRule:"Utiliser une seule boucle (complexité O(n)).",
    starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int SommeDiagonale(int[,] carre) {\n            int s = 0;\n            return s;\n        }\n    }\n}",
    tests:[
      { label:"3x3 diag -> 15", callMain:false, assert:"return SommeDiagonale(__wrap2D([[5,1,2],[3,4,8],[9,0,6]]))===15;" },
      { label:"2x2 diag -> 11", callMain:false, assert:"return SommeDiagonale(__wrap2D([[10,2],[3,1]]))===11;" }
    ]
  },
  {
    id:'i_7_5', sector:7, code:'7.5', title:'[GARDIEN] Point le Plus Chaud', kind:'boss', biome:'ghost', cardId:'i_s7', docId:'imp_arr2d',
    objective:"Complète 'static int MaxGrille(int[,] m)' qui retourne la valeur maximale de toute la matrice 2D.",
    hint:"Initialise max = m[0, 0] puis parcours avec deux boucles.",
    shinyRule:"Initialiser avec m[0, 0] et réussir du 1er coup.",
    starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int MaxGrille(int[,] m) {\n            int max = m[0, 0];\n            return max;\n        }\n    }\n}",
    tests:[
      { label:"Matrice positive -> 99", callMain:false, assert:"return MaxGrille(__wrap2D([[10,42],[99,5]]))===99;" },
      { label:"Matrice négative -> -3", callMain:false, assert:"return MaxGrille(__wrap2D([[-10,-3],[-50,-8]]))===-3;" }
    ]
  },
  {id:"i_7_6", sector:7, code:"7.6", title:"Somme d'une Colonne", kind:"normal", biome:"ghost", cardId:"i_s7", docId:"imp_arr2d", objective:"Complète 'static int SommeColonne(int[,] m, int col)' qui additionne toutes les cases de la colonne 'col'.", hint:"Parcours i de 0 à m.GetLength(0) et additionne m[i, col].", shinyRule:"Utiliser GetLength(0).", starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int SommeColonne(int[,] m, int col) {\n            int s = 0;\n            return s;\n        }\n    }\n}", mustHave:[{re:/GetLength\s*\(\s*0\s*\)/, msg:"Utilise m.GetLength(0).", docId:"imp_arr2d"}], tests:[{label:"Col 1 de 3x2 -> 2+4+6=12", callMain:false, assert:"return SommeColonne(__wrap2D([[1,2],[3,4],[5,6]]), 1)===12;"}]},
  {id:"i_7_7", sector:7, code:"7.7", title:"Compter les Zéros 2D", kind:"normal", biome:"ghost", cardId:"i_s7", docId:"imp_arr2d", objective:"Complète 'static int CompterZeros(int[,] m)' qui compte le nombre de cases égales à 0 dans la matrice.", hint:"Double boucle avec GetLength(0) et GetLength(1).", shinyRule:"Double boucle propre.", starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int CompterZeros(int[,] m) {\n            int c = 0;\n            return c;\n        }\n    }\n}", tests:[{label:"3 zéros dans 2x3", callMain:false, assert:"return CompterZeros(__wrap2D([[0,1,0],[2,0,3]]))===3;"}]},
  {id:"i_7_8", sector:7, code:"7.8", title:"Diagonale Inverse", kind:"normal", biome:"ghost", cardId:"i_s7", docId:"imp_arr2d", objective:"Complète 'static int SommeDiagInverse(int[,] carre)' : additionne les cases de la diagonale haut-droite vers bas-gauche (carre[i, n - 1 - i]).", hint:"int n = carre.GetLength(0); s += carre[i, n - 1 - i];", shinyRule:"Une seule boucle O(n).", starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int SommeDiagInverse(int[,] carre) {\n            int s = 0;\n            return s;\n        }\n    }\n}", tests:[{label:"3x3 diag inverse -> 12", callMain:false, assert:"return SommeDiagInverse(__wrap2D([[1,2,3],[4,5,6],[4,8,9]]))===12;"}]},
  {id:"i_7_9", sector:7, code:"7.9", title:"[DEBUG] Indices [j, i] Inversés", kind:"debug", biome:"ghost", cardId:"i_s7", docId:"imp_arr2d", objective:"Cette fonction plante sur une matrice 2x4 car elle écrit m[j, i] au lieu de m[i, j]. Corrige-la pour compter les nombres pairs !", hint:"Remplace m[j, i] par m[i, j].", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int CompterPairs2D(int[,] m) {\n            int c = 0;\n            for (int i = 0; i < m.GetLength(0); i++)\n                for (int j = 0; j < m.GetLength(1); j++)\n                    if (m[j, i] % 2 == 0) c++;\n            return c;\n        }\n    }\n}", tests:[{label:"2x4 -> 4 pairs", callMain:false, assert:"return CompterPairs2D(__wrap2D([[1,2,3,4],[5,6,7,8]]))===4;"}]},
  {id:"i_7_10", sector:7, code:"7.10", title:"[BOSS SECTEUR 7] Ligne Maximale", kind:"boss", biome:"ghost", cardId:"i_s7", docId:"imp_arr2d", objective:"Complète 'static int IndiceLigneMax(int[,] m)' qui retourne l'indice de la ligne ayant la plus grande somme.", hint:"Calcule la somme de chaque ligne i et garde l'indice de la meilleure somme.", shinyRule:"Initialiser avec la somme de la ligne 0.", starter:"using System;\nnamespace Fantome {\n    class Program {\n        static int IndiceLigneMax(int[,] m) {\n            int bestIdx = 0;\n            return bestIdx;\n        }\n    }\n}", tests:[{label:"Ligne 2 gagne (20 > 6 et 12)", callMain:false, assert:"return IndiceLigneMax(__wrap2D([[1,2,3],[4,4,4],[10,5,5]]))===2;"}]},

  // ================= SECTEUR 8 : STRUCTURES (STRUCT) =================
  {
    id:'i_8_1', sector:8, code:'8.1', title:'Créer une struct Module', kind:'normal', biome:'glacier', cardId:'i_s8', docId:'imp_struct',
    objective:"Déclare une 'struct Module' avec 2 champs public : 'string Nom;' et 'int Poids;'. Puis dans CreerModule(), retourne un Module avec Nom=\"Radar\" et Poids=12.",
    hint:"struct Module { public string Nom; public int Poids; }",
    shinyRule:"Déclarer les champs en public dans la struct.",
    starter:"using System;\nnamespace Glaciers {\n    // Déclare struct Module ici\n    \n    class Program {\n        static Module CreerModule() {\n            Module m;\n            m.Nom = \"Radar\";\n            m.Poids = 12;\n            return m;\n        }\n    }\n}",
    mustHave:[{ re:/\bstruct\s+Module\b/, msg:"Déclare 'struct Module'.", docId:'imp_struct' }],
    tests:[{ label:"Nom='Radar', Poids=12", callMain:false, assert:"const m=CreerModule(); return m && m.Nom==='Radar' && m.Poids===12;" }]
  },
  {
    id:'i_8_2', sector:8, code:'8.2', title:'Struct Coordonnee', kind:'normal', biome:'glacier', cardId:'i_s8', docId:'imp_struct',
    objective:"Utilise la struct Point fournie pour compléter 'static int DistanceManhattan(Point a, Point b)' : |a.X - b.X| + |a.Y - b.Y|.",
    hint:"Utilise Math.Abs(a.X - b.X) + Math.Abs(a.Y - b.Y).",
    shinyRule:"Utiliser Math.Abs proprement.",
    starter:"using System;\nnamespace Glaciers {\n    struct Point { public int X; public int Y; }\n    class Program {\n        static int DistanceManhattan(Point a, Point b) {\n            return 0;\n        }\n    }\n}",
    tests:[
      { label:"(1,2) à (4,6) -> 7", callMain:false, assert:"return DistanceManhattan(new Point(1,2), new Point(4,6))===7;" },
      { label:"(5,1) à (2,5) -> 7", callMain:false, assert:"return DistanceManhattan(new Point(5,1), new Point(2,5))===7;" }
    ]
  },
  {
    id:'i_8_3', sector:8, code:'8.3', title:'[DEBUG] Champs Privés dans Struct', kind:'debug', biome:'glacier', cardId:'i_s8', docId:'imp_struct',
    objective:"Dans cette struct Batterie, les champs ne sont pas public ! Rends-les public et retourne la charge totale de deux batteries.",
    hint:"Ajoute le mot-clé public devant chaque champ de la struct.",
    shinyRule:"Rendre les champs public du 1er coup.",
    starter:"using System;\nnamespace Glaciers {\n    struct Batterie {\n        int Charge;\n        bool Active;\n    }\n    class Program {\n        static int TotalCharge(Batterie a, Batterie b) {\n            return a.Charge + b.Charge;\n        }\n    }\n}",
    mustHave:[{ re:/public\s+int\s+Charge/, msg:"Le champ Charge doit être public !", docId:'imp_struct' },{ re:/public\s+bool\s+Active/, msg:"Le champ Active doit être public !", docId:'imp_struct' }],
    tests:[{ label:"30 + 45 == 75", callMain:false, assert:"return TotalCharge(new Batterie(30,true), new Batterie(45,true))===75;" }]
  },
  {
    id:'i_8_4', sector:8, code:'8.4', title:'Tableau de Structs', kind:'normal', biome:'glacier', cardId:'i_s8', docId:'imp_struct',
    objective:"Complète 'static int PoidsActifs(Module[] liste)' : additionne le Poids de tous les modules dont le champ Actif vaut true.",
    hint:"if (liste[i].Actif) total += liste[i].Poids;",
    shinyRule:"Parcourir le tableau de structs proprement.",
    starter:"using System;\nnamespace Glaciers {\n    struct Module { public string Nom; public int Poids; public bool Actif; }\n    class Program {\n        static int PoidsActifs(Module[] liste) {\n            int total = 0;\n            return total;\n        }\n    }\n}",
    tests:[
      { label:"2 actifs (10+25), 1 inactif (50) -> 35", callMain:false, assert:"return PoidsActifs([new Module('A',10,true), new Module('B',50,false), new Module('C',25,true)])===35;" }
    ]
  },
  {
    id:'i_8_5', sector:8, code:'8.5', title:'[GARDIEN] Vaisseau le Plus Rapide', kind:'boss', biome:'glacier', cardId:'i_s8', docId:'imp_struct',
    objective:"Complète 'static string PlusRapide(Vaisseau[] flotte)' qui retourne le Nom du vaisseau ayant la plus grande Vitesse.",
    hint:"Garde l'indice ou la struct best = flotte[0]; puis compare flotte[i].Vitesse > best.Vitesse.",
    shinyRule:"Réussir du 1er coup.",
    starter:"using System;\nnamespace Glaciers {\n    struct Vaisseau { public string Nom; public int Vitesse; }\n    class Program {\n        static string PlusRapide(Vaisseau[] flotte) {\n            return \"\";\n        }\n    }\n}",
    tests:[
      { label:"[Cargo 40, Faucon 120, Sonde 80] -> Faucon", callMain:false, assert:"return PlusRapide([new Vaisseau('Cargo',40), new Vaisseau('Faucon',120), new Vaisseau('Sonde',80)])==='Faucon';" }
    ]
  },
  {id:"i_8_6", sector:8, code:"8.6", title:"Struct Rect & Aire", kind:"normal", biome:"glacier", cardId:"i_s8", docId:"imp_struct", objective:"Déclare 'struct Rect { public int W; public int H; }' et complète 'static int AireRect(Rect r)' retournant r.W * r.H.", hint:"struct Rect { public int W; public int H; }", shinyRule:"Struct propre du 1er coup.", starter:"using System;\nnamespace Glaciers {\n    // Déclare struct Rect ici\n    class Program {\n        static int AireRect(Rect r) {\n            return 0;\n        }\n    }\n}", mustHave:[{re:/\bstruct\s+Rect\b/, msg:"Déclare struct Rect.", docId:"imp_struct"}], tests:[{label:"4x7 == 28", callMain:false, assert:"return AireRect(new Rect(4,7))===28;"}]},
  {id:"i_8_7", sector:8, code:"8.7", title:"Compter Éléments Struct", kind:"normal", biome:"glacier", cardId:"i_s8", docId:"imp_struct", objective:"Complète 'static int CompterReussis(Eleve[] classe)' qui compte les élèves ayant Note >= 10.", hint:"if (classe[i].Note >= 10) c++;", shinyRule:"Parcours propre du tableau de structs.", starter:"using System;\nnamespace Glaciers {\n    struct Eleve { public string Nom; public int Note; }\n    class Program {\n        static int CompterReussis(Eleve[] classe) {\n            int c = 0;\n            return c;\n        }\n    }\n}", tests:[{label:"2 réussis sur 3", callMain:false, assert:"return CompterReussis([new Eleve('A',12), new Eleve('B',8), new Eleve('C',10)])===2;"}]},
  {id:"i_8_8", sector:8, code:"8.8", title:"Moyenne des Notes (Struct)", kind:"normal", biome:"glacier", cardId:"i_s8", docId:"imp_struct", objective:"Complète 'static double MoyenneClasse(Eleve[] tab)' retournant la moyenne réelle des champs Note.", hint:"N'oublie pas (double)somme / tab.Length.", shinyRule:"Cast (double) propre.", starter:"using System;\nnamespace Glaciers {\n    struct Eleve { public string Nom; public int Note; }\n    class Program {\n        static double MoyenneClasse(Eleve[] tab) {\n            return 0;\n        }\n    }\n}", tests:[{label:"[12, 15] -> 13.5", callMain:false, assert:"return Math.abs(MoyenneClasse([new Eleve('A',12), new Eleve('B',15)]) - 13.5) < 0.001;"}]},
  {id:"i_8_9", sector:8, code:"8.9", title:"[DEBUG] Struct Copie par Valeur", kind:"debug", biome:"glacier", cardId:"i_s8", docId:"imp_struct", objective:"Cette fonction crée une copie d'un Point et décale X de dx, Y de dy, mais retourne le Point original non modifié ! Corrige le return.", hint:"Retourne 'p2' (le point décalé) et non 'p'.", shinyRule:"Comprendre la copie par valeur des structs.", starter:"using System;\nnamespace Glaciers {\n    struct Point { public int X; public int Y; }\n    class Program {\n        static Point Translater(Point p, int dx, int dy) {\n            Point p2 = p;\n            p2.X += dx;\n            p2.Y += dy;\n            return p;\n        }\n    }\n}", tests:[{label:"(2,3)+(4,-1)->(6,2)", callMain:false, assert:"const r=Translater(new Point(2,3), 4, -1); return r.X===6 && r.Y===2;"}]},
  {id:"i_8_10", sector:8, code:"8.10", title:"[BOSS SECTEUR 8] Produit le Plus Cher", kind:"boss", biome:"glacier", cardId:"i_s8", docId:"imp_struct", objective:"Complète 'static string PlusCherEnStock(Produit[] stock)' : retourne le Nom du produit ayant Stock > 0 avec le plus grand Prix (ou \"AUCUN\" si aucun en stock).", hint:"Filtre d'abord sur Stock > 0, puis cherche le Prix maximum.", shinyRule:"Gérer le cas où rien n'est en stock.", starter:"using System;\nnamespace Glaciers {\n    struct Produit { public string Nom; public double Prix; public int Stock; }\n    class Program {\n        static string PlusCherEnStock(Produit[] stock) {\n            return \"AUCUN\";\n        }\n    }\n}", tests:[{label:"Laser (90) bat Radar (50), Hyper (500) épuisé", callMain:false, assert:"return PlusCherEnStock([new Produit('Radar',50,2), new Produit('Hyper',500,0), new Produit('Laser',90,1)])==='Laser' && PlusCherEnStock([new Produit('X',10,0)])==='AUCUN';"}]},

  // ================= SECTEUR 9 : PROCÉDURES, FONCTIONS, REF & OUT =================
  {
    id:'i_9_1', sector:9, code:'9.1', title:'Procédure (static void)', kind:'normal', biome:'fleet', cardId:'i_s9', docId:'imp_func',
    objective:"Écris une procédure 'static void AfficherAlerte(string zone, int niveau)' qui affiche exactement \"[NIV \" + niveau + \"] \" + zone, puis appelle-la dans Main avec (\"MOTEUR\", 3).",
    hint:"static void AfficherAlerte(string zone, int niveau) { Console.WriteLine(...); }",
    shinyRule:"Utiliser static void + appel dans Main().",
    starter:"using System;\nnamespace Flotte {\n    class Program {\n        // Écris AfficherAlerte ici\n        static void Main() {\n            // Appelle AfficherAlerte(\"MOTEUR\", 3);\n        }\n    }\n}",
    mustHave:[{ re:/static\s+void\s+AfficherAlerte\b/, msg:"Déclare 'static void AfficherAlerte(...)'.", docId:'imp_func' }],
    tests:[{ label:"Sortie [NIV 3] MOTEUR", assert:"return __lines.join('').trim()==='[NIV 3] MOTEUR';" }]
  },
  {
    id:'i_9_2', sector:9, code:'9.2', title:'Fonction avec Return', kind:'normal', biome:'fleet', cardId:'i_s9', docId:'imp_func',
    objective:"Écris la fonction 'static int CalculerDegats(int force, int armure)' qui retourne force - armure, mais jamais moins de 0.",
    hint:"int d = force - armure; return d < 0 ? 0 : d;",
    shinyRule:"Gérer le plancher à 0 du 1er coup.",
    starter:"using System;\nnamespace Flotte {\n    class Program {\n        static int CalculerDegats(int force, int armure) {\n            return 0;\n        }\n    }\n}",
    tests:[
      { label:"force 25, armure 10 -> 15", callMain:false, assert:"return CalculerDegats(25, 10)===15;" },
      { label:"force 5, armure 20 -> 0", callMain:false, assert:"return CalculerDegats(5, 20)===0;" }
    ]
  },
  {
    id:'i_9_3', sector:9, code:'9.3', title:'[DEBUG] Chemin sans Return', kind:'debug', biome:'fleet', cardId:'i_s9', docId:'imp_func',
    objective:"Cette fonction oublie de retourner une valeur quand n == 0. Corrige-la pour retourner \"POSITIF\", \"NEGATIF\" ou \"ZERO\".",
    hint:"Ajoute un cas else qui retourne \"ZERO\".",
    shinyRule:"Couvrir les 3 chemins de return.",
    starter:"using System;\nnamespace Flotte {\n    class Program {\n        static string Signe(int n) {\n            if (n > 0) return \"POSITIF\";\n            if (n < 0) return \"NEGATIF\";\n        }\n    }\n}",
    tests:[
      { label:"5 -> POSITIF", callMain:false, assert:"return Signe(5)==='POSITIF';" },
      { label:"-3 -> NEGATIF", callMain:false, assert:"return Signe(-3)==='NEGATIF';" },
      { label:"0 -> ZERO", callMain:false, assert:"return Signe(0)==='ZERO';" }
    ]
  },
  {
    id:'i_9_4', sector:9, code:'9.4', title:'Passage par Référence (ref)', kind:'normal', biome:'fleet', cardId:'i_s9', docId:'imp_refout',
    objective:"Complète la procédure 'static void Recharger(ref int energie, int bonus)' pour ajouter bonus à energie (plafonné à 100). Dans Main, déclare int e = 70; appelle Recharger(ref e, 50); et affiche e.",
    hint:"N'oublie pas 'ref' dans la signature ET dans l'appel : Recharger(ref e, 50);",
    shinyRule:"Utiliser ref correctement à la déclaration et à l'appel.",
    starter:"using System;\nnamespace Flotte {\n    class Program {\n        static void Recharger(ref int energie, int bonus) {\n            // Modifie energie ici (max 100)\n        }\n        static void Main() {\n            int e = 70;\n            // Appelle Recharger(ref e, 50);\n            Console.WriteLine(e);\n        }\n    }\n}",
    mustHave:[{ re:/ref\s+int\s+energie/, msg:"La signature doit utiliser 'ref int energie'.", docId:'imp_refout' },{ re:/Recharger\s*\(\s*ref\s+e/, msg:"L'appel doit utiliser 'Recharger(ref e, ...)'.", docId:'imp_refout' }],
    tests:[
      { label:"Main affiche 100", assert:"return __lines.join('').trim()==='100';" },
      { label:"Recharger(ref 20, 35) -> 55", callMain:false, assert:"let x={v:20}; Recharger(x, 35); return x.v===55;" }
    ]
  },
  {
    id:'i_9_5', sector:9, code:'9.5', title:'[GARDIEN] Paramètres de Sortie (out)', kind:'boss', biome:'fleet', cardId:'i_s9', docId:'imp_refout',
    objective:"Complète 'static void Bornes(int[] tab, out int min, out int max)' qui affecte à min et max les valeurs extrêmes de tab.",
    hint:"Assigne min = tab[0]; max = tab[0]; puis mets à jour dans une boucle.",
    shinyRule:"Utiliser out int min, out int max sans erreur.",
    starter:"using System;\nnamespace Flotte {\n    class Program {\n        static void Bornes(int[] tab, out int min, out int max) {\n            min = tab[0];\n            max = tab[0];\n            // Complète la boucle ici\n        }\n    }\n}",
    mustHave:[{ re:/out\s+int\s+min/, msg:"Conserve 'out int min'.", docId:'imp_refout' },{ re:/out\s+int\s+max/, msg:"Conserve 'out int max'.", docId:'imp_refout' }],
    tests:[
      { label:"[4, 15, -2, 9] -> min=-2, max=15", callMain:false, assert:"let a={v:0},b={v:0}; Bornes([4,15,-2,9], a, b); return a.v===-2 && b.v===15;" },
      { label:"[7, 7, 7] -> min=7, max=7", callMain:false, assert:"let a={v:0},b={v:0}; Bornes([7,7,7], a, b); return a.v===7 && b.v===7;" }
    ]
  },
  {id:"i_9_6", sector:9, code:"9.6", title:"Clamper avec ref", kind:"normal", biome:"fleet", cardId:"i_s9", docId:"imp_refout", objective:"Écris 'static void Clamper(ref int val, int min, int max)' qui ramène val à min si val < min, et à max si val > max.", hint:"if (val < min) val = min; else if (val > max) val = max;", shinyRule:"Utiliser ref int val.", starter:"using System;\nnamespace Flotte {\n    class Program {\n        static void Clamper(ref int val, int min, int max) {\n            \n        }\n    }\n}", mustHave:[{re:/ref\s+int\s+val/, msg:"Conserve ref int val.", docId:"imp_refout"}], tests:[{label:"-5->0, 150->100, 42->42", callMain:false, assert:"let a={v:-5},b={v:150},c={v:42}; Clamper(a,0,100); Clamper(b,0,100); Clamper(c,0,100); return a.v===0 && b.v===100 && c.v===42;"}]},
  {id:"i_9_7", sector:9, code:"9.7", title:"Division Euclidienne (out)", kind:"normal", biome:"fleet", cardId:"i_s9", docId:"imp_refout", objective:"Complète 'static void Diviser(int a, int b, out int quotient, out int reste)' pour calculer a / b et a % b.", hint:"quotient = a / b; reste = a % b;", shinyRule:"Affecter les deux paramètres out.", starter:"using System;\nnamespace Flotte {\n    class Program {\n        static void Diviser(int a, int b, out int quotient, out int reste) {\n            quotient = 0;\n            reste = 0;\n        }\n    }\n}", mustHave:[{re:/out\s+int\s+quotient/, msg:"Conserve out int quotient.", docId:"imp_refout"}, {re:/out\s+int\s+reste/, msg:"Conserve out int reste.", docId:"imp_refout"}], tests:[{label:"17 / 5 -> q=3, r=2", callMain:false, assert:"let q={v:0},r={v:0}; Diviser(17,5,q,r); return q.v===3 && r.v===2;"}]},
  {id:"i_9_8", sector:9, code:"9.8", title:"Appeler une Fonction dans une Autre", kind:"normal", biome:"fleet", cardId:"i_s9", docId:"imp_func", objective:"Utilise la fonction Carre(int x) fournie pour écrire 'static int SommeCarres(int a, int b)' retournant Carre(a) + Carre(b).", hint:"return Carre(a) + Carre(b);", shinyRule:"Réutiliser Carre(a) + Carre(b).", starter:"using System;\nnamespace Flotte {\n    class Program {\n        static int Carre(int x) { return x * x; }\n        static int SommeCarres(int a, int b) {\n            return 0;\n        }\n    }\n}", mustHave:[{re:/Carre\s*\(/, msg:"Appelle la fonction Carre(...) !", docId:"imp_func"}], tests:[{label:"3^2 + 4^2 == 25", callMain:false, assert:"return SommeCarres(3,4)===25;"}]},
  {id:"i_9_9", sector:9, code:"9.9", title:"[DEBUG] Oubli de ref à l'Appel", kind:"debug", biome:"fleet", cardId:"i_s9", docId:"imp_refout", objective:"Dans Main(), l'appel à Doubler(x) oublie le mot-clé 'ref' ! Corrige-le pour afficher 40.", hint:"Écris Doubler(ref x);", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace Flotte {\n    class Program {\n        static void Doubler(ref int n) { n = n * 2; }\n        static void Main() {\n            int x = 20;\n            Doubler(x);\n            Console.WriteLine(x);\n        }\n    }\n}", mustHave:[{re:/Doubler\s*\(\s*ref\s+x\s*\)/, msg:"Écris 'Doubler(ref x);' !", docId:"imp_refout"}], tests:[{label:"Affiche 40", assert:"return __lines.join('').trim()==='40';"}]},
  {id:"i_9_10", sector:9, code:"9.10", title:"[BOSS SECTEUR 9] Stats Tableau (out)", kind:"boss", biome:"fleet", cardId:"i_s9", docId:"imp_refout", objective:"Complète 'static void Stats(int[] tab, out int somme, out double moyenne)' qui calcule la somme et la moyenne réelle du tableau.", hint:"Calcule somme dans une boucle, puis moyenne = (double)somme / tab.Length;", shinyRule:"Combine boucle, cast double et 2 out.", starter:"using System;\nnamespace Flotte {\n    class Program {\n        static void Stats(int[] tab, out int somme, out double moyenne) {\n            somme = 0;\n            moyenne = 0;\n        }\n    }\n}", mustHave:[{re:/out\s+int\s+somme/, msg:"Conserve out int somme.", docId:"imp_refout"}, {re:/out\s+double\s+moyenne/, msg:"Conserve out double moyenne.", docId:"imp_refout"}], tests:[{label:"[3, 4] -> somme=7, moy=3.5", callMain:false, assert:"let s={v:0},m={v:0}; Stats([3,4], s, m); return s.v===7 && Math.abs(m.v-3.5)<0.001;"}]},

  // ================= SECTEUR 10 : CITADELLE NOIRE (SYNTHÈSE) =================
  {
    id:'i_10_1', sector:10, code:'10.1', title:'Phase 1 : Grille Bouclier 2D', kind:'normal', biome:'boss', cardId:'i_s10', docId:'imp_arr2d',
    objective:"Complète 'static int CompterFailles(int[,] bouclier, int seuil)' : compte les cases strictement inférieures à seuil.",
    hint:"Double boucle avec GetLength(0) et GetLength(1).",
    shinyRule:"Zéro erreur sur la matrice.",
    starter:"using System;\nnamespace CitadelleNoire {\n    class Program {\n        static int CompterFailles(int[,] bouclier, int seuil) {\n            int c = 0;\n            return c;\n        }\n    }\n}",
    tests:[{ label:"seuil 50 -> 3 failles", callMain:false, assert:"return CompterFailles(__wrap2D([[80,20],[49,50],[10,90]]), 50)===3;" }]
  },
  {
    id:'i_10_2', sector:10, code:'10.2', title:'Phase 2 : Noyaux Critiques (Struct)', kind:'normal', biome:'boss', cardId:'i_s10', docId:'imp_struct',
    objective:"Complète 'static int CompterCritiques(Noyau[] tab)' : compte les noyaux dont Actif == true ET (Temp > 80 OU Integrite < 20).",
    hint:"Condition composée : tab[i].Actif && (tab[i].Temp > 80 || tab[i].Integrite < 20).",
    shinyRule:"Combiner struct + boucle + condition composée.",
    starter:"using System;\nnamespace CitadelleNoire {\n    struct Noyau { public bool Actif; public int Temp; public int Integrite; }\n    class Program {\n        static int CompterCritiques(Noyau[] tab) {\n            int c = 0;\n            return c;\n        }\n    }\n}",
    tests:[{ label:"2 noyaux critiques", callMain:false, assert:"return CompterCritiques([new Noyau(true,90,50), new Noyau(false,99,5), new Noyau(true,40,10), new Noyau(true,50,80)])===2;" }]
  },
  {
    id:'i_10_3', sector:10, code:'10.3', title:'[DEBUG] Verrou de Kryx', kind:'debug', biome:'boss', cardId:'i_s10', docId:'imp_refout',
    objective:"Ce script de désamorçage contient 2 bugs (mot-clé ref manquant + borne de boucle <=). Corrige-le pour que PuissanceTotale réduise energie de chaque valeur du tableau.",
    hint:"Ajoute ref dans la signature et corrige i < couts.Length.",
    shinyRule:"Corriger les deux bugs du 1er coup.",
    starter:"using System;\nnamespace CitadelleNoire {\n    class Program {\n        static void Drainer(int energie, int[] couts) {\n            for (int i = 0; i <= couts.Length; i++) {\n                energie -= couts[i];\n            }\n        }\n    }\n}",
    mustHave:[{ re:/ref\s+int\s+energie/, msg:"Il manque 'ref' devant int energie !", docId:'imp_refout' }],
    tests:[{ label:"100 - [10,25,15] -> 50", callMain:false, assert:"let e={v:100}; Drainer(e, [10,25,15]); return e.v===50;" }]
  },
  {
    id:'i_10_4', sector:10, code:'10.4', title:'Phase 4 : Séquence Switch', kind:'normal', biome:'boss', cardId:'i_s10', docId:'imp_if',
    objective:"Complète 'static int ScoreSequence(char[] ordres)' : 'A' vaut +10, 'B' vaut +25, 'X' vaut -15, autre vaut 0.",
    hint:"Parcours ordres avec une boucle + switch (ordres[i]).",
    shinyRule:"Utiliser switch dans la boucle.",
    starter:"using System;\nnamespace CitadelleNoire {\n    class Program {\n        static int ScoreSequence(char[] ordres) {\n            int s = 0;\n            return s;\n        }\n    }\n}",
    shinyCheck:[{ re:/\bswitch\s*\(/, msg:"Utilise un switch pour un code plus clair.", docId:'imp_if' }],
    tests:[{ label:"['A','B','X','B'] -> 45", callMain:false, assert:"return ScoreSequence(['A','B','X','B'])===45;" }]
  },
  {
    id:'i_10_5', sector:10, code:'10.5', title:'[BOSS FINAL] Libérer Lyra', kind:'boss', biome:'boss', cardId:'i_s10', docId:'imp_func',
    objective:"Complète 'static void LibererLyra(int[,] grille, out int total, out bool succes)' :\n- total = somme des cases > 0 de grille\n- succes = true si total >= 50, sinon false.",
    hint:"Double boucle 2D + affectation des deux paramètres out.",
    shinyRule:"Maîtrise totale : 2D + condition + out du 1er coup !",
    starter:"using System;\nnamespace CitadelleNoire {\n    class Program {\n        static void LibererLyra(int[,] grille, out int total, out bool succes) {\n            total = 0;\n            succes = false;\n            // Ton code ici\n        }\n    }\n}",
    mustHave:[{ re:/out\s+int\s+total/, msg:"Conserve 'out int total'.", docId:'imp_refout' },{ re:/out\s+bool\s+succes/, msg:"Conserve 'out bool succes'.", docId:'imp_refout' }],
    tests:[
      { label:"Grille somme positives=60 -> succes=true", callMain:false, assert:"let t={v:0},s={v:false}; LibererLyra(__wrap2D([[20,-5],[40,-10]]), t, s); return t.v===60 && s.v===true;" },
      { label:"Grille somme positives=30 -> succes=false", callMain:false, assert:"let t={v:0},s={v:false}; LibererLyra(__wrap2D([[10,20],[-5,0]]), t, s); return t.v===30 && s.v===false;" }
    ]
  },
  {id:"i_10_6", sector:10, code:"10.6", title:"Phase 6 : Normaliser Capteurs (ref)", kind:"normal", biome:"boss", cardId:"i_s10", docId:"imp_refout", objective:"Complète 'static void FiltrerNegatifs(int[] tab, out int nbCorriges)' : remplace chaque valeur < 0 de tab par 0 et compte le nombre de corrections dans nbCorriges.", hint:"Si tab[i] < 0 { tab[i] = 0; nbCorriges++; }", shinyRule:"Modification en place + paramètre out.", starter:"using System;\nnamespace CitadelleNoire {\n    class Program {\n        static void FiltrerNegatifs(int[] tab, out int nbCorriges) {\n            nbCorriges = 0;\n        }\n    }\n}", tests:[{label:"[-2, 5, -9, 1] -> [0,5,0,1], 2 corrigés", callMain:false, assert:"let t=[-2,5,-9,1], c={v:0}; FiltrerNegatifs(t, c); return JSON.stringify(t)==='[0,5,0,1]' && c.v===2;"}]},
  {id:"i_10_7", sector:10, code:"10.7", title:"Phase 7 : Radar 2D + Switch", kind:"normal", biome:"boss", cardId:"i_s10", docId:"imp_arr2d", objective:"Sur une grille 2D 'int[,] radar' (1=Astéroïde +5pts, 2=Pirate +20pts, autre=0), complète 'static int MenaceTotale(int[,] radar)'.", hint:"Double boucle 2D + switch sur radar[i, j].", shinyRule:"Combine 2D et switch.", starter:"using System;\nnamespace CitadelleNoire {\n    class Program {\n        static int MenaceTotale(int[,] radar) {\n            int total = 0;\n            return total;\n        }\n    }\n}", tests:[{label:"2 astéroïdes + 1 pirate = 30", callMain:false, assert:"return MenaceTotale(__wrap2D([[1,0,2],[0,1,0]]))===30;"}]},
  {id:"i_10_8", sector:10, code:"10.8", title:"Phase 8 : Bilan Escouade (Struct + out)", kind:"normal", biome:"boss", cardId:"i_s10", docId:"imp_struct", objective:"Complète 'static void Bilan(Soldat[] t, out int vivants, out int forceTotale)' : compte ceux avec Pv > 0 et additionne uniquement leur Force.", hint:"if (t[i].Pv > 0) { vivants++; forceTotale += t[i].Force; }", shinyRule:"Combine struct + 2 paramètres out.", starter:"using System;\nnamespace CitadelleNoire {\n    struct Soldat { public int Pv; public int Force; }\n    class Program {\n        static void Bilan(Soldat[] t, out int vivants, out int forceTotale) {\n            vivants = 0;\n            forceTotale = 0;\n        }\n    }\n}", tests:[{label:"2 vivants, force 35", callMain:false, assert:"let v={v:0},f={v:0}; Bilan([new Soldat(10,15), new Soldat(0,99), new Soldat(5,20)], v, f); return v.v===2 && f.v===35;"}]},
  {id:"i_10_9", sector:10, code:"10.9", title:"[DEBUG] Synthèse Sabotée", kind:"debug", biome:"boss", cardId:"i_s10", docId:"imp_arr2d", objective:"Répare les 2 bugs (GetLength(0) au lieu de GetLength(1) sur j, et = au lieu de ==) pour compter les cases égales à 'val'.", hint:"j < m.GetLength(1) et m[i, j] == val.", shinyRule:"Corriger les 2 bugs du 1er coup.", starter:"using System;\nnamespace CitadelleNoire {\n    class Program {\n        static int Compter2D(int[,] m, int val) {\n            int c = 0;\n            for (int i = 0; i < m.GetLength(0); i++) {\n                for (int j = 0; j < m.GetLength(0); j++) {\n                    if (m[i, j] = val) c++;\n                }\n            }\n            return c;\n        }\n    }\n}", tests:[{label:"2x4 -> 3 occurrences de 7", callMain:false, assert:"return Compter2D(__wrap2D([[7,1,7,2],[3,4,5,7]]), 7)===3;"}]},
  {id:"i_10_10", sector:10, code:"10.10", title:"[BOSS ULTIME IMPÉRATIF] Noyau de Kryx", kind:"boss", biome:"boss", cardId:"i_s10", docId:"imp_func", objective:"Complète 'static void AssautFinal(int[,] secteur, ref int energie, out bool victoire)' :\n• Additionne toutes les cases > 0 dans 'degats'.\n• Diminue energie de 10 par case < 0 (piège).\n• victoire = (degats >= 40 && energie > 0).", hint:"Double boucle 2D + mise à jour de ref energie + calcul de out victoire.", shinyRule:"Maîtrise impérative absolue du 1er coup !", starter:"using System;\nnamespace CitadelleNoire {\n    class Program {\n        static void AssautFinal(int[,] secteur, ref int energie, out bool victoire) {\n            int degats = 0;\n            victoire = false;\n        }\n    }\n}", mustHave:[{re:/ref\s+int\s+energie/, msg:"Conserve ref int energie.", docId:"imp_refout"}, {re:/out\s+bool\s+victoire/, msg:"Conserve out bool victoire.", docId:"imp_refout"}], tests:[{label:"Victoire : degats=50, 1 piège (-10), energie 30->20", callMain:false, assert:"let e={v:30},v={v:false}; AssautFinal(__wrap2D([[25,-1],[25,0]]), e, v); return e.v===20 && v.v===true;"}, {label:"Défaite : énergie tombe à 0", callMain:false, assert:"let e={v:20},v={v:false}; AssautFinal(__wrap2D([[50,-1],[-2,0]]), e, v); return e.v===0 && v.v===false;"}]},

  // ================= VOIE ASTRALE IMPÉRATIF (3 DÉFIS) =================
  {
    id:'i_a_1', sector:11, code:'★.1', title:'[ASTRAL] Palindrome', kind:'boss', biome:'astral', cardId:'i_astral', docId:'imp_arr1d',
    objective:"Complète 'static bool EstPalindrome(char[] mot)' : retourne true si le tableau se lit pareil dans les deux sens.",
    hint:"Compare mot[i] et mot[mot.Length - 1 - i] jusqu'à mot.Length / 2.",
    shinyRule:"Réussir sans erreur.",
    starter:"using System;\nnamespace VoieAstrale {\n    class Program {\n        static bool EstPalindrome(char[] mot) {\n            return false;\n        }\n    }\n}",
    tests:[
      { label:"RADAR -> true", callMain:false, assert:"return EstPalindrome(['R','A','D','A','R'])===true;" },
      { label:"COSMO -> false", callMain:false, assert:"return EstPalindrome(['C','O','S','M','O'])===false;" }
    ]
  },
  {
    id:'i_a_2', sector:11, code:'★.2', title:'[ASTRAL] Bordure Matricielle', kind:'boss', biome:'astral', cardId:'i_astral', docId:'imp_arr2d',
    objective:"Complète 'static int SommeBordure(int[,] m)' : additionne uniquement les cases situées sur le bord (ligne 0, dernière ligne, col 0 ou dernière col).",
    hint:"Teste if (i == 0 || i == r - 1 || j == 0 || j == c - 1).",
    shinyRule:"Ne compter chaque coin qu'une seule fois !",
    starter:"using System;\nnamespace VoieAstrale {\n    class Program {\n        static int SommeBordure(int[,] m) {\n            int s = 0;\n            return s;\n        }\n    }\n}",
    tests:[
      { label:"3x3 tous 1 sauf centre 99 -> 8", callMain:false, assert:"return SommeBordure(__wrap2D([[1,1,1],[1,99,1],[1,1,1]]))===8;" }
    ]
  },
  {
    id:'i_a_3', sector:11, code:'★.3', title:'[ASTRAL] Échange par Référence', kind:'boss', biome:'astral', cardId:'i_astral', docId:'imp_refout',
    objective:"Écris 'static void Echanger(ref int a, ref int b)' qui échange les valeurs de a et b.",
    hint:"Utilise une variable temporaire int tmp = a; a = b; b = tmp;",
    shinyRule:"Utiliser deux paramètres ref.",
    starter:"using System;\nnamespace VoieAstrale {\n    class Program {\n        static void Echanger(ref int a, ref int b) {\n            \n        }\n    }\n}",
    mustHave:[{ re:/ref\s+int\s+a\s*,\s*ref\s+int\s+b/, msg:"Utilise 'ref int a, ref int b'.", docId:'imp_refout' }],
    tests:[{ label:"(3, 9) -> (9, 3)", callMain:false, assert:"let a={v:3},b={v:9}; Echanger(a,b); return a.v===9 && b.v===3;" }]
  }
];

// ============================================================================
