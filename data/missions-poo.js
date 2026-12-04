// ============================================================================
// 8. MISSIONS POO ONLY (8 SECTEURS x 5 MISSIONS + 2 VOIE ASTRALE = 42)
// ============================================================================
const SECTORS_POO = [
  { id:1, title:'1. Plan de Construction (class & new)', biome:'orbit', cardId:'p_s1', sprite:'station' },
  { id:2, title:'2. Usine à Constructeurs (this & surcharge)', biome:'canyon', cardId:'p_s2', sprite:'canyon' },
  { id:3, title:'3. Sas d\'Encapsulation (Propriétés C#)', biome:'dunes', cardId:'p_s3', sprite:'pyramide' },
  { id:4, title:'4. Comportements & ToString()', biome:'forest', cardId:'p_s4', sprite:'foret' },
  { id:5, title:'5. Escadrille Objet (Composition & List<T>)', biome:'ocean', cardId:'p_s5', sprite:'calmar' },
  { id:6, title:'6. Lignée Galactique (Héritage & base)', biome:'glacier', cardId:'p_s6', sprite:'glacier' },
  { id:7, title:'7. Polymorphisme (virtual, abstract, interface)', biome:'fleet', cardId:'p_s7', sprite:'flotte' },
  { id:8, title:'8. Architecte Suprême (Boss POO)', biome:'boss', cardId:'p_s8', sprite:'kryx' },
  { id:9, title:'★ Voie Astrale POO', biome:'astral', cardId:'p_astral', sprite:'lyra', secret:true }
];

const MISSIONS_POO = [
  // ================= POO SECTEUR 1 : CLASSES & NEW =================
  {
    id:'p_1_1', sector:1, code:'1.1', title:'Première Classe Drone', kind:'normal', biome:'orbit', cardId:'p_s1', docId:'poo_class',
    objective:"Déclare une classe 'Drone' avec deux champs publics : 'public string Nom;' et 'public int Energie;'.",
    hint:"class Drone { public string Nom; public int Energie; }",
    shinyRule:"Déclarer les deux champs avec les bons types.",
    starter:"using System;\nnamespace PooBase {\n    // Déclare class Drone ici\n    \n}",
    mustHave:[
      { re:/\bclass\s+Drone\b/, msg:"Déclare 'class Drone'.", docId:'poo_class' },
      { re:/public\s+string\s+Nom\b/, msg:"Déclare le champ 'public string Nom;' dans Drone.", docId:'poo_class' },
      { re:/public\s+int\s+Energie\b/, msg:"Déclare le champ 'public int Energie;' dans Drone.", docId:'poo_class' }
    ],
    tests:[
      { label:"Champs déclarés sur Drone", callMain:false, assert:"const d = new Drone(); return ('Nom' in d) && ('Energie' in d);", failMsg:"Les champs Nom et Energie doivent être déclarés dans la classe Drone." },
      { label:"Instanciation et affectation", callMain:false, assert:"const d = new Drone(); d.Nom='Alpha'; d.Energie=50; return d.Nom==='Alpha' && d.Energie===50;" }
    ]
  },
  {
    id:'p_1_2', sector:1, code:'1.2', title:'Deux Instances Distinctes', kind:'normal', biome:'orbit', cardId:'p_s1', docId:'poo_class',
    objective:"Dans Main(), instancie deux objets Drone (d1 avec Nom=\"A\", Energie=10 et d2 avec Nom=\"B\", Energie=25), puis affiche d1.Energie + d2.Energie.",
    hint:"Drone d1 = new Drone(); d1.Nom = \"A\"; d1.Energie = 10; ...",
    shinyRule:"Utiliser new Drone() deux fois.",
    starter:"using System;\nnamespace PooBase {\n    class Drone { public string Nom; public int Energie; }\n    class Program {\n        static void Main() {\n            // Crée d1 et d2 puis affiche la somme de leurs énergies\n        }\n    }\n}",
    mustHave:[
      { re:/new\s+Drone\s*\([\s\S]*new\s+Drone\s*\(/, msg:"Tu dois instancier DEUX objets Drone distincts avec 'new Drone()'.", docId:'poo_class' },
      { re:/\.Energie[\s\S]*\+[\s\S]*\.Energie/, msg:"Additionne les propriétés .Energie de tes deux instances (pas de valeur 35 codée en dur).", docId:'poo_class' }
    ],
    tests:[{ label:"Affiche 35 via 2 instances", assert:"return __lines.join('').trim()==='35';" }]
  },
  {
    id:'p_1_3', sector:1, code:'1.3', title:'[DEBUG] NullReferenceException', kind:'debug', biome:'orbit', cardId:'p_s1', docId:'poo_class',
    objective:"Ce code plante car 's' vaut null (oubli de new Sonde()). Corrige-le pour afficher \"ACTIF\".",
    hint:"Remplace 'Sonde s = null;' par 'Sonde s = new Sonde();'.",
    shinyRule:"Corriger du 1er coup.",
    starter:"using System;\nnamespace PooBase {\n    class Sonde { public string Etat; }\n    class Program {\n        static void Main() {\n            Sonde s = null;\n            s.Etat = \"ACTIF\";\n            Console.WriteLine(s.Etat);\n        }\n    }\n}",
    mustHave:[{ re:/new\s+Sonde\s*\(/, msg:"Utilise 'new Sonde()' pour instancier l'objet !", docId:'poo_class' }],
    tests:[{ label:"Affiche ACTIF", assert:"return __lines.join('').trim()==='ACTIF';" }]
  },
  {
    id:'p_1_4', sector:1, code:'1.4', title:'Références vs Instances', kind:'normal', biome:'orbit', cardId:'p_s1', docId:'poo_class',
    objective:"Complète CreerPaire() : crée deux objets Capteur INDÉPENDANTS (pas la même référence !) avec Valeur = 10 et Valeur = 20, et retourne un tableau Capteur[] contenant les deux.",
    hint:"Capteur[] res = new Capteur[2]; res[0] = new Capteur(); ...",
    shinyRule:"Deux objets distincts (res[0] != res[1]).",
    starter:"using System;\nnamespace PooBase {\n    class Capteur { public int Valeur; }\n    class Program {\n        static Capteur[] CreerPaire() {\n            Capteur[] res = new Capteur[2];\n            return res;\n        }\n    }\n}",
    tests:[{ label:"2 instances indépendantes (10 et 20)", callMain:false, assert:"const p=CreerPaire(); return p.length===2 && p[0]!==p[1] && p[0].Valeur===10 && p[1].Valeur===20;" }]
  },
  {
    id:'p_1_5', sector:1, code:'1.5', title:'[GARDIEN] Patrouille de 3 Sondes', kind:'boss', biome:'orbit', cardId:'p_s1', docId:'poo_class',
    objective:"Déclare class Sonde { public string Code; public int Portee; } et complète CreerPatrouille() pour retourner un Sonde[3] avec Portee = 10, 20, 30.",
    hint:"Instancie chaque case avec new Sonde().",
    shinyRule:"Zéro null dans le tableau du 1er coup.",
    starter:"using System;\nnamespace PooBase {\n    class Sonde { public string Code; public int Portee; }\n    class Program {\n        static Sonde[] CreerPatrouille() {\n            Sonde[] tab = new Sonde[3];\n            return tab;\n        }\n    }\n}",
    tests:[{ label:"Portées 10, 20, 30", callMain:false, assert:"const t=CreerPatrouille(); return t.length===3 && t[0].Portee===10 && t[1].Portee===20 && t[2].Portee===30;" }]
  },
  {id:"p_1_6", sector:1, code:"1.6", title:"Classe Planete", kind:"normal", biome:"orbit", cardId:"p_s1", docId:"poo_class", objective:"Déclare class Planete avec 3 champs publics : string Nom, int Population, bool Habitable.", hint:"class Planete { public string Nom; public int Population; public bool Habitable; }", shinyRule:"3 champs publics typés.", starter:"using System;\nnamespace PooBase {\n    // Déclare class Planete ici\n}", mustHave:[{re:/\bclass\s+Planete\b/, msg:"Déclare class Planete.", docId:"poo_class"}], tests:[{label:"Champs Nom, Population, Habitable", callMain:false, assert:"const p=new Planete(); p.Nom='Mars'; p.Population=500; p.Habitable=true; return p.Nom==='Mars' && p.Population===500 && p.Habitable===true;"}]},
  {id:"p_1_7", sector:1, code:"1.7", title:"Modifier un Objet via Méthode", kind:"normal", biome:"orbit", cardId:"p_s1", docId:"poo_class", objective:"Complète 'static void RechargerDrone(Drone d, int bonus)' pour ajouter bonus à d.Energie (type référence !).", hint:"d.Energie += bonus;", shinyRule:"Modification directe par référence.", starter:"using System;\nnamespace PooBase {\n    class Drone { public int Energie; }\n    class Program {\n        static void RechargerDrone(Drone d, int bonus) {\n            \n        }\n    }\n}", tests:[{label:"20 + 35 -> 55", callMain:false, assert:"const d=new Drone(); d.Energie=20; RechargerDrone(d,35); return d.Energie===55;"}]},
  {id:"p_1_8", sector:1, code:"1.8", title:"Copie de Référence (Piège)", kind:"normal", biome:"orbit", cardId:"p_s1", docId:"poo_class", objective:"Complète 'static Drone Cloner(Drone original)' qui retourne un NOUVEAU Drone ayant les mêmes Nom et Energie (mais original != copie).", hint:"Drone c = new Drone(); c.Nom = original.Nom; c.Energie = original.Energie; return c;", shinyRule:"Nouvelle instance indépendante.", starter:"using System;\nnamespace PooBase {\n    class Drone { public string Nom; public int Energie; }\n    class Program {\n        static Drone Cloner(Drone original) {\n            return null;\n        }\n    }\n}", tests:[{label:"Mêmes valeurs, instance différente", callMain:false, assert:"const a=new Drone(); a.Nom='X'; a.Energie=40; const b=Cloner(a); return b && b!==a && b.Nom==='X' && b.Energie===40;"}]},
  {id:"p_1_9", sector:1, code:"1.9", title:"[DEBUG] Tableau d'Objets Null", kind:"debug", biome:"orbit", cardId:"p_s1", docId:"poo_class", objective:"Ce code crée 'new Drone[2]' mais oublie d'instancier chaque case avec 'new Drone()' ! Corrige-le pour retourner la somme des énergies (30).", hint:"Ajoute tab[i] = new Drone(); dans la boucle.", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace PooBase {\n    class Drone { public int Energie; }\n    class Program {\n        static int Total() {\n            Drone[] tab = new Drone[2];\n            for (int i = 0; i < 2; i++) {\n                tab[i].Energie = 15;\n            }\n            return tab[0].Energie + tab[1].Energie;\n        }\n    }\n}", tests:[{label:"Total() == 30", callMain:false, assert:"return Total()===30;"}]},
  {id:"p_1_10", sector:1, code:"1.10", title:"[BOSS POO 1] Compter Drones Actifs", kind:"boss", biome:"orbit", cardId:"p_s1", docId:"poo_class", objective:"Complète 'static int CompterActifs(Drone[] tab)' : compte les drones non-null ayant Energie > 0.", hint:"Teste if (tab[i] != null && tab[i].Energie > 0) c++;", shinyRule:"Protéger contre null.", starter:"using System;\nnamespace PooBase {\n    class Drone { public int Energie; }\n    class Program {\n        static int CompterActifs(Drone[] tab) {\n            int c = 0;\n            return c;\n        }\n    }\n}", tests:[{label:"Gère null et Energie=0 -> 2 actifs", callMain:false, assert:"const a=new Drone(); a.Energie=10; const b=new Drone(); b.Energie=0; const c=new Drone(); c.Energie=5; return CompterActifs([a, null, b, c])===2;"}]},

  // ================= POO SECTEUR 2 : CONSTRUCTEURS =================
  {
    id:'p_2_1', sector:2, code:'2.1', title:'Constructeur Paramétré', kind:'normal', biome:'canyon', cardId:'p_s2', docId:'poo_ctor',
    objective:"Ajoute à la classe Vaisseau un constructeur public Vaisseau(string nom, int vie) qui initialise Nom et Vie.",
    hint:"public Vaisseau(string nom, int vie) { Nom = nom; Vie = vie; }",
    shinyRule:"Constructeur sans type de retour.",
    starter:"using System;\nnamespace PooCtor {\n    class Vaisseau {\n        public string Nom;\n        public int Vie;\n        // Écris le constructeur ici\n    }\n}",
    mustHave:[{ re:/public\s+Vaisseau\s*\(/, msg:"Déclare 'public Vaisseau(string nom, int vie)'.", docId:'poo_ctor' }],
    tests:[{ label:"new Vaisseau('Orion', 80)", callMain:false, assert:"const v=new Vaisseau('Orion',80); return v.Nom==='Orion' && v.Vie===80;" }]
  },
  {
    id:'p_2_2', sector:2, code:'2.2', title:'Lever l\'Ambiguïté (this)', kind:'normal', biome:'canyon', cardId:'p_s2', docId:'poo_ctor',
    objective:"Les paramètres portent le MÊME nom que les champs (nom, puissance). Utilise 'this.' dans le constructeur de Laser.",
    hint:"this.nom = nom; this.puissance = puissance;",
    shinyRule:"Utiliser this.nom et this.puissance.",
    starter:"using System;\nnamespace PooCtor {\n    class Laser {\n        public string nom;\n        public int puissance;\n        public Laser(string nom, int puissance) {\n            // Utilise this.\n        }\n    }\n}",
    mustHave:[{ re:/this\.nom/, msg:"Utilise 'this.nom = nom;'.", docId:'poo_ctor' }],
    tests:[{ label:"new Laser('Zeta', 45)", callMain:false, assert:"const l=new Laser('Zeta',45); return l.nom==='Zeta' && l.puissance===45;" }]
  },
  {
    id:'p_2_3', sector:2, code:'2.3', title:'[DEBUG] Constructeur void ?', kind:'debug', biome:'canyon', cardId:'p_s2', docId:'poo_ctor',
    objective:"Ce constructeur ne s'exécute pas car quelqu'un a mis 'void' devant son nom ! Corrige la classe Bouclier.",
    hint:"Supprime le mot-clé void devant Bouclier(int max).",
    shinyRule:"Corriger du 1er coup.",
    starter:"using System;\nnamespace PooCtor {\n    class Bouclier {\n        public int Max;\n        public void Bouclier(int max) {\n            Max = max;\n        }\n    }\n}",
    mustHave:[{ re:/public\s+Bouclier\s*\(/, msg:"Un constructeur n'a PAS de type de retour (enlève void) !", docId:'poo_ctor' }],
    tests:[{ label:"new Bouclier(150).Max == 150", callMain:false, assert:"const b=new Bouclier(150); return b.Max===150;" }]
  },
  {
    id:'p_2_4', sector:2, code:'2.4', title:'Surcharge + : this(...)', kind:'normal', biome:'canyon', cardId:'p_s2', docId:'poo_ctor',
    objective:"Ajoute un 2e constructeur à Vaisseau : public Vaisseau(string nom) qui chaîne le premier avec ': this(nom, 100)' pour mettre Vie à 100 par défaut.",
    hint:"public Vaisseau(string nom) : this(nom, 100) { }",
    shinyRule:"Utiliser le chaînage : this(nom, 100).",
    starter:"using System;\nnamespace PooCtor {\n    class Vaisseau {\n        public string Nom;\n        public int Vie;\n        public Vaisseau(string nom, int vie) {\n            Nom = nom; Vie = vie;\n        }\n        // Ajoute le 2e constructeur ici\n    }\n}",
    shinyCheck:[{ re:/:\s*this\s*\(/, msg:"Utilise le chaînage ': this(nom, 100)' pour éviter la duplication !", docId:'poo_ctor' }],
    tests:[
      { label:"1 param -> Vie=100", callMain:false, assert:"const v=new Vaisseau('Nova'); return v.Nom==='Nova' && v.Vie===100;" },
      { label:"2 params -> Vie=60", callMain:false, assert:"const v=new Vaisseau('Vega',60); return v.Nom==='Vega' && v.Vie===60;" }
    ]
  },
  {
    id:'p_2_5', sector:2, code:'2.5', title:'[GARDIEN] Usine à Réacteurs', kind:'boss', biome:'canyon', cardId:'p_s2', docId:'poo_ctor',
    objective:"Crée class Reacteur avec Nom (string) et Puissance (int), et 3 constructeurs : () -> (\"STD\", 50), (string nom) -> (nom, 50), (string nom, int p).",
    hint:"Tu peux chaîner () : this(\"STD\", 50) et (string nom) : this(nom, 50).",
    shinyRule:"Les 3 constructeurs fonctionnels du 1er coup.",
    starter:"using System;\nnamespace PooCtor {\n    class Reacteur {\n        public string Nom;\n        public int Puissance;\n        // Écris les 3 constructeurs\n    }\n}",
    tests:[
      { label:"0 param -> STD / 50", callMain:false, assert:"const r=new Reacteur(); return r.Nom==='STD' && r.Puissance===50;" },
      { label:"1 param -> Ion / 50", callMain:false, assert:"const r=new Reacteur('Ion'); return r.Nom==='Ion' && r.Puissance===50;" },
      { label:"2 params -> Fusion / 200", callMain:false, assert:"const r=new Reacteur('Fusion',200); return r.Nom==='Fusion' && r.Puissance===200;" }
    ]
  },
  {id:"p_2_6", sector:2, code:"2.6", title:"Constructeur par Défaut", kind:"normal", biome:"canyon", cardId:"p_s2", docId:"poo_ctor", objective:"Ajoute à Balise un constructeur sans paramètre qui initialise Code=\"BAL-0\" et Active=true.", hint:"public Balise() { Code = \"BAL-0\"; Active = true; }", shinyRule:"Constructeur sans paramètre propre.", starter:"using System;\nnamespace PooCtor {\n    class Balise {\n        public string Code;\n        public bool Active;\n    }\n}", tests:[{label:"new Balise() -> BAL-0 / true", callMain:false, assert:"const b=new Balise(); return b.Code==='BAL-0' && b.Active===true;"}]},
  {id:"p_2_7", sector:2, code:"2.7", title:"Validation dans le Constructeur", kind:"normal", biome:"canyon", cardId:"p_s2", docId:"poo_ctor", objective:"Dans le constructeur 'public Capsule(int oxygene)', si oxygene < 0 mets Oxygene = 0, sinon Oxygene = oxygene.", hint:"Oxygene = oxygene < 0 ? 0 : oxygene;", shinyRule:"Garantir un état valide dès la création.", starter:"using System;\nnamespace PooCtor {\n    class Capsule {\n        public int Oxygene;\n        public Capsule(int oxygene) {\n            \n        }\n    }\n}", tests:[{label:"-15->0, 80->80", callMain:false, assert:"return new Capsule(-15).Oxygene===0 && new Capsule(80).Oxygene===80;"}]},
  {id:"p_2_8", sector:2, code:"2.8", title:"Calcul dans le Constructeur", kind:"normal", biome:"canyon", cardId:"p_s2", docId:"poo_ctor", objective:"Dans 'public Rectangle(int w, int h)', initialise W, H et le champ 'public int Aire;' égal à w * h.", hint:"W = w; H = h; Aire = w * h;", shinyRule:"Initialiser les 3 champs.", starter:"using System;\nnamespace PooCtor {\n    class Rectangle {\n        public int W;\n        public int H;\n        public int Aire;\n        public Rectangle(int w, int h) {\n            \n        }\n    }\n}", tests:[{label:"5x6 -> Aire=30", callMain:false, assert:"const r=new Rectangle(5,6); return r.W===5 && r.H===6 && r.Aire===30;"}]},
  {id:"p_2_9", sector:2, code:"2.9", title:"[DEBUG] Masquage de Champ", kind:"debug", biome:"canyon", cardId:"p_s2", docId:"poo_ctor", objective:"Ce constructeur écrit 'vitesse = vitesse;' ce qui ne modifie pas le champ d'instance ! Ajoute 'this.' pour corriger.", hint:"this.vitesse = vitesse;", shinyRule:"Corriger avec this. du 1er coup.", starter:"using System;\nnamespace PooCtor {\n    class Moteur {\n        public int vitesse;\n        public Moteur(int vitesse) {\n            vitesse = vitesse;\n        }\n    }\n}", mustHave:[{re:/this\.vitesse/, msg:"Utilise this.vitesse = vitesse;", docId:"poo_ctor"}], tests:[{label:"new Moteur(120).vitesse == 120", callMain:false, assert:"return new Moteur(120).vitesse===120;"}]},
  {id:"p_2_10", sector:2, code:"2.10", title:"[BOSS POO 2] Constructeur de Copie", kind:"boss", biome:"canyon", cardId:"p_s2", docId:"poo_ctor", objective:"Ajoute à Sonde un 2e constructeur de copie 'public Sonde(Sonde autre)' qui copie Nom et Portee de 'autre'.", hint:"public Sonde(Sonde autre) : this(autre.Nom, autre.Portee) { }", shinyRule:"Chaîner avec : this(...).", starter:"using System;\nnamespace PooCtor {\n    class Sonde {\n        public string Nom;\n        public int Portee;\n        public Sonde(string nom, int portee) { Nom = nom; Portee = portee; }\n        // Ajoute Sonde(Sonde autre)\n    }\n}", tests:[{label:"Copie indépendante", callMain:false, assert:"const a=new Sonde('S1',90), b=new Sonde(a); return b!==a && b.Nom==='S1' && b.Portee===90;"}]},

  // ================= POO SECTEUR 3 : ENCAPSULATION & PROPRIÉTÉS C# =================
  {
    id:'p_3_1', sector:3, code:'3.1', title:'Auto-Propriétés C#', kind:'normal', biome:'dunes', cardId:'p_s3', docId:'poo_prop',
    objective:"Dans class Pilote, déclare deux auto-propriétés C# : 'public string Nom { get; set; }' et 'public int Rang { get; set; }' + un constructeur (string nom, int rang).",
    hint:"public string Nom { get; set; }",
    shinyRule:"Utiliser la syntaxe { get; set; }.",
    starter:"using System;\nnamespace PooEncap {\n    class Pilote {\n        // Auto-propriétés + constructeur\n    }\n}",
    mustHave:[{ re:/\{\s*get\s*;\s*set\s*;\s*\}/, msg:"Utilise les auto-propriétés C# { get; set; } !", docId:'poo_prop' }],
    tests:[{ label:"Nom & Rang modifiables", callMain:false, assert:"const p=new Pilote('Vega',3); p.Rang=4; return p.Nom==='Vega' && p.Rang===4;" }]
  },
  {
    id:'p_3_2', sector:3, code:'3.2', title:'Propriété avec Validation (set)', kind:'normal', biome:'dunes', cardId:'p_s3', docId:'poo_prop',
    objective:"Encapsule 'private int _vie;' avec une propriété 'public int Vie' dont le set borne value entre 0 et 100 (si < 0 -> 0, si > 100 -> 100).",
    hint:"set { if (value < 0) _vie = 0; else if (value > 100) _vie = 100; else _vie = value; }",
    shinyRule:"Champ private _vie + propriété Vie avec validation.",
    starter:"using System;\nnamespace PooEncap {\n    class Bouclier {\n        private int _vie;\n        public int Vie {\n            get { return _vie; }\n            set {\n                // Borne entre 0 et 100\n            }\n        }\n        public Bouclier(int v) { Vie = v; }\n    }\n}",
    mustHave:[{ re:/private\s+int\s+_vie/, msg:"Conserve le champ 'private int _vie;'.", docId:'poo_prop' }],
    tests:[
      { label:"Vie = -20 -> 0", callMain:false, assert:"const b=new Bouclier(50); b.Vie=-20; return b.Vie===0;" },
      { label:"Vie = 150 -> 100", callMain:false, assert:"const b=new Bouclier(50); b.Vie=150; return b.Vie===100;" },
      { label:"Vie = 75 -> 75", callMain:false, assert:"const b=new Bouclier(75); return b.Vie===75;" }
    ]
  },
  {
    id:'p_3_3', sector:3, code:'3.3', title:'[DEBUG] Récursion Infinie dans Set', kind:'debug', biome:'dunes', cardId:'p_s3', docId:'poo_prop',
    objective:"Ce setter s'appelle lui-même à l'infini (Charge = value) au lieu de modifier le champ privé _charge ! Corrige-le.",
    hint:"Utilise _charge = value; dans le set (et return _charge; dans le get).",
    shinyRule:"Corriger du 1er coup.",
    starter:"using System;\nnamespace PooEncap {\n    class Batterie {\n        private int _charge;\n        public int Charge {\n            get { return _charge; }\n            set { Charge = value < 0 ? 0 : value; }\n        }\n    }\n}",
    tests:[
      { label:"Charge = 40 -> 40", callMain:false, assert:"const b=new Batterie(); b.Charge=40; return b.Charge===40;" },
      { label:"Charge = -5 -> 0", callMain:false, assert:"const b=new Batterie(); b.Charge=-5; return b.Charge===0;" }
    ]
  },
  {
    id:'p_3_4', sector:3, code:'3.4', title:'Propriété Calculée (=>)', kind:'normal', biome:'dunes', cardId:'p_s3', docId:'poo_prop',
    objective:"Ajoute à Vaisseau une propriété en lecture seule 'public bool EstDetruit => _vie <= 0;' (ou get { return _vie <= 0; }).",
    hint:"public bool EstDetruit => _vie <= 0;",
    shinyRule:"Utiliser une propriété calculée sans set.",
    starter:"using System;\nnamespace PooEncap {\n    class Vaisseau {\n        private int _vie;\n        public int Vie { get { return _vie; } set { _vie = value < 0 ? 0 : value; } }\n        public Vaisseau(int v) { Vie = v; }\n        // Ajoute EstDetruit ici\n    }\n}",
    tests:[
      { label:"Vie 50 -> EstDetruit false", callMain:false, assert:"const v=new Vaisseau(50); return v.EstDetruit===false;" },
      { label:"Vie 0 -> EstDetruit true", callMain:false, assert:"const v=new Vaisseau(0); return v.EstDetruit===true;" }
    ]
  },
  {
    id:'p_3_5', sector:3, code:'3.5', title:'[GARDIEN] Compte Sécurisé', kind:'boss', biome:'dunes', cardId:'p_s3', docId:'poo_prop',
    objective:"Crée class Compte avec 'private int _solde;' et 'public int Solde { get { return _solde; } }' + constructeur(int init) + Deposer(int m) + Retirer(int m) qui retourne true si retrait possible (m > 0 && m <= _solde) sinon false sans modifier _solde.",
    hint:"Encapsule _solde en private, expose Solde en lecture seule.",
    shinyRule:"Encapsulation stricte + validation complète.",
    starter:"using System;\nnamespace PooEncap {\n    class Compte {\n        private int _solde;\n        public int Solde { get { return _solde; } }\n        public Compte(int init) { _solde = init < 0 ? 0 : init; }\n        public void Deposer(int m) { if (m > 0) _solde += m; }\n        public bool Retirer(int m) {\n            return false;\n        }\n    }\n}",
    mustHave:[{ re:/private\s+int\s+_solde/, msg:"_solde doit rester private !", docId:'poo_prop' }],
    tests:[
      { label:"Retrait valide (100 - 40 = 60)", callMain:false, assert:"const c=new Compte(100); const ok=c.Retirer(40); return ok===true && c.Solde===60;" },
      { label:"Retrait refusé (60 - 90)", callMain:false, assert:"const c=new Compte(60); const ok=c.Retirer(90); return ok===false && c.Solde===60;" }
    ]
  },
  {id:"p_3_6", sector:3, code:"3.6", title:"Lecture Seule (private set)", kind:"normal", biome:"dunes", cardId:"p_s3", docId:"poo_prop", objective:"Dans class Badge, déclare 'public string Code { get; private set; }' initialisé dans le constructeur Badge(string code).", hint:"public string Code { get; private set; }", shinyRule:"Utiliser { get; private set; }.", starter:"using System;\nnamespace PooEncap {\n    class Badge {\n        // Déclare Code et le constructeur\n    }\n}", mustHave:[{re:/\{\s*get\s*;\s*private\s+set\s*;\s*\}/, msg:"Utilise { get; private set; }.", docId:"poo_prop"}], tests:[{label:"Code lisible = 'A-99'", callMain:false, assert:"return new Badge('A-99').Code==='A-99';"}]},
  {id:"p_3_7", sector:3, code:"3.7", title:"Validation de Chaîne", kind:"normal", biome:"dunes", cardId:"p_s3", docId:"poo_prop", objective:"Dans class Pilote, la propriété 'Nom' refuse une chaîne vide : si value == \"\" mets _nom = \"INCONNU\", sinon _nom = value.", hint:"set { _nom = (value == \"\" || value == null) ? \"INCONNU\" : value; }", shinyRule:"Protéger _nom en private.", starter:"using System;\nnamespace PooEncap {\n    class Pilote {\n        private string _nom;\n        public string Nom {\n            get { return _nom; }\n            set { }\n        }\n        public Pilote(string n) { Nom = n; }\n    }\n}", tests:[{label:"'' -> INCONNU, 'Ludo' -> Ludo", callMain:false, assert:"return new Pilote('').Nom==='INCONNU' && new Pilote('Ludo').Nom==='Ludo';"}]},
  {id:"p_3_8", sector:3, code:"3.8", title:"Propriété Calculée Périmètre", kind:"normal", biome:"dunes", cardId:"p_s3", docId:"poo_prop", objective:"Ajoute à Carre (Cote) deux propriétés calculées : 'public int Aire => Cote * Cote;' et 'public int Perimetre => Cote * 4;'.", hint:"Utilise la syntaxe => ou get { return ...; }.", shinyRule:"Deux propriétés calculées propres.", starter:"using System;\nnamespace PooEncap {\n    class Carre {\n        public int Cote { get; set; }\n        public Carre(int c) { Cote = c; }\n    }\n}", tests:[{label:"Cote 5 -> Aire 25, Perim 20", callMain:false, assert:"const c=new Carre(5); return c.Aire===25 && c.Perimetre===20;"}]},
  {id:"p_3_9", sector:3, code:"3.9", title:"[DEBUG] Getter Oublié", kind:"debug", biome:"dunes", cardId:"p_s3", docId:"poo_prop", objective:"La propriété Temp retourne toujours 0 au lieu de _temp ! Corrige le get et le set (plancher -273).", hint:"get { return _temp; } et set { _temp = value < -273 ? -273 : value; }", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace PooEncap {\n    class Capteur {\n        private int _temp;\n        public int Temp {\n            get { return 0; }\n            set { _temp = value; }\n        }\n    }\n}", tests:[{label:"-300->-273, 25->25", callMain:false, assert:"const c=new Capteur(); c.Temp=-300; const r1=c.Temp; c.Temp=25; return r1===-273 && c.Temp===25;"}]},
  {id:"p_3_10", sector:3, code:"3.10", title:"[BOSS POO 3] Réservoir Encapsulé", kind:"boss", biome:"dunes", cardId:"p_s3", docId:"poo_prop", objective:"Crée class Reservoir avec private int _niveau, public int Capacite { get; }, public int Niveau (borné [0..Capacite]), et public bool EstPlein => _niveau == Capacite.", hint:"Initialise Capacite avant Niveau dans le constructeur(int cap, int init).", shinyRule:"Encapsulation complète + propriété calculée.", starter:"using System;\nnamespace PooEncap {\n    class Reservoir {\n        private int _niveau;\n        public int Capacite { get; }\n        public int Niveau {\n            get { return _niveau; }\n            set { }\n        }\n        public bool EstPlein => _niveau == Capacite;\n        public Reservoir(int cap, int init) { Capacite = cap; Niveau = init; }\n    }\n}", tests:[{label:"Cap 50, init 80 -> 50 & EstPlein=true", callMain:false, assert:"const r=new Reservoir(50,80); const a=r.Niveau===50 && r.EstPlein===true; r.Niveau=-5; return a && r.Niveau===0 && r.EstPlein===false;"}]},

  // ================= POO SECTEUR 4 : COMPORTEMENTS & TOSTRING =================
  {
    id:'p_4_1', sector:4, code:'4.1', title:'SubirDegats & Reparer', kind:'normal', biome:'forest', cardId:'p_s4', docId:'poo_methods',
    objective:"Ajoute à Vaisseau deux méthodes d'instance : 'public void SubirDegats(int d)' (réduit Vie) et 'public void Reparer(int r)' (augmente Vie, max 100).",
    hint:"Utilise la propriété Vie qui borne déjà entre 0 et 100 !",
    shinyRule:"Réutiliser la propriété Vie dans les méthodes.",
    starter:"using System;\nnamespace PooMeth {\n    class Vaisseau {\n        private int _vie;\n        public int Vie { get { return _vie; } set { _vie = value < 0 ? 0 : (value > 100 ? 100 : value); } }\n        public Vaisseau(int v) { Vie = v; }\n        // Ajoute SubirDegats et Reparer\n    }\n}",
    tests:[
      { label:"80 - 30 + 15 = 65", callMain:false, assert:"const v=new Vaisseau(80); v.SubirDegats(30); v.Reparer(15); return v.Vie===65;" },
      { label:"Plancher 0 et plafond 100", callMain:false, assert:"const v=new Vaisseau(20); v.SubirDegats(50); v.Reparer(200); return v.Vie===100;" }
    ]
  },
  {
    id:'p_4_2', sector:4, code:'4.2', title:'Interaction Objet-Objet', kind:'normal', biome:'forest', cardId:'p_s4', docId:'poo_methods',
    objective:"Ajoute 'public void Attaquer(Vaisseau cible)' qui inflige 'Force' dégâts à 'cible' (via cible.SubirDegats(Force)).",
    hint:"public void Attaquer(Vaisseau cible) { cible.SubirDegats(Force); }",
    shinyRule:"Modifier l'état de l'objet cible via sa méthode.",
    starter:"using System;\nnamespace PooMeth {\n    class Vaisseau {\n        public int Vie { get; set; }\n        public int Force { get; set; }\n        public Vaisseau(int vie, int force) { Vie = vie; Force = force; }\n        public void SubirDegats(int d) { Vie = Vie - d < 0 ? 0 : Vie - d; }\n        // Ajoute Attaquer(Vaisseau cible)\n    }\n}",
    tests:[{ label:"a(F=25) attaque b(V=60) -> b.Vie=35", callMain:false, assert:"const a=new Vaisseau(100,25), b=new Vaisseau(60,10); a.Attaquer(b); return b.Vie===35;" }]
  },
  {
    id:'p_4_3', sector:4, code:'4.3', title:'[DEBUG] Méthode Static par Erreur', kind:'debug', biome:'forest', cardId:'p_s4', docId:'poo_methods',
    objective:"La méthode Booster() a été marquée 'static' par erreur, elle ne peut pas accéder à l'instance ! Retire 'static' pour qu'elle double Energie.",
    hint:"Remplace 'public static void Booster()' par 'public void Booster()'.",
    shinyRule:"Corriger du 1er coup.",
    starter:"using System;\nnamespace PooMeth {\n    class Drone {\n        public int Energie { get; set; }\n        public Drone(int e) { Energie = e; }\n        public static void Booster() {\n            Energie *= 2;\n        }\n    }\n}",
    mustHave:[{ re:/public\s+void\s+Booster\s*\(/, msg:"Retire 'static' devant Booster() !", docId:'poo_methods' }],
    tests:[{ label:"15 -> Booster() -> 30", callMain:false, assert:"const d=new Drone(15); d.Booster(); return d.Energie===30;" }]
  },
  {
    id:'p_4_4', sector:4, code:'4.4', title:'Redéfinir ToString()', kind:'normal', biome:'forest', cardId:'p_s4', docId:'poo_methods',
    objective:"Ajoute 'public override string ToString()' à Vaisseau pour retourner $\"{Nom} ({Vie} PV)\".",
    hint:"public override string ToString() { return $\"{Nom} ({Vie} PV)\"; }",
    shinyRule:"Utiliser public override string ToString().",
    starter:"using System;\nnamespace PooMeth {\n    class Vaisseau {\n        public string Nom { get; set; }\n        public int Vie { get; set; }\n        public Vaisseau(string n, int v) { Nom = n; Vie = v; }\n        // Ajoute override ToString()\n    }\n}",
    mustHave:[{ re:/public\s+override\s+string\s+ToString\s*\(/, msg:"Utilise 'public override string ToString()'.", docId:'poo_methods' }],
    tests:[{ label:"ToString() -> 'Orion (80 PV)'", callMain:false, assert:"const v=new Vaisseau('Orion',80); return v.ToString()==='Orion (80 PV)';" }]
  },
  {
    id:'p_4_5', sector:4, code:'4.5', title:'[GARDIEN] Duel Spatial', kind:'boss', biome:'forest', cardId:'p_s4', docId:'poo_methods',
    objective:"Complète la méthode 'static string Duel(Vaisseau a, Vaisseau b)' : tant que les deux ont Vie > 0, a attaque b ; si b a encore Vie > 0, b attaque a. Retourne le Nom du vainqueur.",
    hint:"Boucle while (a.Vie > 0 && b.Vie > 0) { a.Attaquer(b); if (b.Vie > 0) b.Attaquer(a); }",
    shinyRule:"Gérer le KO avant la riposte de b.",
    starter:"using System;\nnamespace PooMeth {\n    class Vaisseau {\n        public string Nom { get; set; }\n        public int Vie { get; set; }\n        public int Force { get; set; }\n        public Vaisseau(string n, int v, int f) { Nom = n; Vie = v; Force = f; }\n        public void Attaquer(Vaisseau c) { c.Vie = c.Vie - Force < 0 ? 0 : c.Vie - Force; }\n    }\n    class Program {\n        static string Duel(Vaisseau a, Vaisseau b) {\n            return \"\";\n        }\n    }\n}",
    tests:[
      { label:"A(50,20) vs B(35,15) -> A", callMain:false, assert:"return Duel(new Vaisseau('A',50,20), new Vaisseau('B',35,15))==='A';" },
      { label:"A(20,5) vs B(60,15) -> B", callMain:false, assert:"return Duel(new Vaisseau('A',20,5), new Vaisseau('B',60,15))==='B';" }
    ]
  },
  {id:"p_4_6", sector:4, code:"4.6", title:"Méthode Booléenne", kind:"normal", biome:"forest", cardId:"p_s4", docId:"poo_methods", objective:"Ajoute à Vaisseau 'public bool PeutSauter(int distance)' qui retourne true si Carburant >= distance * 2.", hint:"return Carburant >= distance * 2;", shinyRule:"Méthode d'instance claire.", starter:"using System;\nnamespace PooMeth {\n    class Vaisseau {\n        public int Carburant { get; set; }\n        public Vaisseau(int c) { Carburant = c; }\n    }\n}", tests:[{label:"Carb 40, dist 20 -> true; dist 25 -> false", callMain:false, assert:"const v=new Vaisseau(40); return v.PeutSauter(20)===true && v.PeutSauter(25)===false;"}]},
  {id:"p_4_7", sector:4, code:"4.7", title:"Transfert d'Énergie", kind:"normal", biome:"forest", cardId:"p_s4", docId:"poo_methods", objective:"Ajoute 'public bool Transferer(Batterie cible, int qte)' : si Energie >= qte, retire qte à this, ajoute qte à cible et retourne true ; sinon false.", hint:"if (Energie < qte) return false; Energie -= qte; cible.Energie += qte; return true;", shinyRule:"Vérifier le stock avant de transférer.", starter:"using System;\nnamespace PooMeth {\n    class Batterie {\n        public int Energie { get; set; }\n        public Batterie(int e) { Energie = e; }\n        public bool Transferer(Batterie cible, int qte) {\n            return false;\n        }\n    }\n}", tests:[{label:"50->20 (qte 30) OK, puis refusé", callMain:false, assert:"const a=new Batterie(50), b=new Batterie(20); const r1=a.Transferer(b,30); const r2=a.Transferer(b,30); return r1===true && a.Energie===20 && b.Energie===50 && r2===false;"}]},
  {id:"p_4_8", sector:4, code:"4.8", title:"ToString() Formaté", kind:"normal", biome:"forest", cardId:"p_s4", docId:"poo_methods", objective:"Dans Drone(Nom, Actif), redéfinis 'public override string ToString()' pour retourner \"{Nom}:ON\" si Actif, sinon \"{Nom}:OFF\".", hint:"return Actif ? $\"{Nom}:ON\" : $\"{Nom}:OFF\";", shinyRule:"Utiliser override ToString().", starter:"using System;\nnamespace PooMeth {\n    class Drone {\n        public string Nom { get; set; }\n        public bool Actif { get; set; }\n        public Drone(string n, bool a) { Nom = n; Actif = a; }\n    }\n}", mustHave:[{re:/public\s+override\s+string\s+ToString/, msg:"Utilise public override string ToString().", docId:"poo_methods"}], tests:[{label:"R2:ON et C3:OFF", callMain:false, assert:"return new Drone('R2',true).ToString()==='R2:ON' && new Drone('C3',false).ToString()==='C3:OFF';"}]},
  {id:"p_4_9", sector:4, code:"4.9", title:"[DEBUG] Oubli de override sur ToString", kind:"debug", biome:"forest", cardId:"p_s4", docId:"poo_methods", objective:"Ajoute le mot-clé 'override' manquant et corrige le format pour retourner \"[Code] Nom\".", hint:"public override string ToString() { return $\"[{Code}] {Nom}\"; }", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace PooMeth {\n    class Module {\n        public string Code { get; set; }\n        public string Nom { get; set; }\n        public Module(string c, string n) { Code = c; Nom = n; }\n        public string ToString() { return Nom; }\n    }\n}", mustHave:[{re:/public\s+override\s+string\s+ToString/, msg:"Ajoute 'override' !", docId:"poo_methods"}], tests:[{label:"[M1] Radar", callMain:false, assert:"return new Module('M1','Radar').ToString()==='[M1] Radar';"}]},
  {id:"p_4_10", sector:4, code:"4.10", title:"[BOSS POO 4] Tour de Combat & Soin", kind:"boss", biome:"forest", cardId:"p_s4", docId:"poo_methods", objective:"Dans Heros(Nom, Vie, Force), ajoute Frapper(Heros cible) (inflige Force, Vie min 0) et Soigner(int pts) (seulement si Vie > 0, ajoute pts).", hint:"Un héros KO (Vie == 0) ne peut plus être soigné !", shinyRule:"Gérer le KO dans Soigner().", starter:"using System;\nnamespace PooMeth {\n    class Heros {\n        public string Nom { get; set; }\n        public int Vie { get; set; }\n        public int Force { get; set; }\n        public Heros(string n, int v, int f) { Nom = n; Vie = v; Force = f; }\n        public void Frapper(Heros cible) { }\n        public void Soigner(int pts) { }\n    }\n}", tests:[{label:"KO ne soigne pas, vivant soigne", callMain:false, assert:"const a=new Heros('A',50,30), b=new Heros('B',25,10); a.Frapper(b); b.Soigner(20); a.Soigner(10); return b.Vie===0 && a.Vie===60;"}]},

  // ================= POO SECTEUR 5 : COMPOSITION & LIST<T> =================
  {
    id:'p_5_1', sector:5, code:'5.1', title:'Composition (Vaisseau + Moteur)', kind:'normal', biome:'ocean', cardId:'p_s5', docId:'poo_comp',
    objective:"La classe Vaisseau possède une propriété 'public Moteur Propulsion { get; set; }'. Complète VitesseMax() pour retourner Propulsion.Puissance * 2.",
    hint:"return Propulsion.Puissance * 2;",
    shinyRule:"Accéder proprement à l'objet composé.",
    starter:"using System;\nnamespace PooComp {\n    class Moteur { public int Puissance { get; set; } public Moteur(int p) { Puissance = p; } }\n    class Vaisseau {\n        public Moteur Propulsion { get; set; }\n        public Vaisseau(Moteur m) { Propulsion = m; }\n        public int VitesseMax() {\n            return 0;\n        }\n    }\n}",
    tests:[{ label:"Moteur(35) -> VitesseMax 70", callMain:false, assert:"const v=new Vaisseau(new Moteur(35)); return v.VitesseMax()===70;" }]
  },
  {
    id:'p_5_2', sector:5, code:'5.2', title:'Hangar avec List<Drone>', kind:'normal', biome:'ocean', cardId:'p_s5', docId:'poo_comp',
    objective:"Dans class Hangar, complète Ajouter(Drone d) et Compter() en utilisant 'private List<Drone> _drones = new List<Drone>();'.",
    hint:"_drones.Add(d); et return _drones.Count;",
    shinyRule:"Utiliser .Add() et .Count.",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace PooComp {\n    class Drone { public string Nom { get; set; } public Drone(string n) { Nom = n; } }\n    class Hangar {\n        private List<Drone> _drones = new List<Drone>();\n        public void Ajouter(Drone d) { }\n        public int Compter() { return 0; }\n    }\n}",
    mustHave:[{ re:/\.Add\s*\(/, msg:"Utilise _drones.Add(d).", docId:'poo_comp' },{ re:/\.Count\b/, msg:"Utilise _drones.Count.", docId:'poo_comp' }],
    tests:[{ label:"Ajout de 2 drones -> Count == 2", callMain:false, assert:"const h=new Hangar(); h.Ajouter(new Drone('A')); h.Ajouter(new Drone('B')); return h.Compter()===2;" }]
  },
  {
    id:'p_5_3', sector:5, code:'5.3', title:'[DEBUG] Liste Non Initialisée', kind:'debug', biome:'ocean', cardId:'p_s5', docId:'poo_comp',
    objective:"Cette classe Escadrille plante sur Ajouter() car _unites n'est jamais instanciée avec new List<Vaisseau>() ! Corrige le constructeur.",
    hint:"Initialise _unites = new List<Vaisseau>(); dans le constructeur.",
    shinyRule:"Corriger du 1er coup.",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace PooComp {\n    class Vaisseau { public int Force { get; set; } public Vaisseau(int f) { Force = f; } }\n    class Escadrille {\n        private List<Vaisseau> _unites;\n        public Escadrille() {\n            // Oubli ici !\n        }\n        public void Ajouter(Vaisseau v) { _unites.Add(v); }\n        public int Taille() { return _unites.Count; }\n    }\n}",
    mustHave:[{ re:/new\s+List\s*<\s*Vaisseau\s*>\s*\(\s*\)/, msg:"Instancie 'new List<Vaisseau>()' !", docId:'poo_comp' }],
    tests:[{ label:"Ajouter 1 vaisseau -> Taille == 1", callMain:false, assert:"const e=new Escadrille(); e.Ajouter(new Vaisseau(10)); return e.Taille()===1;" }]
  },
  {
    id:'p_5_4', sector:5, code:'5.4', title:'Puissance Totale (foreach)', kind:'normal', biome:'ocean', cardId:'p_s5', docId:'poo_comp',
    objective:"Complète PuissanceTotale() dans Flotte en parcourant _vaisseaux avec foreach pour additionner v.Force.",
    hint:"foreach (Vaisseau v in _vaisseaux) total += v.Force;",
    shinyRule:"Utiliser foreach.",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace PooComp {\n    class Vaisseau { public int Force { get; set; } public Vaisseau(int f) { Force = f; } }\n    class Flotte {\n        private List<Vaisseau> _vaisseaux = new List<Vaisseau>();\n        public void Ajouter(Vaisseau v) { _vaisseaux.Add(v); }\n        public int PuissanceTotale() {\n            int total = 0;\n            return total;\n        }\n    }\n}",
    shinyCheck:[{ re:/\bforeach\s*\(/, msg:"Utilise 'foreach' pour un parcours objet élégant !", docId:'poo_comp' }],
    tests:[{ label:"10 + 25 + 15 == 50", callMain:false, assert:"const f=new Flotte(); f.Ajouter(new Vaisseau(10)); f.Ajouter(new Vaisseau(25)); f.Ajouter(new Vaisseau(15)); return f.PuissanceTotale()===50;" }]
  },
  {
    id:'p_5_5', sector:5, code:'5.5', title:'[GARDIEN] Compter Unités Actives', kind:'boss', biome:'ocean', cardId:'p_s5', docId:'poo_comp',
    objective:"Dans Flotte, complète CompterActifs() qui compte uniquement les vaisseaux dont Vie > 0.",
    hint:"Parcours _vaisseaux et incrémente si v.Vie > 0.",
    shinyRule:"Réussir du 1er coup.",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace PooComp {\n    class Vaisseau { public int Vie { get; set; } public Vaisseau(int v) { Vie = v; } }\n    class Flotte {\n        private List<Vaisseau> _vaisseaux = new List<Vaisseau>();\n        public void Ajouter(Vaisseau v) { _vaisseaux.Add(v); }\n        public int CompterActifs() {\n            int c = 0;\n            return c;\n        }\n    }\n}",
    tests:[{ label:"2 actifs sur 3", callMain:false, assert:"const f=new Flotte(); f.Ajouter(new Vaisseau(40)); f.Ajouter(new Vaisseau(0)); f.Ajouter(new Vaisseau(15)); return f.CompterActifs()===2;" }]
  },
  {id:"p_5_6", sector:5, code:"5.6", title:"Composition Double", kind:"normal", biome:"ocean", cardId:"p_s5", docId:"poo_comp", objective:"Vaisseau possède un Bouclier et une Arme. Complète ScoreCombat() qui retourne Bouclier.Defense + Arme.Attaque.", hint:"return Bouclier.Defense + Arme.Attaque;", shinyRule:"Accès propre aux deux sous-objets.", starter:"using System;\nnamespace PooComp {\n    class Bouclier { public int Defense { get; set; } public Bouclier(int d) { Defense = d; } }\n    class Arme { public int Attaque { get; set; } public Arme(int a) { Attaque = a; } }\n    class Vaisseau {\n        public Bouclier Bouclier { get; set; }\n        public Arme Arme { get; set; }\n        public Vaisseau(Bouclier b, Arme a) { Bouclier = b; Arme = a; }\n        public int ScoreCombat() { return 0; }\n    }\n}", tests:[{label:"30 + 45 == 75", callMain:false, assert:"return new Vaisseau(new Bouclier(30), new Arme(45)).ScoreCombat()===75;"}]},
  {id:"p_5_7", sector:5, code:"5.7", title:"Chercher dans List<T>", kind:"normal", biome:"ocean", cardId:"p_s5", docId:"poo_comp", objective:"Dans Hangar, complète TrouverParNom(string nom) qui retourne le Drone portant ce Nom, ou null s'il n'existe pas.", hint:"foreach (Drone d in _drones) if (d.Nom == nom) return d; return null;", shinyRule:"Utiliser foreach.", starter:"using System;\nusing System.Collections.Generic;\nnamespace PooComp {\n    class Drone { public string Nom { get; set; } public Drone(string n) { Nom = n; } }\n    class Hangar {\n        private List<Drone> _drones = new List<Drone>();\n        public void Ajouter(Drone d) { _drones.Add(d); }\n        public Drone TrouverParNom(string nom) {\n            return null;\n        }\n    }\n}", tests:[{label:"Trouve 'B' et null pour 'Z'", callMain:false, assert:"const h=new Hangar(); h.Ajouter(new Drone('A')); h.Ajouter(new Drone('B')); return h.TrouverParNom('B')?.Nom==='B' && h.TrouverParNom('Z')===null;"}]},
  {id:"p_5_8", sector:5, code:"5.8", title:"Maximum dans List<T>", kind:"normal", biome:"ocean", cardId:"p_s5", docId:"poo_comp", objective:"Dans Flotte, complète NomPlusFort() qui retourne le Nom du vaisseau ayant la plus grande Force (ou \"VIDE\" si la liste est vide).", hint:"Si _vaisseaux.Count == 0 return \"VIDE\";", shinyRule:"Gérer la liste vide.", starter:"using System;\nusing System.Collections.Generic;\nnamespace PooComp {\n    class Vaisseau { public string Nom { get; set; } public int Force { get; set; } public Vaisseau(string n, int f) { Nom = n; Force = f; } }\n    class Flotte {\n        private List<Vaisseau> _vaisseaux = new List<Vaisseau>();\n        public void Ajouter(Vaisseau v) { _vaisseaux.Add(v); }\n        public string NomPlusFort() {\n            return \"VIDE\";\n        }\n    }\n}", tests:[{label:"Titan(90) bat Sonde(10) ; vide -> VIDE", callMain:false, assert:"const f=new Flotte(); const r0=f.NomPlusFort()==='VIDE'; f.Ajouter(new Vaisseau('Sonde',10)); f.Ajouter(new Vaisseau('Titan',90)); return r0 && f.NomPlusFort()==='Titan';"}]},
  {id:"p_5_9", sector:5, code:"5.9", title:"[DEBUG] .Length sur une List<T>", kind:"debug", biome:"ocean", cardId:"p_s5", docId:"poo_comp", objective:"Ce code utilise .Length au lieu de .Count sur une List<Drone> et renvoie 0 au lieu de la moyenne ! Corrige-le.", hint:"En C#, une List<T> utilise .Count et un cast (double).", shinyRule:"Corriger du 1er coup.", starter:"using System;\nusing System.Collections.Generic;\nnamespace PooComp {\n    class Drone { public int Energie { get; set; } public Drone(int e) { Energie = e; } }\n    class Base {\n        private List<Drone> _d = new List<Drone>();\n        public void Ajouter(Drone d) { _d.Add(d); }\n        public double Moyenne() {\n            if (_d.Length == 0) return 0;\n            int s = 0;\n            foreach (Drone d in _d) s += d.Energie;\n            return s / _d.Length;\n        }\n    }\n}", mustHave:[{re:/\.Count\b/, msg:"Utilise .Count sur une List<T> !", docId:"poo_comp"}], tests:[{label:"[5, 2] -> 3.5", callMain:false, assert:"const b=new Base(); b.Ajouter(new Drone(5)); b.Ajouter(new Drone(2)); return Math.abs(b.Moyenne()-3.5)<0.001;"}]},
  {id:"p_5_10", sector:5, code:"5.10", title:"[BOSS POO 5] Inventaire & Poids Max", kind:"boss", biome:"ocean", cardId:"p_s5", docId:"poo_comp", objective:"Dans Cargo(int poidsMax), complète Charger(Caisse c) : ajoute c dans _caisses et retourne true UNIQUEMENT si PoidsActuel() + c.Poids <= PoidsMax, sinon false.", hint:"Calcule PoidsActuel() avec foreach, puis vérifie avant _caisses.Add(c).", shinyRule:"Respect de la capacité maximale.", starter:"using System;\nusing System.Collections.Generic;\nnamespace PooComp {\n    class Caisse { public int Poids { get; set; } public Caisse(int p) { Poids = p; } }\n    class Cargo {\n        private List<Caisse> _caisses = new List<Caisse>();\n        public int PoidsMax { get; }\n        public Cargo(int max) { PoidsMax = max; }\n        public int PoidsActuel() {\n            int s = 0;\n            foreach (Caisse c in _caisses) s += c.Poids;\n            return s;\n        }\n        public bool Charger(Caisse c) {\n            return false;\n        }\n    }\n}", tests:[{label:"Max 50 : +30 OK, +25 refusé, +20 OK", callMain:false, assert:"const g=new Cargo(50); return g.Charger(new Caisse(30))===true && g.Charger(new Caisse(25))===false && g.Charger(new Caisse(20))===true && g.PoidsActuel()===50;"}]},

  // ================= POO SECTEUR 6 : HÉRITAGE & BASE =================
  {
    id:'p_6_1', sector:6, code:'6.1', title:'Héritage Simple (:)', kind:'normal', biome:'glacier', cardId:'p_s6', docId:'poo_inh',
    objective:"Crée la classe 'Chasseur' qui hérite de 'Vaisseau' et ajoute une auto-propriété 'public int Missiles { get; set; }'.",
    hint:"class Chasseur : Vaisseau { public int Missiles { get; set; } }",
    shinyRule:"Utiliser l'héritage : Vaisseau.",
    starter:"using System;\nnamespace PooInh {\n    class Vaisseau { public string Nom { get; set; } }\n    // Crée class Chasseur : Vaisseau ici\n}",
    mustHave:[{ re:/class\s+Chasseur\s*:\s*Vaisseau/, msg:"Déclare 'class Chasseur : Vaisseau'.", docId:'poo_inh' }],
    tests:[{ label:"Chasseur hérite de Nom et a Missiles", callMain:false, assert:"const c=new Chasseur(); c.Nom='X-Wing'; c.Missiles=4; return c instanceof Vaisseau && c.Nom==='X-Wing' && c.Missiles===4;" }]
  },
  {
    id:'p_6_2', sector:6, code:'6.2', title:'Chaînage : base(...)', kind:'normal', biome:'glacier', cardId:'p_s6', docId:'poo_inh',
    objective:"Complète le constructeur de Chasseur(string nom, int vie, int missiles) en appelant ': base(nom, vie)' puis en initialisant Missiles.",
    hint:"public Chasseur(string nom, int vie, int missiles) : base(nom, vie) { Missiles = missiles; }",
    shinyRule:"Utiliser : base(nom, vie).",
    starter:"using System;\nnamespace PooInh {\n    class Vaisseau {\n        public string Nom { get; set; }\n        public int Vie { get; set; }\n        public Vaisseau(string nom, int vie) { Nom = nom; Vie = vie; }\n    }\n    class Chasseur : Vaisseau {\n        public int Missiles { get; set; }\n        // Constructeur avec : base(nom, vie)\n    }\n}",
    mustHave:[{ re:/:\s*base\s*\(/, msg:"Utilise ': base(nom, vie)' pour appeler le constructeur parent !", docId:'poo_inh' }],
    tests:[{ label:"Chasseur('Aigle', 80, 6)", callMain:false, assert:"const c=new Chasseur('Aigle',80,6); return c.Nom==='Aigle' && c.Vie===80 && c.Missiles===6;" }]
  },
  {
    id:'p_6_3', sector:6, code:'6.3', title:'[DEBUG] Champ Private vs Protected', kind:'debug', biome:'glacier', cardId:'p_s6', docId:'poo_inh',
    objective:"La classe fille Cargo veut accéder au champ _vie de Vaisseau, mais il est 'private'. Change sa visibilité en 'protected' !",
    hint:"Remplace 'private int _vie;' par 'protected int _vie;'.",
    shinyRule:"Utiliser protected (et pas public) pour garder l'encapsulation.",
    starter:"using System;\nnamespace PooInh {\n    class Vaisseau {\n        private int _vie;\n        public int Vie { get { return _vie; } }\n        public Vaisseau(int v) { _vie = v; }\n    }\n    class Cargo : Vaisseau {\n        public Cargo(int v) : base(v) { }\n        public void Renforcer() { _vie += 50; }\n    }\n}",
    mustHave:[{ re:/protected\s+int\s+_vie/, msg:"Passe '_vie' en 'protected int _vie;' !", docId:'poo_inh' }],
    tests:[{ label:"Cargo(100).Renforcer() -> Vie 150", callMain:false, assert:"const c=new Cargo(100); c.Renforcer(); return c.Vie===150;" }]
  },
  {
    id:'p_6_4', sector:6, code:'6.4', title:'Deux Classes Filles', kind:'normal', biome:'glacier', cardId:'p_s6', docId:'poo_inh',
    objective:"Crée deux classes héritant de Vaisseau : 'Chasseur' avec Tirer() retournant 30, et 'Cargo' avec Capacite() retournant 500.",
    hint:"Chacune appelle : base(nom) dans son constructeur.",
    shinyRule:"Deux classes filles propres avec : base.",
    starter:"using System;\nnamespace PooInh {\n    class Vaisseau {\n        public string Nom { get; set; }\n        public Vaisseau(string n) { Nom = n; }\n    }\n    // Déclare Chasseur et Cargo ici\n}",
    tests:[{ label:"Chasseur & Cargo valides", callMain:false, assert:"const a=new Chasseur('F1'), b=new Cargo('C1'); return a instanceof Vaisseau && b instanceof Vaisseau && a.Tirer()===30 && b.Capacite()===500;" }]
  },
  {
    id:'p_6_5', sector:6, code:'6.5', title:'[GARDIEN] Hiérarchie à 3 Niveaux', kind:'boss', biome:'glacier', cardId:'p_s6', docId:'poo_inh',
    objective:"Complète la chaîne Entite(Nom) -> Vaisseau(Nom, Vie) -> Croiseur(Nom, Vie, Canons) avec les appels : base(...).",
    hint:"Croiseur hérite de Vaisseau et appelle : base(nom, vie).",
    shinyRule:"Chaîne d'héritage complète du 1er coup.",
    starter:"using System;\nnamespace PooInh {\n    class Entite { public string Nom { get; set; } public Entite(string n) { Nom = n; } }\n    class Vaisseau : Entite { public int Vie { get; set; } public Vaisseau(string n, int v) : base(n) { Vie = v; } }\n    // Crée Croiseur : Vaisseau ici\n}",
    mustHave:[{ re:/class\s+Croiseur\s*:\s*Vaisseau/, msg:"Croiseur doit hériter de Vaisseau.", docId:'poo_inh' }],
    tests:[{ label:"Croiseur('Perseus',300,6)", callMain:false, assert:"const c=new Croiseur('Perseus',300,6); return c instanceof Entite && c instanceof Vaisseau && c.Nom==='Perseus' && c.Vie===300 && c.Canons===6;" }]
  },
  {id:"p_6_6", sector:6, code:"6.6", title:"Méthode Spécialisée en Héritage", kind:"normal", biome:"glacier", cardId:"p_s6", docId:"poo_inh", objective:"Crée 'SondeMiniere : Sonde' avec un constructeur (string nom, int bonus) : base(nom) et une méthode 'public int Miner() { return 10 + Bonus; }'.", hint:"Stocke public int Bonus { get; set; }.", shinyRule:"Héritage + : base(nom).", starter:"using System;\nnamespace PooInh {\n    class Sonde { public string Nom { get; set; } public Sonde(string n) { Nom = n; } }\n    // Crée SondeMiniere : Sonde\n}", mustHave:[{re:/class\s+SondeMiniere\s*:\s*Sonde/, msg:"Hérite de Sonde.", docId:"poo_inh"}, {re:/:\s*base\s*\(/, msg:"Appelle : base(nom).", docId:"poo_inh"}], tests:[{label:"Miner() == 25", callMain:false, assert:"const s=new SondeMiniere('M1',15); return s instanceof Sonde && s.Nom==='M1' && s.Miner()===25;"}]},
  {id:"p_6_7", sector:6, code:"6.7", title:"Accès Protected dans Classe Fille", kind:"normal", biome:"glacier", cardId:"p_s6", docId:"poo_inh", objective:"Dans 'BouclierLourd : Bouclier', utilise le champ protected _charge pour écrire 'public void Surcharger() { _charge += 40; }'.", hint:"Appelle : base(c) dans le constructeur.", shinyRule:"Utiliser _charge directement.", starter:"using System;\nnamespace PooInh {\n    class Bouclier {\n        protected int _charge;\n        public int Charge { get { return _charge; } }\n        public Bouclier(int c) { _charge = c; }\n    }\n    // Crée BouclierLourd : Bouclier\n}", tests:[{label:"60 -> Surcharger() -> 100", callMain:false, assert:"const b=new BouclierLourd(60); b.Surcharger(); return b instanceof Bouclier && b.Charge===100;"}]},
  {id:"p_6_8", sector:6, code:"6.8", title:"Héritage & ToString()", kind:"normal", biome:"glacier", cardId:"p_s6", docId:"poo_inh", objective:"Dans 'PiloteElite : Pilote', redéfinis ToString() pour retourner \"[ELITE] \" + base.ToString().", hint:"public override string ToString() { return \"[ELITE] \" + base.ToString(); }", shinyRule:"Utiliser base.ToString().", starter:"using System;\nnamespace PooInh {\n    class Pilote {\n        public string Nom { get; set; }\n        public Pilote(string n) { Nom = n; }\n        public override string ToString() { return Nom; }\n    }\n    class PiloteElite : Pilote {\n        public PiloteElite(string n) : base(n) { }\n        // Redéfinis ToString()\n    }\n}", mustHave:[{re:/base\.ToString\s*\(/, msg:"Appelle base.ToString() !", docId:"poo_inh"}], tests:[{label:"[ELITE] Nova", callMain:false, assert:"return new PiloteElite('Nova').ToString()==='[ELITE] Nova';"}]},
  {id:"p_6_9", sector:6, code:"6.9", title:"[DEBUG] Oubli de : base(...)", kind:"debug", biome:"glacier", cardId:"p_s6", docId:"poo_inh", objective:"Le constructeur de Chasseur oublie d'appeler ': base(nom)' et Nom reste vide ! Corrige-le.", hint:"Ajoute : base(nom) au constructeur de Chasseur.", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace PooInh {\n    class Vaisseau { public string Nom { get; set; } public Vaisseau(string nom) { Nom = nom; } }\n    class Chasseur : Vaisseau {\n        public int Vitesse { get; set; }\n        public Chasseur(string nom, int v) { Vitesse = v; }\n    }\n}", mustHave:[{re:/:\s*base\s*\(\s*nom\s*\)/, msg:"Ajoute ': base(nom)' !", docId:"poo_inh"}], tests:[{label:"Nom='Faucon', Vitesse=200", callMain:false, assert:"const c=new Chasseur('Faucon',200); return c.Nom==='Faucon' && c.Vitesse===200;"}]},
  {id:"p_6_10", sector:6, code:"6.10", title:"[BOSS POO 6] Arbre de Compétences", kind:"boss", biome:"glacier", cardId:"p_s6", docId:"poo_inh", objective:"Crée 'VaisseauGuerre : Vaisseau' (avec Canons, constructeur (nom, vie, canons) : base(nom, vie)) puis 'Cuirasse : VaisseauGuerre' (avec Bouclier, constructeur (nom, vie, canons, bouclier) : base(nom, vie, canons)).", hint:"Chaîne les 2 niveaux avec : base(...).", shinyRule:"Hiérarchie 3 niveaux sans erreur.", starter:"using System;\nnamespace PooInh {\n    class Vaisseau { public string Nom { get; set; } public int Vie { get; set; } public Vaisseau(string n, int v) { Nom = n; Vie = v; } }\n    // Crée VaisseauGuerre et Cuirasse\n}", tests:[{label:"Cuirasse hérite de tout", callMain:false, assert:"const c=new Cuirasse('Titan',500,8,200); return c instanceof Vaisseau && c instanceof VaisseauGuerre && c.Nom==='Titan' && c.Vie===500 && c.Canons===8 && c.Bouclier===200;"}]},

  // ================= POO SECTEUR 7 : POLYMORPHISME =================
  {
    id:'p_7_1', sector:7, code:'7.1', title:'virtual & override', kind:'normal', biome:'fleet', cardId:'p_s7', docId:'poo_poly',
    objective:"Dans Vaisseau, la méthode 'public virtual int Puissance()' retourne 10. Redéfinis-la avec 'override' dans Croiseur pour qu'elle retourne 45.",
    hint:"public override int Puissance() { return 45; }",
    shinyRule:"Utiliser le mot-clé override.",
    starter:"using System;\nnamespace PooPoly {\n    class Vaisseau {\n        public virtual int Puissance() { return 10; }\n    }\n    class Croiseur : Vaisseau {\n        // Redéfinis Puissance() ici\n    }\n}",
    mustHave:[{ re:/public\s+override\s+int\s+Puissance\s*\(/, msg:"Utilise 'public override int Puissance()'.", docId:'poo_poly' }],
    tests:[{ label:"Vaisseau=10, Croiseur=45", callMain:false, assert:"return new Vaisseau().Puissance()===10 && new Croiseur().Puissance()===45;" }]
  },
  {
    id:'p_7_2', sector:7, code:'7.2', title:'Liste Polymorphe', kind:'normal', biome:'fleet', cardId:'p_s7', docId:'poo_poly',
    objective:"Complète PuissanceFlotte(List<Vaisseau> liste) qui additionne v.Puissance() pour tous les vaisseaux (Chasseur=20, Croiseur=50) grâce au polymorphisme.",
    hint:"foreach (Vaisseau v in liste) total += v.Puissance();",
    shinyRule:"Exploiter le polymorphisme sans if sur les types.",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace PooPoly {\n    class Vaisseau { public virtual int Puissance() { return 10; } }\n    class Chasseur : Vaisseau { public override int Puissance() { return 20; } }\n    class Croiseur : Vaisseau { public override int Puissance() { return 50; } }\n    class Program {\n        static int PuissanceFlotte(List<Vaisseau> liste) {\n            int total = 0;\n            return total;\n        }\n    }\n}",
    tests:[{ label:"[Vaisseau, Chasseur, Croiseur] -> 80", callMain:false, assert:"return PuissanceFlotte([new Vaisseau(), new Chasseur(), new Croiseur()])===80;" }]
  },
  {
    id:'p_7_3', sector:7, code:'7.3', title:'[DEBUG] Oubli de virtual / override', kind:'debug', biome:'fleet', cardId:'p_s7', docId:'poo_poly',
    objective:"Le polymorphisme est cassé : il manque 'virtual' dans Unite et 'override' dans Sniper ! Ajoute les deux mots-clés.",
    hint:"public virtual int Degats() dans Unite, public override int Degats() dans Sniper.",
    shinyRule:"Corriger les deux mots-clés du 1er coup.",
    starter:"using System;\nnamespace PooPoly {\n    class Unite {\n        public int Degats() { return 5; }\n    }\n    class Sniper : Unite {\n        public int Degats() { return 40; }\n    }\n}",
    mustHave:[{ re:/public\s+virtual\s+int\s+Degats/, msg:"Ajoute 'virtual' dans Unite !", docId:'poo_poly' },{ re:/public\s+override\s+int\s+Degats/, msg:"Ajoute 'override' dans Sniper !", docId:'poo_poly' }],
    tests:[{ label:"Unite=5, Sniper=40", callMain:false, assert:"return new Unite().Degats()===5 && new Sniper().Degats()===40;" }]
  },
  {
    id:'p_7_4', sector:7, code:'7.4', title:'Classe Abstract', kind:'normal', biome:'fleet', cardId:'p_s7', docId:'poo_poly',
    objective:"Rends la classe Unite 'abstract' avec 'public abstract string Action();', puis crée 'Medecin : Unite' dont Action() retourne \"SOIN\".",
    hint:"abstract class Unite { public abstract string Action(); }",
    shinyRule:"Utiliser abstract + override.",
    starter:"using System;\nnamespace PooPoly {\n    abstract class Unite {\n        public abstract string Action();\n    }\n    // Crée class Medecin : Unite ici\n}",
    mustHave:[{ re:/abstract\s+class\s+Unite/, msg:"Conserve 'abstract class Unite'.", docId:'poo_poly' },{ re:/public\s+override\s+string\s+Action/, msg:"Redéfinis 'public override string Action()'.", docId:'poo_poly' }],
    tests:[{ label:"Medecin.Action() == 'SOIN'", callMain:false, assert:"const m=new Medecin(); return m instanceof Unite && m.Action()==='SOIN';" }]
  },
  {
    id:'p_7_5', sector:7, code:'7.5', title:'[GARDIEN] Interface IReparable', kind:'boss', biome:'fleet', cardId:'p_s7', docId:'poo_poly',
    objective:"Implémente l'interface IReparable dans Station (Vie += pts) et dans Drone (Vie += pts * 2).",
    hint:"class Station : IReparable { ... public void Reparer(int pts) { Vie += pts; } }",
    shinyRule:"Implémenter l'interface sur les deux classes.",
    starter:"using System;\nnamespace PooPoly {\n    interface IReparable { void Reparer(int pts); }\n    class Station : IReparable {\n        public int Vie { get; set; }\n        public Station(int v) { Vie = v; }\n        // Implémente Reparer(int pts)\n    }\n    class Drone : IReparable {\n        public int Vie { get; set; }\n        public Drone(int v) { Vie = v; }\n        // Implémente Reparer(int pts)\n    }\n}",
    mustHave:[{ re:/interface\s+IReparable/, msg:"Conserve l'interface IReparable.", docId:'poo_poly' }],
    tests:[{ label:"Station(+10) et Drone(+20)", callMain:false, assert:"const s=new Station(50), d=new Drone(10); s.Reparer(10); d.Reparer(10); return s.Vie===60 && d.Vie===30;" }]
  },
  {id:"p_7_6", sector:7, code:"7.6", title:"Polymorphisme + base.Methode()", kind:"normal", biome:"fleet", cardId:"p_s7", docId:"poo_poly", objective:"Dans 'TurboMoteur : Moteur', redéfinis Puissance() pour retourner base.Puissance() * 2.", hint:"public override int Puissance() { return base.Puissance() * 2; }", shinyRule:"Utiliser base.Puissance().", starter:"using System;\nnamespace PooPoly {\n    class Moteur { public virtual int Puissance() { return 30; } }\n    class TurboMoteur : Moteur {\n        // Redéfinis Puissance()\n    }\n}", mustHave:[{re:/base\.Puissance\s*\(/, msg:"Utilise base.Puissance().", docId:"poo_poly"}], tests:[{label:"Moteur=30, Turbo=60", callMain:false, assert:"return new Moteur().Puissance()===30 && new TurboMoteur().Puissance()===60;"}]},
  {id:"p_7_7", sector:7, code:"7.7", title:"Interface IAffichable", kind:"normal", biome:"fleet", cardId:"p_s7", docId:"poo_poly", objective:"Implémente 'interface IAffichable { string Resume(); }' dans 'Planete' (retourne \"P:\" + Nom) et 'Etoile' (retourne \"E:\" + Nom).", hint:"public string Resume() { return ...; }", shinyRule:"Implémenter sur les deux classes.", starter:"using System;\nnamespace PooPoly {\n    interface IAffichable { string Resume(); }\n    class Planete : IAffichable { public string Nom { get; set; } public Planete(string n) { Nom = n; } }\n    class Etoile : IAffichable { public string Nom { get; set; } public Etoile(string n) { Nom = n; } }\n}", tests:[{label:"P:Terre et E:Soleil", callMain:false, assert:"return new Planete('Terre').Resume()==='P:Terre' && new Etoile('Soleil').Resume()==='E:Soleil';"}]},
  {id:"p_7_8", sector:7, code:"7.8", title:"Formes Abstraites (Aire)", kind:"normal", biome:"fleet", cardId:"p_s7", docId:"poo_poly", objective:"À partir de 'abstract class Forme { public abstract int Aire(); }', crée 'Carre(int c)' et 'Rectangle(int w, int h)' et complète AireTotale(List<Forme> formes).", hint:"foreach (Forme f in formes) s += f.Aire();", shinyRule:"Polymorphisme sur abstract class.", starter:"using System;\nusing System.Collections.Generic;\nnamespace PooPoly {\n    abstract class Forme { public abstract int Aire(); }\n    // Crée Carre et Rectangle\n    class Program {\n        static int AireTotale(List<Forme> formes) {\n            int s = 0;\n            return s;\n        }\n    }\n}", tests:[{label:"Carre(4)=16 + Rect(3,5)=15 -> 31", callMain:false, assert:"return AireTotale([new Carre(4), new Rectangle(3,5)])===31;"}]},
  {id:"p_7_9", sector:7, code:"7.9", title:"[DEBUG] Contrat d'Interface Incomplet", kind:"debug", biome:"fleet", cardId:"p_s7", docId:"poo_poly", objective:"La classe Bouclier implémente IRechargeable mais oublie la méthode EstPlein() ! Complète-la (Charge >= 100).", hint:"Ajoute public bool EstPlein() { return Charge >= 100; }", shinyRule:"Respecter tout le contrat d'interface.", starter:"using System;\nnamespace PooPoly {\n    interface IRechargeable { void Charger(int x); bool EstPlein(); }\n    class Bouclier : IRechargeable {\n        public int Charge { get; set; }\n        public void Charger(int x) { Charge += x; }\n    }\n}", tests:[{label:"Charger(60)->false, +50->true", callMain:false, assert:"const b=new Bouclier(); b.Charger(60); const r1=b.EstPlein(); b.Charger(50); return r1===false && b.EstPlein()===true;"}]},
  {id:"p_7_10", sector:7, code:"7.10", title:"[BOSS POO 7] Double Interface", kind:"boss", biome:"fleet", cardId:"p_s7", docId:"poo_poly", objective:"Crée 'DroneCombat : IArme, IReparable' avec Vie (int), Tirer() retournant 25, et Reparer(int p) ajoutant p à Vie.", hint:"class DroneCombat : IArme, IReparable { ... }", shinyRule:"Implémenter les deux interfaces.", starter:"using System;\nnamespace PooPoly {\n    interface IArme { int Tirer(); }\n    interface IReparable { void Reparer(int p); }\n    // Crée DroneCombat : IArme, IReparable\n}", tests:[{label:"Tirer=25, Reparer(+15)", callMain:false, assert:"const d=new DroneCombat(40); d.Reparer(15); return d.Tirer()===25 && d.Vie===55;"}]},

  // ================= POO SECTEUR 8 : ARCHITECTE SUPRÊME (BOSS) =================
  {
    id:'p_8_1', sector:8, code:'8.1', title:'Phase 1 : Base Abstraite Encapsulée', kind:'normal', biome:'boss', cardId:'p_s8', docId:'poo_poly',
    objective:"Complète abstract class UniteSpatiale avec private int _vie, propriété Vie bornée >= 0, et public abstract int Attaque(). Crée 'Sonde : UniteSpatiale' avec Attaque() => 15.",
    hint:"Sonde appelle : base(vie) et redéfinit public override int Attaque().",
    shinyRule:"Encapsulation + abstract + override.",
    starter:"using System;\nnamespace BossPoo {\n    abstract class UniteSpatiale {\n        private int _vie;\n        public int Vie { get { return _vie; } set { _vie = value < 0 ? 0 : value; } }\n        public UniteSpatiale(int v) { Vie = v; }\n        public abstract int Attaque();\n    }\n    // Crée Sonde : UniteSpatiale\n}",
    tests:[{ label:"Sonde(-5) -> Vie=0, Attaque=15", callMain:false, assert:"const s=new Sonde(-5); return s.Vie===0 && s.Attaque()===15;" }]
  },
  {
    id:'p_8_2', sector:8, code:'8.2', title:'Phase 2 : Duo Polymorphe', kind:'normal', biome:'boss', cardId:'p_s8', docId:'poo_poly',
    objective:"Crée 'Intercepteur : Unite' (Attaque() = 25) et 'Fregate : Unite' (Attaque() = 40), tous deux avec constructeur (string nom) : base(nom).",
    hint:"Utilise : base(nom) et public override int Attaque().",
    shinyRule:"Zéro erreur sur les deux classes.",
    starter:"using System;\nnamespace BossPoo {\n    abstract class Unite {\n        public string Nom { get; set; }\n        public Unite(string n) { Nom = n; }\n        public abstract int Attaque();\n    }\n    // Crée Intercepteur et Fregate\n}",
    tests:[{ label:"Intercepteur=25, Fregate=40", callMain:false, assert:"const a=new Intercepteur('I1'), b=new Fregate('F1'); return a.Nom==='I1' && a.Attaque()===25 && b.Nom==='F1' && b.Attaque()===40;" }]
  },
  {
    id:'p_8_3', sector:8, code:'8.3', title:'[DEBUG] Architecture Brisée', kind:'debug', biome:'boss', cardId:'p_s8', docId:'poo_inh',
    objective:"Répare les 3 bugs POO : 1) _bonus doit être protected, 2) constructeur fille manque : base(b), 3) Calcul() manque virtual/override.",
    hint:"Vérifie protected, : base(b), virtual et override.",
    shinyRule:"Réparer les 3 bugs du 1er coup.",
    starter:"using System;\nnamespace BossPoo {\n    class BaseArme {\n        private int _bonus;\n        public BaseArme(int b) { _bonus = b; }\n        public int Calcul() { return _bonus; }\n    }\n    class MegaCanon : BaseArme {\n        public MegaCanon(int b) { }\n        public int Calcul() { return _bonus * 3; }\n    }\n}",
    mustHave:[{ re:/protected\s+int\s+_bonus/, msg:"Passe _bonus en protected.", docId:'poo_inh' },{ re:/:\s*base\s*\(/, msg:"Ajoute : base(b).", docId:'poo_inh' },{ re:/override\s+int\s+Calcul/, msg:"Ajoute virtual/override sur Calcul().", docId:'poo_poly' }],
    tests:[{ label:"MegaCanon(10).Calcul() == 30", callMain:false, assert:"return new MegaCanon(10).Calcul()===30;" }]
  },
  {
    id:'p_8_4', sector:8, code:'8.4', title:'Phase 4 : Escadrille & Interface', kind:'normal', biome:'boss', cardId:'p_s8', docId:'poo_poly',
    objective:"Complète Escadrille.ReparerTout(int pts) pour appeler u.Reparer(pts) sur chaque élément de _unites.",
    hint:"foreach (Vaisseau u in _unites) u.Reparer(pts);",
    shinyRule:"Utiliser foreach sur la liste d'objets.",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace BossPoo {\n    interface IReparable { void Reparer(int pts); }\n    class Vaisseau : IReparable {\n        public int Vie { get; set; }\n        public Vaisseau(int v) { Vie = v; }\n        public void Reparer(int pts) { Vie += pts; }\n    }\n    class Escadrille {\n        private List<Vaisseau> _unites = new List<Vaisseau>();\n        public void Ajouter(Vaisseau v) { _unites.Add(v); }\n        public void ReparerTout(int pts) {\n            // Complète ici\n        }\n        public int VieTotale() { int s=0; foreach(Vaisseau u in _unites) s+=u.Vie; return s; }\n    }\n}",
    tests:[{ label:"(10,20) + 15 chacun -> 60", callMain:false, assert:"const e=new Escadrille(); e.Ajouter(new Vaisseau(10)); e.Ajouter(new Vaisseau(20)); e.ReparerTout(15); return e.VieTotale()===60;" }]
  },
  {
    id:'p_8_5', sector:8, code:'8.5', title:'[BOSS FINAL POO] Bataille de Kryx', kind:'boss', biome:'boss', cardId:'p_s8', docId:'poo_poly',
    objective:"Complète Flotte.FrapperBoss(Boss kryx) : chaque vaisseau de _unites inflige v.Puissance() dégâts à kryx (via kryx.Subir(v.Puissance())). Retourne true si kryx.EstVaincu vaut true.",
    hint:"foreach (Vaisseau v in _unites) kryx.Subir(v.Puissance()); return kryx.EstVaincu;",
    shinyRule:"Synthèse POO parfaite du 1er coup !",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace BossPoo {\n    class Boss {\n        private int _vie;\n        public int Vie { get { return _vie; } }\n        public bool EstVaincu => _vie <= 0;\n        public Boss(int v) { _vie = v; }\n        public void Subir(int d) { _vie = _vie - d < 0 ? 0 : _vie - d; }\n    }\n    abstract class Vaisseau { public abstract int Puissance(); }\n    class Chasseur : Vaisseau { public override int Puissance() { return 25; } }\n    class Croiseur : Vaisseau { public override int Puissance() { return 60; } }\n    class Flotte {\n        private List<Vaisseau> _unites = new List<Vaisseau>();\n        public void Ajouter(Vaisseau v) { _unites.Add(v); }\n        public bool FrapperBoss(Boss kryx) {\n            return false;\n        }\n    }\n}",
    tests:[
      { label:"25+60=85 vs Boss(80) -> Vaincu!", callMain:false, assert:"const f=new Flotte(); f.Ajouter(new Chasseur()); f.Ajouter(new Croiseur()); const b=new Boss(80); return f.FrapperBoss(b)===true && b.Vie===0;" },
      { label:"25 vs Boss(80) -> Non vaincu", callMain:false, assert:"const f=new Flotte(); f.Ajouter(new Chasseur()); const b=new Boss(80); return f.FrapperBoss(b)===false && b.Vie===55;" }
    ]
  },
  {id:"p_8_6", sector:8, code:"8.6", title:"Phase 6 : Soigneur Polymorphe", kind:"normal", biome:"boss", cardId:"p_s8", docId:"poo_poly", objective:"Crée 'FregateSoin : Unite' qui redéfinit Action() pour retourner +30 (soin) et 'Bombardier : Unite' pour retourner -50 (dégâts). Complète Bilan(List<Unite> u).", hint:"Additionne tous les u.Action().", shinyRule:"Polymorphisme propre.", starter:"using System;\nusing System.Collections.Generic;\nnamespace BossPoo {\n    abstract class Unite { public abstract int Action(); }\n    // Crée FregateSoin et Bombardier\n    class Program {\n        static int Bilan(List<Unite> liste) { int s = 0; foreach (Unite u in liste) s += u.Action(); return s; }\n    }\n}", tests:[{label:"+30 + -50 + +30 == +10", callMain:false, assert:"return Bilan([new FregateSoin(), new Bombardier(), new FregateSoin()])===10;"}]},
  {id:"p_8_7", sector:8, code:"8.7", title:"Phase 7 : Réacteur Encapsulé + Héritage", kind:"normal", biome:"boss", cardId:"p_s8", docId:"poo_inh", objective:"À partir de Reacteur (protected int _energie, Energie >= 0), crée 'ReacteurSolaire : Reacteur' avec 'public void Absorber(int x) { if (x > 0) _energie += x * 2; }'.", hint:"N'oublie pas : base(e) dans le constructeur.", shinyRule:"Combine protected + : base.", starter:"using System;\nnamespace BossPoo {\n    class Reacteur {\n        protected int _energie;\n        public int Energie { get { return _energie; } }\n        public Reacteur(int e) { _energie = e < 0 ? 0 : e; }\n    }\n    // Crée ReacteurSolaire : Reacteur\n}", tests:[{label:"10 + Absorber(15) -> 40", callMain:false, assert:"const r=new ReacteurSolaire(10); r.Absorber(15); r.Absorber(-5); return r instanceof Reacteur && r.Energie===40;"}]},
  {id:"p_8_8", sector:8, code:"8.8", title:"Phase 8 : Flotte Filtrée", kind:"normal", biome:"boss", cardId:"p_s8", docId:"poo_comp", objective:"Dans Armee, complète PuissanceVivants() qui additionne u.Puissance() UNIQUEMENT pour les unités ayant u.Vie > 0.", hint:"foreach (Unite u in _unites) if (u.Vie > 0) s += u.Puissance();", shinyRule:"Combine List<T>, polymorphisme et filtre.", starter:"using System;\nusing System.Collections.Generic;\nnamespace BossPoo {\n    abstract class Unite { public int Vie { get; set; } public Unite(int v) { Vie = v; } public abstract int Puissance(); }\n    class Laser : Unite { public Laser(int v) : base(v) { } public override int Puissance() { return 20; } }\n    class Canon : Unite { public Canon(int v) : base(v) { } public override int Puissance() { return 50; } }\n    class Armee {\n        private List<Unite> _unites = new List<Unite>();\n        public void Ajouter(Unite u) { _unites.Add(u); }\n        public int PuissanceVivants() { return 0; }\n    }\n}", tests:[{label:"Laser(10) + Canon(0) + Canon(30) -> 70", callMain:false, assert:"const a=new Armee(); a.Ajouter(new Laser(10)); a.Ajouter(new Canon(0)); a.Ajouter(new Canon(30)); return a.PuissanceVivants()===70;"}]},
  {id:"p_8_9", sector:8, code:"8.9", title:"[DEBUG] Polymorphisme Saboté", kind:"debug", biome:"boss", cardId:"p_s8", docId:"poo_poly", objective:"Répare les 2 bugs : 1) Degats() dans Arme doit être virtual, 2) SuperLaser.Degats() doit utiliser override et base.Degats() * 2.", hint:"Ajoute virtual dans Arme et override dans SuperLaser.", shinyRule:"Corriger du 1er coup.", starter:"using System;\nnamespace BossPoo {\n    class Arme { public int Degats() { return 15; } }\n    class SuperLaser : Arme { public int Degats() { return base.Degats() * 2; } }\n}", mustHave:[{re:/virtual\s+int\s+Degats/, msg:"Ajoute virtual dans Arme.", docId:"poo_poly"}, {re:/override\s+int\s+Degats/, msg:"Ajoute override dans SuperLaser.", docId:"poo_poly"}], tests:[{label:"Arme=15, SuperLaser=30", callMain:false, assert:"return new Arme().Degats()===15 && new SuperLaser().Degats()===30;"}]},
  {id:"p_8_10", sector:8, code:"8.10", title:"[BOSS ULTIME POO] Commandement Auralis", kind:"boss", biome:"boss", cardId:"p_s8", docId:"poo_poly", objective:"Complète Commandement.LancerAssaut(Boss kryx) : répare d'abord chaque unité (+10 PV via u.Reparer(10)), puis chaque unité vivante (u.Vie > 0) frappe kryx de u.Puissance(). Retourne kryx.EstVaincu.", hint:"Utilise foreach sur _unites : u.Reparer(10); if (u.Vie > 0) kryx.Subir(u.Puissance());", shinyRule:"Maîtrise POO absolue du 1er coup !", starter:"using System;\nusing System.Collections.Generic;\nnamespace BossPoo {\n    interface IReparable { void Reparer(int pts); }\n    class Boss {\n        private int _vie;\n        public int Vie { get { return _vie; } }\n        public bool EstVaincu => _vie <= 0;\n        public Boss(int v) { _vie = v; }\n        public void Subir(int d) { _vie = _vie - d < 0 ? 0 : _vie - d; }\n    }\n    abstract class Unite : IReparable {\n        public int Vie { get; set; }\n        public Unite(int v) { Vie = v; }\n        public void Reparer(int pts) { if (Vie > 0) Vie += pts; }\n        public abstract int Puissance();\n    }\n    class Chasseur : Unite { public Chasseur(int v) : base(v) { } public override int Puissance() { return 30; } }\n    class Croiseur : Unite { public Croiseur(int v) : base(v) { } public override int Puissance() { return 70; } }\n    class Commandement {\n        private List<Unite> _unites = new List<Unite>();\n        public void Ajouter(Unite u) { _unites.Add(u); }\n        public bool LancerAssaut(Boss kryx) {\n            return false;\n        }\n    }\n}", tests:[{label:"Chasseur(20)+Croiseur(50)+Chasseur(0) -> 100 dmg vs Boss(95) -> Vaincu!", callMain:false, assert:"const cmd=new Commandement(); const c1=new Chasseur(20), c2=new Croiseur(50), c3=new Chasseur(0); cmd.Ajouter(c1); cmd.Ajouter(c2); cmd.Ajouter(c3); const b=new Boss(95); return cmd.LancerAssaut(b)===true && c1.Vie===30 && c3.Vie===0 && b.Vie===0;"}]},

  // ================= VOIE ASTRALE POO (2 DÉFIS) =================
  {
    id:'p_a_1', sector:9, code:'★.1', title:'[ASTRAL POO] Inventaire Polymorphe', kind:'boss', biome:'astral', cardId:'p_astral', docId:'poo_poly',
    objective:"Crée 'Potion : IUtilisable' (Effet() = 20) et 'MegaPotion : IUtilisable' (Effet() = 50), puis complète SommeEffets(List<IUtilisable> sac).",
    hint:"Implémente l'interface sur les deux classes et parcours sac avec foreach.",
    shinyRule:"Interface + polymorphisme propres.",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace AstralPoo {\n    interface IUtilisable { int Effet(); }\n    // Crée Potion et MegaPotion\n    class Program {\n        static int SommeEffets(List<IUtilisable> sac) {\n            int s = 0;\n            return s;\n        }\n    }\n}",
    tests:[{ label:"Potion(20) + MegaPotion(50) == 70", callMain:false, assert:"return SommeEffets([new Potion(), new MegaPotion()])===70;" }]
  },
  {
    id:'p_a_2', sector:9, code:'★.2', title:'[ASTRAL POO] Chaîne de Filtres', kind:'boss', biome:'astral', cardId:'p_astral', docId:'poo_poly',
    objective:"Crée 'Doubleur : Filtre' (Appliquer(int x) => x * 2) et 'PlusDix : Filtre' (Appliquer(int x) => x + 10). Complète Pipeline(int x, List<Filtre> filtres) qui applique chaque filtre à la suite.",
    hint:"foreach (Filtre f in filtres) x = f.Appliquer(x); return x;",
    shinyRule:"Design pattern Pipeline polymorphe !",
    starter:"using System;\nusing System.Collections.Generic;\nnamespace AstralPoo {\n    abstract class Filtre { public abstract int Appliquer(int x); }\n    // Crée Doubleur et PlusDix\n    class Program {\n        static int Pipeline(int x, List<Filtre> filtres) {\n            return x;\n        }\n    }\n}",
    tests:[{ label:"5 -> *2 -> +10 -> *2 == 40", callMain:false, assert:"return Pipeline(5, [new Doubleur(), new PlusDix(), new Doubleur()])===40;" }]
  }
];

// ============================================================================
