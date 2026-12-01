// ============================================================================
// SUPER C# — GOOGLE APPS SCRIPT v3 (0 € — COMPLET & ANTI-TRICHE)
// ============================================================================
// Nouveautés v3 :
//  • Sauvegarde Cloud automatique par élève (onglet caché "Sauvegardes")
//  • Ouverture des Sommatifs ciblée par classe (ex: "5TID", "5TID, 6TID", "TOUTES", "NON")
//  • Chrono vérifié côté Google Sheet (onglet "Sommatifs_Sessions" — impossible à reset par F5)
//  • Sauvegarde intégrale du code C# de chaque copie (onglet "Copies_Sommatifs")
//  • Compteur Alt-Tab + Collages (Paste) + Dépassement temps + Mise en forme conditionnelle
//  • Générateur de planche de codes prête à imprimer et découper (onglet "Codes_A_Imprimer")
// ============================================================================

const SITE_URL = "https://ljoinnot.github.io/Csharp/";
const SEB_USER_AGENT_TOKEN = "AURALIS-SEB-2026"; // À mettre dans SEB -> Browser -> User Agent (suffixe)
const SOMMATIFS_BANK = {"version": "2026.11.28", "imp": [{"id": "imp_s1", "code": "S1", "chapter": 1, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.1 — Namespace & Console", "scope": "Chapitre 1 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle directive importe l'espace de noms standard contenant Console ?", "opts": ["using System;", "import System;", "include System;", "require System;"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Dans un programme C# classique, quelle est la signature standard du point d'entrée ?", "opts": ["function main()", "static void Main()", "def Main()", "public start()"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si on écrit 'console.WriteLine(\"Hi\");' avec un 'c' minuscule ?", "opts": ["Affiche hi en minuscules", "Affiche Hi normalement", "Erreur de compilation CS0103 (C# est sensible à la casse)", "Avertissement uniquement"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Quelle est la sortie de : Console.Write(\"1\"); Console.WriteLine(\"2\"); Console.Write(\"3\"); ?", "opts": ["Erreur de compilation", "1, 2 et 3 sur trois lignes", "123 sur une seule ligne", "12 sur ligne 1, puis 3 sur ligne 2"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Comment écrire un commentaire sur plusieurs lignes en C# ?", "opts": ["/* commentaire */", "<!-- commentaire -->", "### commentaire ###", "-- commentaire --"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Que produit Console.WriteLine(\"A\\tB\"); ?", "opts": ["A et B sur deux lignes", "A et B séparés par une tabulation", "A\\tB littéralement", "Erreur de syntaxe"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Pourquoi utilise-t-on un 'namespace' dans un projet C# ?", "opts": ["Remplacer la classe Program", "Accélérer la vitesse du processeur", "Éviter les collisions de noms et structurer le code", "Obliger l'usage de boucles"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Laquelle de ces écritures provoque une erreur CS1012 (littéral caractère invalide) ?", "opts": ["Console.WriteLine(\"\");", "Console.WriteLine(\"BONJOUR\");", "Console.WriteLine('B');", "Console.WriteLine('BONJOUR');"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Où doivent être placées les instructions exécutables dans un fichier C# classique avec class Program ?", "opts": ["Dans le corps d'une méthode (ex: Main)", "Directement dans le namespace hors de toute classe", "Avant using System;", "Après la dernière accolade fermante"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Quel symbole délimite un bloc de code en C# ?", "opts": ["[ et ]", "{ et }", "( et )", "< et >"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Que fait Console.WriteLine(); sans argument ?", "opts": ["Efface toute la console", "Provoque une erreur de compilation", "Affiche une ligne vide (retour à la ligne)", "Ferme le programme"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Quelle erreur signale un point-virgule manquant en fin d'instruction ?", "opts": ["DivideByZeroException", "NullReferenceException", "IndexOutOfRangeException", "CS1002 (; attendu)"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_ns", "q": "[CODE C# — 4 pts] Affiche exactement 'CHAPITRE 1 OK' dans Main().", "starter": "using System;\nnamespace Eval1 {\n    class Program {\n        static void Main() {\n            \n        }\n    }\n}", "tests": [{"label": "Sortie CHAPITRE 1 OK", "callMain": true, "assert": "return __lines.join('').trim()==='CHAPITRE 1 OK';", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_ns", "q": "[CODE C# — 4 pts] Dans le namespace 'ExamCh1', utilise Console.Write pour afficher 'C#:' puis 'PRET' sur la ligne 1, puis Console.WriteLine(\"GO\") sur la ligne 2.", "starter": "using System;\nnamespace ExamCh1 {\n    class Program {\n        static void Main() {\n            \n        }\n    }\n}", "tests": [{"label": "2 lignes C#:PRET et GO", "callMain": true, "assert": "return __lines.length===2 && __lines[0]==='C#:PRET' && __lines[1]==='GO';", "hidden": false}]}]}, {"id": "imp_s2", "code": "S2", "chapter": 2, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.2 — Variables, Types & Opérateurs", "scope": "Chapitre 2 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Que vaut '10 / 3 / 2' en arithmétique entière C# ?", "opts": ["1", "1.5", "1.66", "2"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Que vaut '-5 / 2' en C# ?", "opts": ["-3", "-2 (troncature vers zéro)", "-2.5", "2"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Que provoque 'int.Parse(\"12abc\")' à l'exécution en C# ?", "opts": ["Retourne 0", "Retourne 12", "FormatException", "Retourne null"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Que vaut 'Math.Round(2.5)' en C# par défaut (MidpointRounding.ToEven) ?", "opts": ["Erreur", "3", "2.5", "2"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Que vaut 'int a = 2147483647; a++;' en contexte unchecked C# ?", "opts": ["-2147483648 (dépassement cyclique 32 bits)", "2147483648", "0", "2147483647"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Que produit 'double d = 3.14159; Console.WriteLine($\"{d:F2}\");' (culture invariante) ?", "opts": ["3.14159", "3.14", "3", "{d:F2}"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Que provoque 'int a = 1; a = \"abc\";' en C# ?", "opts": ["a devient \"abc\"", "a devient 0", "Erreur de compilation CS0029 (typage statique)", "Convertit automatiquement"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Comment déclarer deux entiers sur une même ligne en C# ?", "opts": ["int (a, b) = 7, 2;", "int a = 7; b = 2;", "var a = 7, b = 2;", "int a = 7, b = 2;"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Quel opérateur permet de forcer un entier 'n' en décimal pour une division réelle ?", "opts": ["(double)n", "double(n)", "toDouble(n)", "cast<double>(n)"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Que vaut '23 % 6' ?", "opts": ["3", "5", "4", "1"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Que produit Console.WriteLine(false); en C# ?", "opts": ["0", "false", "False", "FAUX"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Quelle est la différence entre 'a++' et '++a' dans 'int b = ++a;' (avec a = 4) ?", "opts": ["Aucune différence", "a devient 5 et b vaut 4", "a reste 4 et b vaut 5", "a devient 5 et b vaut 5"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_vars", "q": "[CODE C# — 4 pts] Complète 'static int Reste(int a, int b)' retournant le reste de la division entière de a par b.", "starter": "using System;\nnamespace Eval2 {\n    class Program {\n        static int Reste(int a, int b) {\n            return 0;\n        }\n    }\n}", "tests": [{"label": "19 % 5 == 4", "callMain": false, "assert": "return Reste(19,5)===4;", "hidden": false}, {"label": "12 % 4 == 0", "callMain": false, "assert": "return Reste(12,4)===0;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_vars", "q": "[CODE C# — 4 pts] Complète 'static double Moyenne3(int a, int b, int c)' retournant la moyenne réelle (double) des 3 entiers.", "starter": "using System;\nnamespace Eval2 {\n    class Program {\n        static double Moyenne3(int a, int b, int c) {\n            return 0;\n        }\n    }\n}", "tests": [{"label": "(2,3,5)->3.333", "callMain": false, "assert": "return Math.abs(Moyenne3(2,3,5)-10/3)<0.01;", "hidden": false}, {"label": "(4,5,6)->5", "callMain": false, "assert": "return Math.abs(Moyenne3(4,5,6)-5)<0.001;", "hidden": false}]}]}, {"id": "imp_s3", "code": "S3", "chapter": 3, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.3 — Conditions (if / else if / switch)", "scope": "Chapitre 3 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Dans un 'switch' C#, quand peut-on omettre 'break;' à la fin d'un 'case' non vide ?", "opts": ["Si le bloc se termine par return ou throw", "Toujours en C#", "Jamais, même avec return", "Uniquement sur default"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Que provoque 'if (x = 5)' si x est un int en C# ?", "opts": ["x passe à 5 et le bloc s'exécute", "Erreur de compilation CS0029 (int n'est pas bool)", "Compare x à 5", "Retourne false"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Que retourne l'opérateur ternaire '(n % 2 == 0) ? 10 : 20' pour n = 7 ?", "opts": ["0", "10", "20", "7"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Si score = 18 dans 'if (score >= 10) r = \"P\"; else if (score >= 16) r = \"TB\";', que vaut r ?", "opts": ["Erreur", "\"TB\"", "\"PTB\"", "\"P\" (la 1re condition vraie court-circuite les else if)"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Comment grouper deux cas identiques dans un switch C# ?", "opts": ["case 1: case 2: ... break;", "case 1 || 2: ... break;", "case (1, 2): ... break;", "when 1, 2: ... break;"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Quelle condition teste si une chaîne 's' est différente de \"STOP\" ?", "opts": ["s <> \"STOP\"", "s != \"STOP\"", "!(s = \"STOP\")", "s !== \"STOP\""], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "En C#, que peut contenir la parenthèse d'un 'if (...)' ?", "opts": ["Une chaîne non vide", "N'importe quel entier (0 = faux)", "Uniquement une expression de type bool", "Un objet quelconque"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Dans un switch, où peut être placée la branche 'default:' ?", "opts": ["Uniquement avant case 0", "Obligatoirement en premier", "En dehors des accolades du switch", "N'importe où dans le switch (conventionnellement à la fin)"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Si a = 5, que fait 'if (a > 10) x = 1; x = 2;' (sans accolades) ?", "opts": ["x vaut toujours 2 (seule la 1re instruction dépend du if)", "x reste inchangé", "x vaut 1", "Erreur de syntaxe"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Comment éviter une division par zéro avant de calculer 'a / b' ?", "opts": ["if (a != 0) { ... }", "if (b != 0) { ... }", "if (b > 1) { ... }", "switch (a)"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Quel opérateur compare si x est supérieur OU égal à 100 ?", "opts": [">>", "=>", ">=", "=="], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Si 'int x = 0; if (x > 0) x = 5; else x = -1;', que vaut x ?", "opts": ["1", "0", "5", "-1"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_if", "q": "[CODE C# — 4 pts] Complète 'static string CategorieAge(int age)' : < 12 => \"ENFANT\", < 18 => \"ADO\", sinon => \"ADULTE\".", "starter": "using System;\nnamespace Eval3 {\n    class Program {\n        static string CategorieAge(int age) {\n            return \"\";\n        }\n    }\n}", "tests": [{"label": "8->ENFANT", "callMain": false, "assert": "return CategorieAge(8)==='ENFANT';", "hidden": false}, {"label": "15->ADO", "callMain": false, "assert": "return CategorieAge(15)==='ADO';", "hidden": false}, {"label": "22->ADULTE", "callMain": false, "assert": "return CategorieAge(22)==='ADULTE';", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_if", "q": "[CODE C# — 4 pts] Utilise un switch dans 'static int PointsMedaille(char m)' : 'O'->100, 'A'->50, 'B'->25, autre->0.", "starter": "using System;\nnamespace Eval3 {\n    class Program {\n        static int PointsMedaille(char m) {\n            switch (m) {\n                default: return 0;\n            }\n        }\n    }\n}", "tests": [{"label": "O=100, A=50, B=25, X=0", "callMain": false, "assert": "return PointsMedaille('O')===100 && PointsMedaille('A')===50 && PointsMedaille('B')===25 && PointsMedaille('X')===0;", "hidden": false}]}]}, {"id": "imp_s4", "code": "S4", "chapter": 4, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.4 — Conditions Composées (&&, ||, !)", "scope": "Chapitre 4 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle est la priorité relative des opérateurs booléens en C# (du plus fort au plus faible) ?", "opts": ["! puis && puis ||", "|| puis && puis !", "&& puis || puis !", "Tous ont la même priorité"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Si 's == null', pourquoi 'if (s != null && s.Length > 0)' ne plante-t-il pas ?", "opts": ["Parce que null.Length vaut 0", "Grâce à l'évaluation en court-circuit de &&", "Parce que || est évalué d'abord", "Parce que C# ignore les exceptions dans un if"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Selon les lois de De Morgan, '!(x < 0 || x > 100)' équivaut à :", "opts": ["x >= 0 || x <= 100", "x > 0 && x < 100", "x >= 0 && x <= 100", "x <= 0 && x >= 100"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Que vaut 'true ^ true' (OU exclusif XOR) en C# ?", "opts": ["Erreur", "True", "1", "False"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Que vaut 'false || true && false' ?", "opts": ["False", "True", "Null", "Erreur"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Que vaut '(false || true) && false' ?", "opts": ["True", "False", "1", "Erreur"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Quelle condition est vraie si 'n' est pair ET strictement positif ?", "opts": ["n % 2 != 0 && n >= 0", "n % 2 == 0 || n > 0", "n % 2 == 0 && n > 0", "n / 2 == 0 && n > 0"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Pourquoi 'if (0 <= x <= 10)' ne compile-t-il pas en C# ?", "opts": ["Il manque un point-virgule", "L'opérateur <= n'existe pas", "x doit être double", "0 <= x donne un bool, qu'on ne peut pas comparer à 10"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Que vaut '!!actif' si actif vaut true ?", "opts": ["True", "False", "0", "Erreur de syntaxe"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Quelle expression est équivalente à 'if (ok == true)' ?", "opts": ["if (!ok)", "if (ok)", "if (ok != false == false)", "if (ok = true)"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Si a = false et b = true, que vaut '(!a && b) || !b' ?", "opts": ["Null", "False", "True", "Erreur"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Pour autoriser un accès si NON bloqué ET (admin OU niveau >= 5), on écrit :", "opts": ["!bloque || admin && niveau >= 5", "!bloque && admin || niveau >= 5", "!(bloque && admin) || niveau >= 5", "!bloque && (admin || niveau >= 5)"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_bool", "q": "[CODE C# — 4 pts] Complète 'static bool PeutEntrer(int age, bool accompagne, bool interdit)' : vrai si NON interdit ET (age >= 16 OU accompagne).", "starter": "using System;\nnamespace Eval4 {\n    class Program {\n        static bool PeutEntrer(int age, bool accompagne, bool interdit) {\n            return false;\n        }\n    }\n}", "tests": [{"label": "18,F,F->true", "callMain": false, "assert": "return PeutEntrer(18,false,false)===true;", "hidden": false}, {"label": "12,T,F->true", "callMain": false, "assert": "return PeutEntrer(12,true,false)===true;", "hidden": false}, {"label": "20,T,T->false", "callMain": false, "assert": "return PeutEntrer(20,true,true)===false;", "hidden": false}, {"label": "12,F,F->false", "callMain": false, "assert": "return PeutEntrer(12,false,false)===false;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_bool", "q": "[CODE C# — 4 pts] Complète 'static bool EstSpecial(int n)' : vrai si n est dans [10..50] inclus ET n'est PAS divisible par 5.", "starter": "using System;\nnamespace Eval4 {\n    class Program {\n        static bool EstSpecial(int n) {\n            return false;\n        }\n    }\n}", "tests": [{"label": "12->true, 15->false, 8->false, 52->false", "callMain": false, "assert": "return EstSpecial(12)===true && EstSpecial(15)===false && EstSpecial(8)===false && EstSpecial(52)===false;", "hidden": false}]}]}, {"id": "imp_s5", "code": "S5", "chapter": 5, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.5 — Boucles (for, while, do...while)", "scope": "Chapitre 5 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Combien d'itérations exécute 'for (int i = 0; i < 0; i++)' ?", "opts": ["0", "1", "Infini", "Erreur"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Combien d'itérations exécute 'int i = 0; do { i++; } while (i < 0);' ?", "opts": ["0", "1", "2", "Infini"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Dans 'for (int i = 1; i <= 10; i += 3)', quelles valeurs prend i ?", "opts": ["0, 3, 6, 9", "1, 3, 6, 9", "1, 4, 7, 10", "1, 4, 7"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Que vaut 'c' après : int c = 0; for (int i = 0; i < 3; i++) for (int j = 0; j < 4; j++) c++; ?", "opts": ["16", "7", "9", "12"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Dans une boucle 'for', la variable déclarée 'int i = 0' est visible :", "opts": ["Uniquement dans l'en-tête et le corps de cette boucle", "Dans toute la classe Program", "Dans tout le namespace", "Uniquement après la boucle"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Que fait 'break;' dans une boucle imbriquée (boucle interne) ?", "opts": ["Sort de toutes les boucles et de Main()", "Sort uniquement de la boucle interne", "Redémarre la boucle externe", "Ne fait rien"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Si on oublie 'i++' dans 'int i = 0; while (i < 5) { Console.WriteLine(i); }', il se produit :", "opts": ["0 affichage", "5 affichages", "Une boucle infinie", "Erreur de compilation"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Que vaut 's' après : int s = 0; for (int i = 1; i <= 5; i++) { if (i == 3) continue; s += i; } ?", "opts": ["6", "15", "3", "12"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Quel est le rôle du 3e bloc dans 'for (init; cond; pas)' ?", "opts": ["Mettre à jour le compteur à la fin de chaque itération", "Tester la condition d'arrêt", "S'exécuter une seule fois avant la boucle", "Afficher le résultat"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Combien de fois s'exécute 'int n = 16; int c = 0; while (n > 1) { n /= 2; c++; }' ?", "opts": ["8", "4", "5", "16"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Quelle boucle est la plus adaptée pour lire une saisie jusqu'à ce qu'elle soit valide (au moins 1 lecture) ?", "opts": ["foreach", "for", "do ... while", "switch"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Que vaut 's' après : int s = 1; for (int i = 0; i < 4; i++) s *= 2; ?", "opts": ["10", "8", "32", "16"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_loops", "q": "[CODE C# — 4 pts] Complète 'static int SommeImpairs(int n)' retournant la somme des entiers IMPAIRS de 1 à n inclus (ex: n=5 => 1+3+5 = 9).", "starter": "using System;\nnamespace Eval5 {\n    class Program {\n        static int SommeImpairs(int n) {\n            int s = 0;\n            return s;\n        }\n    }\n}", "tests": [{"label": "n=5 -> 9", "callMain": false, "assert": "return SommeImpairs(5)===9;", "hidden": false}, {"label": "n=10 -> 25", "callMain": false, "assert": "return SommeImpairs(10)===25;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_loops", "q": "[CODE C# — 4 pts] Complète 'static int CompterDiviseurs(int n)' qui compte combien d'entiers entre 1 et n divisent n exactement.", "starter": "using System;\nnamespace Eval5 {\n    class Program {\n        static int CompterDiviseurs(int n) {\n            int c = 0;\n            return c;\n        }\n    }\n}", "tests": [{"label": "6 -> 4 (1,2,3,6)", "callMain": false, "assert": "return CompterDiviseurs(6)===4;", "hidden": false}, {"label": "7 -> 2 (1,7)", "callMain": false, "assert": "return CompterDiviseurs(7)===2;", "hidden": false}]}]}, {"id": "imp_s6", "code": "S6", "chapter": 6, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.6 — Tableaux 1D (int[], string[])", "scope": "Chapitre 6 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle valeur contient chaque case de 'string[] noms = new string[3];' juste après création ?", "opts": ["null", "\"\"", "\"0\"", "Erreur"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Quelle valeur contient chaque case de 'bool[] flags = new bool[3];' juste après création ?", "opts": ["true", "false", "null", "0"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Que provoque 'int[] t = { 5, 8 }; int x = t[-1];' en C# ?", "opts": ["Retourne 0", "Retourne 8 (dernier élément)", "IndexOutOfRangeException", "Retourne null"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Peut-on modifier la valeur d'une case 't[i]' pendant un 'foreach (int x in t)' en écrivant 'x = 0;' ?", "opts": ["Seulement pour les string[]", "Oui, cela modifie t[i]", "Oui, cela supprime la case", "Non, la variable d'itération foreach est en lecture seule (CS1656)"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Si 'int[] a = { 1, 2 }; int[] b = a; b[0] = 99;', que vaut a[0] ?", "opts": ["99 (un tableau est un type référence)", "1", "0", "Erreur"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Combien d'éléments contient 'int[] t = new int[0];' ?", "opts": ["1", "0 (tableau vide valide, t.Length == 0)", "Erreur de compilation", "null"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Dans un tableau 't' de taille N, quel indice désigne l'avant-dernier élément ?", "opts": ["t.Length", "t.Length - 1", "t.Length - 2", "1"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Pourquoi 'int max = 0;' est-il un bug pour chercher le maximum d'un tableau ?", "opts": ["Ce n'est jamais un bug", "Parce que 0 n'est pas un int", "Parce que max doit être double", "Si toutes les valeurs sont négatives, le résultat renvoyé sera 0 à tort"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Quelle syntaxe initialise un tableau de 3 doubles directement ?", "opts": ["double[] d = { 1.5, 2.0, 3.5 };", "double d[] = (1.5, 2.0, 3.5);", "array<double> d = [1.5, 2.0, 3.5];", "double[] d = new double(1.5, 2.0);"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Pour inverser un tableau 't' en place (sans 2e tableau), on échange t[i] et t[n-1-i] pour i allant de 0 à :", "opts": ["t.Length - 1", "t.Length / 2 - 1 (i < t.Length / 2)", "t.Length", "1"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Dans une recherche linéaire, si l'élément n'est pas trouvé, on retourne par convention :", "opts": ["t.Length", "0", "-1", "true"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Que vaut 't.Length' si 'int[] t = { 10, 20, 30, 40 };' ?", "opts": ["10", "3", "40", "4"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_arr1d", "q": "[CODE C# — 4 pts] Complète 'static int CompterPositifs(int[] tab)' : compte les éléments strictement > 0.", "starter": "using System;\nnamespace Eval6 {\n    class Program {\n        static int CompterPositifs(int[] tab) {\n            int c = 0;\n            return c;\n        }\n    }\n}", "tests": [{"label": "[-2, 0, 5, 9] -> 2", "callMain": false, "assert": "return CompterPositifs([-2,0,5,9])===2;", "hidden": false}, {"label": "[-1, -5] -> 0", "callMain": false, "assert": "return CompterPositifs([-1,-5])===0;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_arr1d", "q": "[CODE C# — 4 pts] Complète 'static int EcartMaxMin(int[] tab)' qui retourne (maximum - minimum) du tableau.", "starter": "using System;\nnamespace Eval6 {\n    class Program {\n        static int EcartMaxMin(int[] tab) {\n            return 0;\n        }\n    }\n}", "tests": [{"label": "[4, 15, 2, 9] -> 13", "callMain": false, "assert": "return EcartMaxMin([4,15,2,9])===13;", "hidden": false}, {"label": "[-10, -2, -5] -> 8", "callMain": false, "assert": "return EcartMaxMin([-10,-2,-5])===8;", "hidden": false}]}]}, {"id": "imp_s7", "code": "S7", "chapter": 7, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.7 — Tableaux 2D (Matrices int[,])", "scope": "Chapitre 7 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle est la différence entre 'int[,]' et 'int[][]' en C# ?", "opts": ["int[,] est une matrice rectangulaire 2D, int[][] est un tableau de tableaux (jagged)", "Aucune différence", "int[,] est interdit en .NET", "int[][] ne peut contenir que 2 lignes"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Sur 'int[,] m = new int[4, 7];', que valent GetLength(0), GetLength(1) et Length ?", "opts": ["7, 4 et 11", "4, 7 et 28", "4, 7 et 4", "0, 1 et 28"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Comment incrémenter de 1 la case ligne 0, colonne 2 d'une matrice 'int[,] m' ?", "opts": ["m.Inc(0, 2);", "m[0][2]++;", "m[0, 2]++;", "m(0, 2) += 1;"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Que provoque 'm.GetLength(2)' sur une matrice 2D 'int[,]' ?", "opts": ["Retourne null", "Retourne 0", "Retourne le total des cases", "IndexOutOfRangeException (seules les dimensions 0 et 1 existent)"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Dans 'int[,] m = { { 1, 2, 3 }, { 4, 5, 6 } };', que vaut m[1, 0] ?", "opts": ["4", "2", "1", "5"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Pour additionner uniquement la ligne 'L' d'une matrice 'm', la boucle parcourt j de 0 à :", "opts": ["m.GetLength(0) - 1", "m.GetLength(1) - 1 (j < m.GetLength(1))", "m.Length - 1", "L"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Sur une matrice carrée 5×5, combien de cases composent la diagonale principale ?", "opts": ["25", "10", "5", "4"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Sur une matrice carrée n×n, une case appartient à la diagonale secondaire si :", "opts": ["i - j == 1", "i == j", "i + j == n", "i + j == n - 1"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Si on inverse accidentellement 'm[j, i]' au lieu de 'm[i, j]' sur une matrice 2×5 :", "opts": ["IndexOutOfRangeException dès que j atteint 2", "La matrice est transposée sans erreur", "Les valeurs deviennent 0", "Aucun effet"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Pour sommer le bord d'une matrice 3×3 sans compter deux fois les coins, on utilise :", "opts": ["4 boucles séparées sans précaution", "Une condition OU (i==0 || i==r-1 || j==0 || j==c-1) dans une double boucle", "m.Length * 4", "Uniquement la diagonale"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Quel est le type d'un élément lu par 'm[0, 0]' si m est 'double[,]' ?", "opts": ["int", "double[]", "double", "object"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Pour trouver la ligne de somme maximale, à quoi faut-il initialiser 'bestSomme' ?", "opts": ["À -1", "À 0", "À m.GetLength(0)", "À la somme de la ligne 0 (pour gérer les valeurs négatives)"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_arr2d", "q": "[CODE C# — 4 pts] Complète 'static int CompterNegatifs2D(int[,] m)' qui compte les cases strictement < 0.", "starter": "using System;\nnamespace Eval7 {\n    class Program {\n        static int CompterNegatifs2D(int[,] m) {\n            int c = 0;\n            return c;\n        }\n    }\n}", "tests": [{"label": "2x3 -> 3 négatifs", "callMain": false, "assert": "return CompterNegatifs2D(__wrap2D([[-1,2,-3],[0,-5,4]]))===3;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_arr2d", "q": "[CODE C# — 4 pts] Complète 'static int MinGrille(int[,] m)' qui retourne la plus petite valeur de toute la matrice.", "starter": "using System;\nnamespace Eval7 {\n    class Program {\n        static int MinGrille(int[,] m) {\n            int min = m[0, 0];\n            return min;\n        }\n    }\n}", "tests": [{"label": "[[10,4],[2,9]] -> 2", "callMain": false, "assert": "return MinGrille(__wrap2D([[10,4],[2,9]]))===2;", "hidden": false}, {"label": "[[-2,-9],[-1,-4]] -> -9", "callMain": false, "assert": "return MinGrille(__wrap2D([[-2,-9],[-1,-4]]))===-9;", "hidden": false}]}]}, {"id": "imp_s8", "code": "S8", "chapter": 8, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.8 — Structures (struct)", "scope": "Chapitre 8 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle est la différence fondamentale entre 'struct' et 'class' en C# ?", "opts": ["struct est un type valeur (copié), class est un type référence", "struct ne peut contenir que des int", "class ne peut pas avoir de champs", "Aucune différence"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Si 'struct P { public int X; }' et 'P a = new P(); a.X = 3; P b = a; b.X = 9;', que vaut a.X ?", "opts": ["9", "3 (copie indépendante)", "0", "Erreur"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Que fait 'static void Raz(Point p) { p.X = 0; }' sur une struct 'Point' passée SANS ref ?", "opts": ["Supprime la struct", "Met l'original à 0", "Modifie seulement la copie locale ; l'original reste inchangé", "Provoque NullReferenceException"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Comment permettre à une procédure de modifier une struct 'Point' de l'appelant ?", "opts": ["Utiliser un tableau 2D", "Passer 'Point p' sans rien", "Mettre la struct en void", "Passer le paramètre avec 'ref Point p'"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Quelle est la visibilité par défaut d'un champ dans une 'struct' si on omet public/private ?", "opts": ["private", "public", "protected", "static"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Dans un tableau 'Produit[] stock = new Produit[3];' (Produit étant une struct), que vaut stock[0] juste après création ?", "opts": ["null", "Une struct Produit initialisée avec ses valeurs par défaut (jamais null)", "Erreur de compilation", "undefined"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Peut-on utiliser 'foreach (Eleve e in classe)' sur un tableau de structs ?", "opts": ["Uniquement avec ref", "Non, foreach est réservé aux int[]", "Oui, en lecture sur chaque copie e", "Seulement si 1 champ"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Comment accéder au champ 'Prix' du dernier élément d'un tableau 'Produit[] p' ?", "opts": ["p.Last.Prix", "p.Prix[p.Length]", "p[p.Length].Prix", "p[p.Length - 1].Prix"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Une 'struct' peut-elle hériter d'une autre 'struct' en C# ?", "opts": ["Non, l'héritage entre structs n'existe pas en C#", "Oui avec :", "Oui jusqu'à 3 niveaux", "Seulement avec protected"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Que vaut par défaut un champ 'bool' d'une struct initialisée par 'new MaStruct()' ?", "opts": ["true", "false", "null", "0"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Pourquoi utiliser une struct 'Point { public int X; public int Y; }' ?", "opts": ["Éviter d'utiliser Main()", "Remplacer les boucles for", "Regrouper des données cohérentes de petite taille passées par valeur", "Autoriser null sur des entiers"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Si une méthode retourne 'static Point Milieu(Point a, Point b)', que renvoie-t-elle ?", "opts": ["Un tableau", "Uniquement un int", "Une référence vers null", "Une nouvelle valeur Point copiée vers l'appelant"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_struct", "q": "[CODE C# — 4 pts] Déclare 'struct Capteur { public string Nom; public int Valeur; }' et complète 'static Capteur Creer(string n, int v)'.", "starter": "using System;\nnamespace Eval8 {\n    // Déclare struct Capteur ici\n    class Program {\n        static Capteur Creer(string n, int v) {\n            Capteur c;\n            c.Nom = n;\n            c.Valeur = v;\n            return c;\n        }\n    }\n}", "tests": [{"label": "Creer('Temp', 42)", "callMain": false, "assert": "const c=Creer('Temp',42); return c && c.Nom==='Temp' && c.Valeur===42;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_struct", "q": "[CODE C# — 4 pts] Complète 'static int ValeurStock(Article[] tab)' qui retourne la somme de (Prix * Qte) pour tous les articles.", "starter": "using System;\nnamespace Eval8 {\n    struct Article { public int Prix; public int Qte; }\n    class Program {\n        static int ValeurStock(Article[] tab) {\n            int s = 0;\n            return s;\n        }\n    }\n}", "tests": [{"label": "(10*3)+(5*4)==50", "callMain": false, "assert": "return ValeurStock([new Article(10,3), new Article(5,4)])===50;", "hidden": false}]}]}, {"id": "imp_s9", "code": "S9", "chapter": 9, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.9 — Procédures, Fonctions, ref & out", "scope": "Chapitre 9 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle est la différence clé entre 'ref' et 'out' AVANT l'appel de la méthode ?", "opts": ["ref exige une variable déjà initialisée ; out n'exige pas d'initialisation préalable", "out exige une initialisation ; ref non", "Aucune différence", "ref ne fonctionne qu'avec string"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Quelle est l'obligation liée à 'out' À L'INTÉRIEUR de la méthode appelée ?", "opts": ["La méthode ne doit jamais modifier le paramètre out", "La méthode doit impérativement assigner le paramètre out avant tout return", "La méthode doit retourner un int", "Aucune obligation"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si on oublie 'ref' à l'appel d'une méthode déclarée 'static void F(ref int x)' ?", "opts": ["x vaut 0", "Passage par valeur silencieux", "Erreur de compilation CS1620", "Fonctionne normalement"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "En C# moderne, peut-on déclarer une variable out directement dans l'appel : 'Diviser(17, 5, out int q, out int r);' ?", "opts": ["Uniquement dans une struct", "Non, jamais", "Seulement avec ref", "Oui, c'est valide depuis C# 7"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Une fonction 'static int F(int a)' peut-elle contenir 'return;' sans valeur ?", "opts": ["Non, erreur de compilation CS0126", "Oui, retourne 0", "Oui, retourne null", "Seulement dans un if"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "À quoi sert 'return;' (sans valeur) dans une procédure 'static void P()' ?", "opts": ["Retourner 0", "Quitter immédiatement la procédure", "Erreur de compilation", "Redémarrer Main()"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Si on passe 'int[] tab' sans 'ref' à une méthode qui fait 'tab[0] = 42;', le tableau de l'appelant :", "opts": ["Devient null", "Reste inchangé", "Voit tab[0] passer à 42 (la référence au tableau est copiée)", "Double de taille"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Peut-on passer 'ref (a + b)' en argument ?", "opts": ["Uniquement avec out", "Oui toujours", "Oui si a et b sont int", "Non, une expression calculée n'est pas une variable"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Qu'est-ce que la surcharge (overloading) de méthodes ?", "opts": ["Définir plusieurs méthodes de même nom avec des listes de paramètres différentes", "Appeler une méthode dans une boucle", "Mettre deux return dans une fonction", "Utiliser ref et out ensemble"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Une méthode peut-elle appeler une autre méthode statique de la même classe ?", "opts": ["Non, interdit en C#", "Oui directement par son nom", "Uniquement si elle est void", "Uniquement dans Main()"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Quelle est la portée d'un paramètre 'int x' passé par valeur à une méthode ?", "opts": ["Partagée avec Main()", "Globale à tout le programme", "Locale à cette méthode uniquement", "Persistante entre appels"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Pour retourner à la fois une somme (int) et une moyenne (double) avec une procédure, on utilise :", "opts": ["static int double", "return somme, moyenne;", "void somme, moyenne", "out int somme, out double moyenne"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_refout", "q": "[CODE C# — 4 pts] Complète 'static void AppliquerRemise(ref int prix, int remise)' qui soustrait remise à prix (sans descendre sous 0).", "starter": "using System;\nnamespace Eval9 {\n    class Program {\n        static void AppliquerRemise(ref int prix, int remise) {\n            \n        }\n    }\n}", "tests": [{"label": "50 - 15 -> 35", "callMain": false, "assert": "let p={v:50}; AppliquerRemise(p,15); return p.v===35;", "hidden": false}, {"label": "10 - 25 -> 0", "callMain": false, "assert": "let p={v:10}; AppliquerRemise(p,25); return p.v===0;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_refout", "q": "[CODE C# — 4 pts] Complète 'static void CompterPairsImpairs(int[] tab, out int pairs, out int impairs)'.", "starter": "using System;\nnamespace Eval9 {\n    class Program {\n        static void CompterPairsImpairs(int[] tab, out int pairs, out int impairs) {\n            pairs = 0;\n            impairs = 0;\n        }\n    }\n}", "tests": [{"label": "[1,2,3,4,6] -> pairs=3, impairs=2", "callMain": false, "assert": "let p={v:0},i={v:0}; CompterPairsImpairs([1,2,3,4,6], p, i); return p.v===3 && i.v===2;", "hidden": false}]}]}, {"id": "imp_s10", "code": "S10", "chapter": 10, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 40, "title": "Sommatif Ch.10 — Synthèse Finale Impératif", "scope": "Chapitre 10 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle combinaison déclenche une erreur de compilation CS0165 ?", "opts": ["Déclarer 'int x;' localement et le lire avant toute affectation", "Écrire 'int x = 0;'", "Passer 'out x' sans initialiser x", "Afficher un champ de struct initialisé par new"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Que vaut '15 / 4 / 2' en C# ?", "opts": ["1.875", "1", "2", "0"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Quelle exception lève 'int.Parse(\"42x\")' ?", "opts": ["NullReferenceException", "IndexOutOfRangeException", "FormatException", "DivideByZeroException"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Dans un 'int[,] g = new int[3, 6];', quelle boucle parcourt correctement toutes les cases ?", "opts": ["i < g.GetLength(1) puis j < g.GetLength(0)", "i < g.Length puis j < g.Length", "i <= g.GetLength(0) puis j <= g.GetLength(1)", "i < g.GetLength(0) puis j < g.GetLength(1)"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Quelle est la valeur de '!(true && false || false)' ?", "opts": ["True", "False", "0", "Erreur"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Si 'struct S { public int V; }' et 'S a = new S(); a.V = 10; Modifier(a);' (sans ref), a.V vaut :", "opts": ["La valeur modifiée", "10 (inchangé)", "0", "null"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Quelle est la valeur initiale des cases de 'string[] t = new string[4];' ?", "opts": ["\"null\"", "\"\"", "null", "0"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Que fait 'static void Reset(ref int v) { v = 0; }' quand appelée par 'Reset(ref score);' ?", "opts": ["Erreur de compilation", "Ne modifie pas score", "Retourne 0", "Remet la variable score de l'appelant à 0"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Dans 'for (int i = 0; i < tab.Length - 1; i++)', pourquoi s'arrête-t-on à Length - 1 ?", "opts": ["Pour pouvoir comparer tab[i] et tab[i + 1] sans déborder", "Parce que la dernière case n'existe pas", "Parce que i commence à 1", "Par erreur"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Que retourne 'Math.Round(4.5)' en C# (arrondi au pair le plus proche) ?", "opts": ["5", "4", "4.5", "0"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Pourquoi un 'switch' avec 'return' dans chaque 'case' compile-t-il sans 'break;' ?", "opts": ["Parce que C# ignore les switch", "Parce que break est interdit avec return", "Parce que return termine déjà le flux d'exécution de la branche", "Ce n'est pas valide"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Si une méthode reçoit 'out int res' et quitte sur un chemin sans l'assigner :", "opts": ["Avertissement seulement", "res vaut 0 automatiquement", "res vaut null", "Erreur de compilation CS0177"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "imp_arr2d", "q": "[CODE C# — 4 pts] Complète 'static int SommeSeuil2D(int[,] grille, int seuil)' : additionne toutes les cases >= seuil.", "starter": "using System;\nnamespace Eval10 {\n    class Program {\n        static int SommeSeuil2D(int[,] grille, int seuil) {\n            int s = 0;\n            return s;\n        }\n    }\n}", "tests": [{"label": "[[5,10],[20,3]] seuil 10 -> 30", "callMain": false, "assert": "return SommeSeuil2D(__wrap2D([[5,10],[20,3]]), 10)===30;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "imp_refout", "q": "[CODE C# — 4 pts] Complète 'static void Analyser(int[] tab, out int somme, out int max)' calculant la somme et le maximum de tab.", "starter": "using System;\nnamespace Eval10 {\n    class Program {\n        static void Analyser(int[] tab, out int somme, out int max) {\n            somme = 0;\n            max = tab[0];\n        }\n    }\n}", "tests": [{"label": "[3,12,5] -> 20, max 12", "callMain": false, "assert": "let s={v:0},m={v:0}; Analyser([3,12,5], s, m); return s.v===20 && m.v===12;", "hidden": false}, {"label": "[-4,-1,-9] -> -14, max -1", "callMain": false, "assert": "let s={v:0},m={v:0}; Analyser([-4,-1,-9], s, m); return s.v===-14 && m.v===-1;", "hidden": false}]}]}], "poo": [{"id": "poo_s1", "code": "S1", "chapter": 1, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.1 — Classes, Champs & Instanciation (new)", "scope": "Chapitre 1 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle est la valeur par défaut d'une variable locale 'Drone d;' non assignée avant lecture ?", "opts": ["Erreur de compilation CS0165 (non assignée)", "null automatiquement", "new Drone()", "0"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Quelle est la valeur par défaut d'un CHAMP d'instance 'public Drone Pilote;' non initialisé dans une classe ?", "opts": ["Erreur de compilation", "null", "new Drone()", "\"\""], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Si 'Drone a = new Drone(); Drone b = new Drone();', que vaut 'a == b' par défaut ?", "opts": ["Erreur de compilation", "True (mêmes valeurs de champs)", "False (deux références distinctes en mémoire)", "null"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Si 'Drone a = new Drone(); Drone b = a;', que vaut 'a == b' ?", "opts": ["Erreur", "False", "0", "True (elles pointent vers la même instance)"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si on lit 'tab[0].Nom' juste après 'Drone[] tab = new Drone[3];' ?", "opts": ["NullReferenceException (chaque case vaut null)", "Retourne \"\"", "Crée un Drone automatiquement", "IndexOutOfRangeException"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Comment créer un clone indépendant d'un objet Drone ?", "opts": ["Écrire Drone b = a;", "Instancier un nouveau Drone avec new et recopier ses valeurs", "Écrire ref a", "Écrire Drone b = null;"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si une méthode reçoit 'Drone d' et exécute 'd = new Drone();' (sans ref) ?", "opts": ["L'ancien objet est détruit immédiatement", "L'appelant pointe vers le nouveau Drone", "La variable de l'appelant continue de pointer vers l'ancien objet", "Erreur de compilation"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si une méthode reçoit 'Drone d' et exécute 'd.Energie = 99;' ?", "opts": ["Erreur de compilation", "L'objet de l'appelant reste inchangé", "NullReferenceException toujours", "L'objet référencé par l'appelant voit son Energie passer à 99"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "En C#, peut-on ajouter dynamiquement un champ 'd.Inexistant = 5;' sur un objet Drone ?", "opts": ["Non, erreur de compilation CS1061 (typage statique)", "Oui comme en JavaScript", "Oui si la classe est public", "Oui avec var"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Quel mot-clé alloue un objet d'une classe en mémoire et invoque son constructeur ?", "opts": ["malloc", "new", "alloc", "instance"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Quelle est la différence entre une classe et une instance ?", "opts": ["Il n'y a aucune différence", "L'instance contient la définition des méthodes", "La classe est le modèle/type ; l'instance est un objet concret créé avec new", "Une classe ne peut avoir qu'une instance"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Pour éviter une NullReferenceException sur un tableau 'Drone[] t', on vérifie :", "opts": ["if (t.Length != null)", "if (t[i] > 0) { ... }", "if (t[i] != \"\") { ... }", "if (t[i] != null) { ... }"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "poo_class", "q": "[CODE C# — 4 pts] Déclare 'class Robot { public string Nom; public int Vie; }' et complète 'static Robot CreerAlpha()' retournant un Robot (Nom=\"Alpha\", Vie=100).", "starter": "using System;\nnamespace EvalPoo1 {\n    // Déclare class Robot ici\n    class Program {\n        static Robot CreerAlpha() {\n            return null;\n        }\n    }\n}", "tests": [{"label": "Nom=Alpha, Vie=100", "callMain": false, "assert": "const r=CreerAlpha(); return r && r.Nom==='Alpha' && r.Vie===100;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "poo_class", "q": "[CODE C# — 4 pts] Complète 'static int SommeEnergie(Drone[] tab)' additionnant d.Energie pour chaque case non-null.", "starter": "using System;\nnamespace EvalPoo1 {\n    class Drone { public int Energie; }\n    class Program {\n        static int SommeEnergie(Drone[] tab) {\n            int s = 0;\n            return s;\n        }\n    }\n}", "tests": [{"label": "[10, null, 25] -> 35", "callMain": false, "assert": "const a=new Drone(); a.Energie=10; const b=new Drone(); b.Energie=25; return SommeEnergie([a,null,b])===35;", "hidden": false}]}]}, {"id": "poo_s2", "code": "S2", "chapter": 2, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.2 — Constructeurs, Surcharge & this", "scope": "Chapitre 2 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Si une classe définit uniquement 'public Sonde(string nom)', que provoque 'new Sonde()' ?", "opts": ["Erreur de compilation CS7036 (le constructeur par défaut n'est plus généré)", "Crée une Sonde avec nom = null", "Appelle Sonde(\"\")", "Retourne null"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Deux constructeurs 'public Box(int x)' et 'public Box(string s)' dans la même classe sont :", "opts": ["Interdits car ils ont tous deux 1 paramètre", "Valides (surcharge par type de paramètre, même arité)", "Fusionnés en un seul", "Uniquement valides en struct"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Dans 'public Vaisseau(string n) : this(n, 100) { ... }', quel corps s'exécute en premier ?", "opts": ["Uniquement : this(...)", "Le corps de Vaisseau(string n) puis : this(...)", "Le constructeur ciblé par : this(n, 100), puis le corps de Vaisseau(string n)", "En ordre aléatoire"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Que provoque 'public void Pilote(string nom)' dans class Pilote ?", "opts": ["Ne fait rien", "Déclare un constructeur valide", "Appelle le constructeur par défaut", "Déclare une méthode ordinaire nommée Pilote, PAS un constructeur"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Pourquoi écrit-on 'this.vitesse = vitesse;' dans un constructeur ?", "opts": ["Pour distinguer le champ d'instance (this.vitesse) du paramètre local (vitesse)", "Parce que this est obligatoire devant chaque variable locale", "Pour rendre vitesse statique", "Pour appeler la classe mère"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Un constructeur peut-il être déclaré 'private' ?", "opts": ["Non, un constructeur est toujours public", "Oui (ex: pattern Singleton ou factory statique), empêchant new depuis l'extérieur", "Uniquement dans une interface", "Uniquement en C"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si aucune méthode constructeur n'est écrite dans 'class Planete { public int Pop; }' ?", "opts": ["Pop vaut -1", "Impossible de faire new Planete()", "Le compilateur génère automatiquement un constructeur public sans paramètre", "La classe est abstract"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Dans un constructeur de copie 'public Sonde(Sonde autre)', quel est l'objectif ?", "opts": ["Hériter de 'autre'", "Partager la même référence mémoire que 'autre'", "Supprimer 'autre'", "Initialiser une nouvelle instance indépendante avec les valeurs de 'autre'"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Peut-on valider un invariant (ex: borner un paramètre négatif à 0) dans un constructeur ?", "opts": ["Oui, afin que l'objet soit toujours créé dans un état cohérent", "Non, les if sont interdits dans un constructeur", "Uniquement dans Main()", "Uniquement dans ToString()"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Un constructeur peut-il retourner une valeur avec 'return 42;' ?", "opts": ["Oui si int", "Non, erreur de compilation CS0127", "Oui pour retourner l'objet", "Seulement avec out"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Deux constructeurs 'public A(int x)' et 'public A(int y)' dans la même classe provoquent :", "opts": ["Une surcharge valide", "Deux constructeurs distincts", "Erreur de compilation CS0111 (même signature de types)", "Un avertissement"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Que vaut un champ 'int' non touché par le constructeur d'une classe ?", "opts": ["-1", "null", "Indéfini / aléatoire", "0 (valeur par défaut du type int)"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "poo_ctor", "q": "[CODE C# — 4 pts] Ajoute à 'Laser' un constructeur 'public Laser(string nom, int puissance)' utilisant 'this.' pour initialiser les champs.", "starter": "using System;\nnamespace EvalPoo2 {\n    class Laser {\n        public string nom;\n        public int puissance;\n    }\n}", "tests": [{"label": "new Laser('Ion', 60)", "callMain": false, "assert": "const l=new Laser('Ion',60); return l.nom==='Ion' && l.puissance===60;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "poo_ctor", "q": "[CODE C# — 4 pts] Ajoute à 'Navette' deux constructeurs : (string nom, int carburant) et (string nom) chaîné avec ': this(nom, 100)'.", "starter": "using System;\nnamespace EvalPoo2 {\n    class Navette {\n        public string Nom;\n        public int Carburant;\n    }\n}", "tests": [{"label": "2 params & 1 param (100)", "callMain": false, "assert": "const a=new Navette('A',40), b=new Navette('B'); return a.Nom==='A' && a.Carburant===40 && b.Nom==='B' && b.Carburant===100;", "hidden": false}]}]}, {"id": "poo_s3", "code": "S3", "chapter": 3, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.3 — Encapsulation & Propriétés C#", "scope": "Chapitre 3 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Que provoque l'accès 'objet._vie = 50;' depuis Main() si '_vie' est 'private' ?", "opts": ["Erreur de compilation CS0122 (inaccessible à cause de son niveau de protection)", "Modifie _vie normalement", "Avertissement seulement", "Met _vie à 0"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Quelle différence entre 'public string Code { get; }' et 'public string Code { get; private set; }' ?", "opts": ["Aucune différence", "{ get; } n'est assignable qu'à la déclaration ou dans le constructeur ; private set l'est dans toute la classe", "{ get; } est modifiable depuis Main()", "private set est interdit sur string"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si une classe externe tente 'badge.Code = \"X\";' sur '{ get; private set; }' ?", "opts": ["Retourne false", "Code devient \"X\"", "Erreur de compilation CS0272 (accesseur set inaccessible)", "Ne fait rien silencieusement"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Dans le 'set' d'une propriété 'public int Niveau', quel est le type du mot-clé contextuel 'value' ?", "opts": ["var", "object", "string", "int (le même type que la propriété)"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Pourquoi 'public int Vie { get => _vie; set => Vie = value; }' plante-t-il ?", "opts": ["Le setter s'appelle lui-même récursivement -> StackOverflowException", "Erreur de syntaxe =>", "_vie n'est pas modifié", "Vie vaut toujours 1"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Une propriété calculée 'public int Aire => W * H;' occupe-t-elle un champ stocké supplémentaire en mémoire ?", "opts": ["Oui, un int caché est créé", "Non, elle recalcule W * H à chaque lecture", "Oui, deux champs", "Elle ne compile pas"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Que signifie 'encapsuler' un champ dans une classe ?", "opts": ["Le placer dans un tableau", "Le déclarer public static", "Le cacher en private et contrôler toute lecture/écriture via des propriétés ou méthodes", "Le renommer en majuscules"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Si le constructeur écrit 'Niveau = init;' au lieu de '_niveau = init;', quel est l'avantage ?", "opts": ["C'est interdit en C#", "C'est plus court mais ignore le setter", "Cela crée une boucle infinie", "La logique de validation du setter est automatiquement appliquée dès la construction"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Quelle visibilité est appliquée par défaut à un membre de classe sans modificateur en C# ?", "opts": ["private", "public", "protected", "internal"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Quelle syntaxe initialise une auto-propriété avec une valeur par défaut dès la déclaration ?", "opts": ["public int Vies = 3 { get; set; };", "public int Vies { get; set; } = 3;", "public int Vies { get=3; set; }", "auto int Vies = 3;"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Si 'public bool EstPlein => _niveau == Capacite;' est appelée, peut-on écrire 'r.EstPlein = true;' ?", "opts": ["Oui, mais sans effet", "Oui, met _niveau = Capacite", "Non, erreur de compilation CS0200 (propriété en lecture seule)", "Uniquement dans Main()"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Dans 'private string _nom;', pourquoi préfixe-t-on souvent par un underscore '_' ?", "opts": ["Pour autoriser null", "Obligation stricte du compilateur", "Pour rendre le champ static", "Convention C# pour distinguer clairement le champ privé de la propriété Nom"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "poo_prop", "q": "[CODE C# — 4 pts] Complète 'Bouclier' : 'private int _charge;', propriété 'Charge' bornée [0..100], et propriété calculée 'public bool EstVide => _charge == 0;'.", "starter": "using System;\nnamespace EvalPoo3 {\n    class Bouclier {\n        private int _charge;\n        public int Charge {\n            get { return _charge; }\n            set { }\n        }\n        public Bouclier(int c) { Charge = c; }\n    }\n}", "tests": [{"label": "-10->0 (EstVide true), 150->100 (false)", "callMain": false, "assert": "const b=new Bouclier(-10); const a=b.Charge===0 && b.EstVide===true; b.Charge=150; return a && b.Charge===100 && b.EstVide===false;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "poo_prop", "q": "[CODE C# — 4 pts] Complète 'Portefeuille' avec 'private int _euros;', 'public int Euros { get { return _euros; } }', Deposer(int m) et Payer(int m) retournant true si m > 0 && m <= _euros.", "starter": "using System;\nnamespace EvalPoo3 {\n    class Portefeuille {\n        private int _euros;\n        public int Euros { get { return _euros; } }\n        public Portefeuille(int init) { _euros = init < 0 ? 0 : init; }\n        public void Deposer(int m) { if (m > 0) _euros += m; }\n        public bool Payer(int m) { return false; }\n    }\n}", "tests": [{"label": "100 - 40 = 60 (true), - 80 refusé (false)", "callMain": false, "assert": "const p=new Portefeuille(100); return p.Payer(40)===true && p.Euros===60 && p.Payer(80)===false && p.Euros===60;", "hidden": false}]}]}, {"id": "poo_s4", "code": "S4", "chapter": 4, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.4 — Comportements & ToString()", "scope": "Chapitre 4 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle est la différence entre une méthode 'static' et une méthode d'instance dans une classe ?", "opts": ["Une méthode static appartient au type (Classe.M()), une méthode d'instance à un objet (obj.M())", "Une méthode static accède à this", "Une méthode d'instance ne peut rien retourner", "Aucune"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Que provoque 'this.Energie' à l'intérieur d'une méthode 'public static void Reset()' ?", "opts": ["Modifie toutes les instances", "Erreur de compilation CS0026 ('this' n'est pas valide dans une méthode statique)", "Met Energie à 0", "Retourne null"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "De quelle classe racine hérite la méthode 'ToString()' que l'on redéfinit avec 'override' ?", "opts": ["System.String", "System.Console", "System.Object (object)", "Program"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si on écrit 'public string ToString()' SANS le mot-clé 'override' ?", "opts": ["Supprime la classe", "Identique à override", "Erreur fatale à l'exécution", "Avertissement CS0114 (masquage) et le polymorphisme via object/Console.WriteLine(obj) peut échouer"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Que déclare 'public int DoubleVie() => Vie * 2;' ?", "opts": ["Une méthode expression-bodied (à appeler avec des parenthèses DoubleVie())", "Une propriété calculée", "Un constructeur", "Un champ statique"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Dans 'a.Transferer(b, 20);', comment accéder à l'énergie de l'émetteur et du receveur ?", "opts": ["a.Energie et b.Energie dans la classe", "this.Energie (ou Energie) pour a, et cible.Energie pour b", "static Energie", "base.Energie"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Pourquoi une méthode 'Transferer' retourne-t-elle souvent un 'bool' ?", "opts": ["Pour afficher True dans la console", "Parce que void est interdit avec 2 paramètres", "Pour indiquer à l'appelant si l'opération a réussi ou été refusée (ex: solde insuffisant)", "Pour modifier un tableau"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Dans une classe, une méthode d'instance peut-elle appeler une autre méthode 'private' de la même classe ?", "opts": ["Uniquement depuis Main()", "Non, private bloque même la classe elle-même", "Uniquement si static", "Oui, les méthodes privées servent à découper la logique interne"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Si 'v.ToString()' retourne \"Orion (80 PV)\", que fait 'Console.WriteLine(v);' ?", "opts": ["Affiche Orion (80 PV)", "Affiche PooMeth.Vaisseau", "Erreur de compilation", "N'affiche rien"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Quel mot-clé désigne l'objet courant sur lequel la méthode d'instance a été invoquée ?", "opts": ["self", "this", "me", "current"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Si 'Heros b' a 0 PV, pourquoi tester 'if (Vie > 0)' dans 'Soigner(int pts)' ?", "opts": ["Parce que + est interdit sur 0", "Pour éviter une division par zéro", "Pour faire respecter la règle métier (invariant) directement par l'objet", "Pour accélérer la compilation"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Peut-on surcharger deux méthodes d'instance 'Attaquer(Heros c)' et 'Attaquer(Heros c, int bonus)' ?", "opts": ["Uniquement en static", "Non, interdit sur les méthodes d'instance", "Uniquement avec override", "Oui, elles ont des signatures différentes"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "poo_methods", "q": "[CODE C# — 4 pts] Dans 'Vaisseau(Nom, Vie)', ajoute 'public void Reparer(int pts)' (plafond 100) et 'public override string ToString()' retournant $\"{Nom}:{Vie}\".", "starter": "using System;\nnamespace EvalPoo4 {\n    class Vaisseau {\n        public string Nom { get; set; }\n        public int Vie { get; set; }\n        public Vaisseau(string n, int v) { Nom = n; Vie = v; }\n    }\n}", "tests": [{"label": "Reparer + ToString", "callMain": false, "assert": "const v=new Vaisseau('Nova',80); v.Reparer(50); return v.Vie===100 && v.ToString()==='Nova:100';", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "poo_methods", "q": "[CODE C# — 4 pts] Complète 'public void Frapper(Robot cible)' (réduit cible.Vie de Force, min 0) dans la classe Robot.", "starter": "using System;\nnamespace EvalPoo4 {\n    class Robot {\n        public int Vie { get; set; }\n        public int Force { get; set; }\n        public Robot(int v, int f) { Vie = v; Force = f; }\n        public void Frapper(Robot cible) { }\n    }\n}", "tests": [{"label": "60 - 25 = 35, puis 35 - 50 = 0", "callMain": false, "assert": "const a=new Robot(100,25), b=new Robot(60,10), c=new Robot(100,50); a.Frapper(b); const r1=b.Vie===35; c.Frapper(b); return r1 && b.Vie===0;", "hidden": false}]}]}, {"id": "poo_s5", "code": "S5", "chapter": 5, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.5 — Composition & List<T>", "scope": "Chapitre 5 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "En C#, que garantit le paramètre de type '<Drone>' dans 'List<Drone>' ?", "opts": ["Typage fort : la liste n'accepte que des Drone (ou sous-classes), vérifié à la compilation", "La liste contient au maximum 1 Drone", "La liste a une taille fixe", "Rien, c'est un commentaire"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si on tente '_drones.Add(\"texte\");' sur une 'List<Drone>' ?", "opts": ["Ajoute la chaîne quand même", "Erreur de compilation CS1503 (type incompatible)", "Crée un Drone nommé texte", "Retourne false"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Comment supprimer un élément précis 'd' d'une 'List<Drone> _drones' ?", "opts": ["_drones.Pop(d);", "_drones.Delete(d);", "_drones.Remove(d);", "_drones -= d;"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Que retourne '_liste.Count' sur une 'List<Vaisseau>' qui vient d'être créée avec 'new List<Vaisseau>()' ?", "opts": ["NullReferenceException", "null", "-1", "0"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Si une classe 'Vaisseau' possède un champ 'Moteur Propulsion' et un constructeur 'Vaisseau(Moteur m)', quelle relation POO est-ce ?", "opts": ["Composition / Agrégation ('a un')", "Héritage ('est un')", "Polymorphisme", "Surcharge statique"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Pourquoi vérifier 'if (_vaisseaux.Count == 0)' avant d'accéder à '_vaisseaux[0]' ?", "opts": ["Parce que Count vaut null", "Pour éviter une ArgumentOutOfRangeException sur liste vide", "Pour vider la liste", "Parce que [0] est le 2e élément"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Que vaut '_liste[1]' sur une liste contenant [A, B, C] ?", "opts": ["C", "A", "B (indexation à partir de 0)", "Erreur"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Que provoque '_drones.Length' sur une 'List<Drone>' en C# ?", "opts": ["Retourne la capacité mémoire", "Retourne le nombre d'éléments", "Retourne 0", "Erreur de compilation CS1061 (utiliser .Count)"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Dans 'Cargo.Charger(Caisse c)', pourquoi la liste '_caisses' reste-t-elle 'private' ?", "opts": ["Pour empêcher un code externe de faire .Add() en contournant la limite de PoidsMax", "Parce que List ne peut pas être public", "Pour interdire foreach", "Aucune raison"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Comment créer une liste de chaînes en C# moderne (target-typed new) ?", "opts": ["List<string> noms = []; // sans import", "List<string> noms = new();", "string List noms = new;", "new List noms;"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Peut-on ajouter 'null' dans une 'List<Drone>' (hors contexte nullable strict) ?", "opts": ["Convertit null en new Drone()", "Non, jamais", "Oui, d'où l'intérêt de vérifier if (d != null) dans les parcours si nécessaire", "Vide la liste"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Dans 'foreach (Caisse c in _caisses)', peut-on appeler '_caisses.Add(...)' pendant la boucle ?", "opts": ["Arrête la boucle proprement", "Oui sans problème", "Oui uniquement à l'indice 0", "Non, InvalidOperationException (collection modifiée durant l'énumération)"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "poo_comp", "q": "[CODE C# — 4 pts] Complète 'Hangar' : Ajouter(Drone d) et CompterActifs() (ceux avec d.Actif == true).", "starter": "using System;\nusing System.Collections.Generic;\nnamespace EvalPoo5 {\n    class Drone { public bool Actif { get; set; } public Drone(bool a) { Actif = a; } }\n    class Hangar {\n        private List<Drone> _drones = new List<Drone>();\n        public void Ajouter(Drone d) { }\n        public int CompterActifs() { return 0; }\n    }\n}", "tests": [{"label": "2 actifs sur 3", "callMain": false, "assert": "const h=new Hangar(); h.Ajouter(new Drone(true)); h.Ajouter(new Drone(false)); h.Ajouter(new Drone(true)); return h.CompterActifs()===2;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "poo_comp", "q": "[CODE C# — 4 pts] Complète 'Escadrille.ForceMax()' retournant la plus grande Force des vaisseaux (ou 0 si la liste est vide).", "starter": "using System;\nusing System.Collections.Generic;\nnamespace EvalPoo5 {\n    class Vaisseau { public int Force { get; set; } public Vaisseau(int f) { Force = f; } }\n    class Escadrille {\n        private List<Vaisseau> _v = new List<Vaisseau>();\n        public void Ajouter(Vaisseau v) { _v.Add(v); }\n        public int ForceMax() { return 0; }\n    }\n}", "tests": [{"label": "Vide->0, [15,40,25]->40", "callMain": false, "assert": "const e=new Escadrille(); const r0=e.ForceMax()===0; e.Ajouter(new Vaisseau(15)); e.Ajouter(new Vaisseau(40)); e.Ajouter(new Vaisseau(25)); return r0 && e.ForceMax()===40;", "hidden": false}]}]}, {"id": "poo_s6", "code": "S6", "chapter": 6, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.6 — Héritage (:), protected & base(...)", "scope": "Chapitre 6 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Dans 'class Chasseur : Vaisseau', quel terme désigne Vaisseau ?", "opts": ["La classe de base (ou classe mère / parent)", "La classe dérivée", "L'interface", "La struct"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Une classe fille peut-elle lire un champ 'protected int _vie;' de sa classe mère ?", "opts": ["Non, jamais", "Oui, protected autorise la classe elle-même et toutes ses classes dérivées", "Uniquement depuis Main()", "Uniquement si static"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Depuis 'Program.Main()' (classe externe), peut-on lire un champ 'protected int _vie;' d'un objet Vaisseau ?", "opts": ["Oui si on passe par new", "Oui, protected = public", "Non, erreur de compilation CS0122", "Seulement en lecture"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Si 'class A { public A(int x) {} }' et 'class B : A { public B() {} }' (sans : base), que se passe-t-il ?", "opts": ["Fonctionne normalement", "x vaut 0 automatiquement", "B ignore le constructeur de A", "Erreur de compilation CS7036 (A n'a pas de constructeur sans paramètre)"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Dans une hiérarchie Entite -> Vaisseau -> Cuirasse, dans quel ordre s'exécutent les constructeurs lors de 'new Cuirasse()' ?", "opts": ["Entite, puis Vaisseau, puis Cuirasse", "Cuirasse, puis Vaisseau, puis Entite", "Uniquement Cuirasse", "Vaisseau, puis Entite, puis Cuirasse"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Pourquoi préférer la composition à l'héritage pour relier un Vaisseau et son Moteur ?", "opts": ["Parce que l'héritage est interdit en C#", "Un Vaisseau A UN Moteur (il n'EST PAS un Moteur)", "Parce que Moteur ne peut pas avoir de constructeur", "Aucune différence"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Que fait 'base.ToString()' dans une classe fille ?", "opts": ["Retourne toujours \"\"", "Appelle la classe fille en boucle", "Appelle l'implémentation de ToString() définie dans la classe parente", "Crée une instance parente"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Si 'Chasseur' hérite de 'Vaisseau', laquelle de ces affectations est un upcast valide ?", "opts": ["Vaisseau v = new int();", "Chasseur c = new Vaisseau();", "int v = new Chasseur();", "Vaisseau v = new Chasseur();"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Avec 'Vaisseau v = new Chasseur();', peut-on accéder directement à 'v.Missiles' (propre à Chasseur) sans cast ?", "opts": ["Non, le type statique de v est Vaisseau (erreur CS1061)", "Oui toujours", "Oui si protected", "Oui si static"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Peut-on hériter de DEUX classes mères en C# : 'class Hybride : Chasseur, Cargo' ?", "opts": ["Oui toujours", "Non, C# n'autorise pas l'héritage multiple de classes (CS1721)", "Oui si elles sont abstract", "Oui si elles ont le même namespace"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Comment vérifier à l'exécution si un 'Vaisseau v' est en réalité un 'Chasseur' ?", "opts": ["if (typeof(v) == 'Chasseur')", "if (v == Chasseur)", "if (v is Chasseur c)", "if (v.Extends(Chasseur))"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Si une classe est marquée 'sealed class DroneFinal : Drone', que se passe-t-il si une autre classe tente d'en hériter ?", "opts": ["Avertissement seulement", "Héritage normal", "Les méthodes deviennent private", "Erreur de compilation CS0509"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "poo_inh", "q": "[CODE C# — 4 pts] Crée 'class Cargo : Vaisseau' avec propriété 'Capacite', constructeur (string nom, int cap) : base(nom).", "starter": "using System;\nnamespace EvalPoo6 {\n    class Vaisseau { public string Nom { get; set; } public Vaisseau(string n) { Nom = n; } }\n    // Crée Cargo : Vaisseau ici\n}", "tests": [{"label": "Cargo('Hull-C', 4000)", "callMain": false, "assert": "const c=new Cargo('Hull-C',4000); return c instanceof Vaisseau && c.Nom==='Hull-C' && c.Capacite===4000;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "poo_inh", "q": "[CODE C# — 4 pts] Passe '_vie' en protected dans Unite et crée 'Tank : Unite' avec constructeur(int v) : base(v) et 'public void Blinder() { _vie += 100; }'.", "starter": "using System;\nnamespace EvalPoo6 {\n    class Unite {\n        private int _vie;\n        public int Vie { get { return _vie; } }\n        public Unite(int v) { _vie = v; }\n    }\n    // Crée Tank : Unite ici\n}", "tests": [{"label": "Tank(50).Blinder() -> 150", "callMain": false, "assert": "const t=new Tank(50); t.Blinder(); return t instanceof Unite && t.Vie===150;", "hidden": false}]}]}, {"id": "poo_s7", "code": "S7", "chapter": 7, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 30, "title": "Sommatif Ch.7 — Polymorphisme (virtual, abstract, interface)", "scope": "Chapitre 7 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si on écrit 'new Unite()' sur 'abstract class Unite' ?", "opts": ["Erreur de compilation CS0144 (impossible de créer une instance de classe abstraite)", "Crée un objet vide", "Retourne null", "Appelle la 1re sous-classe"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si 'class Sniper : Unite' utilise 'override' sur une méthode NON virtual/abstract de Unite ?", "opts": ["Redéfinit la méthode normalement", "Erreur de compilation CS0506", "Rend la méthode virtual automatiquement", "Retourne 0"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Une classe abstraite peut-elle posséder un constructeur 'protected Unite(string nom)' ?", "opts": ["Uniquement static", "Non, jamais de constructeur dans une classe abstract", "Oui, appelé par les classes filles via : base(nom)", "Uniquement sans paramètre"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Une classe qui implémente 'interface IArme { int Tirer(); }' en oubliant 'Tirer()' provoque :", "opts": ["Rien tant qu'on n'appelle pas Tirer()", "Tirer() retourne 0 par défaut", "La classe devient interface", "Erreur de compilation CS0535"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Peut-on écrire 'class Drone : Vaisseau, IArme, IReparable' en C# ?", "opts": ["Oui : 1 classe mère maximum + autant d'interfaces que souhaité", "Non, maximum 1 interface", "Non, on ne peut pas combiner classe mère et interface", "Seulement si Drone est struct"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Dans 'class Turbo : Moteur', comment réutiliser le résultat de 'Moteur.Puissance()' dans l'override ?", "opts": ["this.Puissance()", "base.Puissance()", "super.Puissance()", "Moteur.Puissance()"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Pourquoi une classe normale nommée 'Image' (commençant par I) n'est-elle PAS une interface ?", "opts": ["Image est un mot réservé", "En C#, tout nom commençant par I est une interface", "Parce qu'une interface est déclarée avec le mot-clé 'interface', pas par sa 1re lettre", "Parce qu'elle a 5 lettres"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Quelle différence entre une méthode 'virtual' et une méthode 'abstract' ?", "opts": ["virtual est réservé aux interfaces", "abstract a un corps, virtual non", "Aucune différence", "virtual fournit une implémentation par défaut (override facultatif) ; abstract n'a pas de corps (override obligatoire)"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Si 'List<Forme> formes' contient un Carre et un Rectangle, que fait 'f.Aire()' dans un foreach ?", "opts": ["Appelle dynamiquement Carre.Aire() ou Rectangle.Aire() selon le type réel de chaque objet", "Appelle toujours Forme.Aire()", "Provoque une erreur", "Retourne toujours 0"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Peut-on déclarer une variable de type interface : 'IReparable cible = new Station(50);' ?", "opts": ["Non, une interface ne peut pas être un type de variable", "Oui, c'est le polymorphisme par interface", "Uniquement avec abstract", "Uniquement en static"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Une méthode 'abstract' peut-elle exister dans une classe NON-abstraite ?", "opts": ["Oui si elle est public", "Oui toujours", "Non, erreur de compilation CS0513", "Oui si elle retourne void"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Pourquoi préfère-t-on le polymorphisme à une chaîne de 'if (u is Chasseur) ... else if (u is Croiseur) ...' ?", "opts": ["Aucune raison", "Pour supprimer toutes les classes", "Pour éviter foreach", "Pour ajouter de nouveaux types sans modifier le code appelant (principe Ouvert/Fermé)"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "poo_poly", "q": "[CODE C# — 4 pts] À partir de 'abstract class Arme { public abstract int Degats(); }', crée 'Laser : Arme' (20) et 'Torpille : Arme' (55), puis complète SommeDegats(List<Arme> l).", "starter": "using System;\nusing System.Collections.Generic;\nnamespace EvalPoo7 {\n    abstract class Arme { public abstract int Degats(); }\n    // Crée Laser et Torpille\n    class Program {\n        static int SommeDegats(List<Arme> l) {\n            int s = 0;\n            return s;\n        }\n    }\n}", "tests": [{"label": "Laser(20)+Torpille(55)==75", "callMain": false, "assert": "return SommeDegats([new Laser(), new Torpille()])===75;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "poo_poly", "q": "[CODE C# — 4 pts] Implémente 'interface IBoostable { void Booster(); }' dans 'Moteur' (Vitesse += 25).", "starter": "using System;\nnamespace EvalPoo7 {\n    interface IBoostable { void Booster(); }\n    class Moteur : IBoostable {\n        public int Vitesse { get; set; }\n        public Moteur(int v) { Vitesse = v; }\n        // Implémente Booster()\n    }\n}", "tests": [{"label": "50 -> Booster() -> 75", "callMain": false, "assert": "const m=new Moteur(50); m.Booster(); return m.Vitesse===75;", "hidden": false}]}]}, {"id": "poo_s8", "code": "S8", "chapter": 8, "kind": "sommatif", "maxPts": 20, "minCodePts": 3, "durationMin": 40, "title": "Sommatif Ch.8 — Synthèse Finale POO", "scope": "Chapitre 8 : 12 QCM (banque dédiée) + 2 défis code C# compilés serveur (8 pts) — 1 essai", "questions": [{"id": 1, "type": "mcq", "pts": 1, "q": "Quelle combinaison résume les 3 piliers fondamentaux de la POO vus dans la campagne ?", "opts": ["Encapsulation, Héritage, Polymorphisme", "Boucles, Tableaux, Switch", "Namespace, Console, Parse", "Struct, Ref, Out"], "ans": 0}, {"id": 2, "type": "mcq", "pts": 1, "q": "Si une classe 'Boss' a 'private int _vie;' et 'public void Subir(int d)', pourquoi est-ce mieux que 'public int Vie;' libre ?", "opts": ["C'est uniquement esthétique", "Boss garantit lui-même que _vie ne devient jamais négative", "Pour interdire les constructeurs", "Pour rendre Boss static"], "ans": 1}, {"id": 3, "type": "mcq", "pts": 1, "q": "Dans 'abstract class Unite : IReparable', une classe fille 'Chasseur : Unite' implémente-t-elle automatiquement IReparable ?", "opts": ["Seulement si Chasseur est abstract", "Non, elle doit réécrire : IReparable", "Oui, par héritage de Unite", "Jamais"], "ans": 2}, {"id": 4, "type": "mcq", "pts": 1, "q": "Si 'Unite u = new Croiseur(300);', quelle méthode Puissance() est exécutée si Unite.Puissance() est abstract et Croiseur fait override ?", "opts": ["Erreur de compilation", "Unite.Puissance()", "Object.Puissance()", "Croiseur.Puissance() (liaison dynamique)"], "ans": 3}, {"id": 5, "type": "mcq", "pts": 1, "q": "Que se passe-t-il si on modifie la propriété d'un objet 'b' passé en paramètre à 'Flotte.Frapper(Boss b)' ?", "opts": ["L'objet Boss de l'appelant est directement mis à jour (type référence)", "Une copie de Boss est modifiée", "b devient null", "Il faut obligatoirement écrire ref Boss b"], "ans": 0}, {"id": 6, "type": "mcq", "pts": 1, "q": "Quel modificateur choisir pour un champ '_energie' utilisable par une classe fille mais caché de Program.Main() ?", "opts": ["private", "protected", "public", "static"], "ans": 1}, {"id": 7, "type": "mcq", "pts": 1, "q": "Si une classe 'Armee' contient 'private List<Unite> _unites = new List<Unite>();', on combine :", "opts": ["Uniquement de l'impératif", "Uniquement des types valeur", "Encapsulation + Composition + Polymorphisme", "Héritage multiple"], "ans": 2}, {"id": 8, "type": "mcq", "pts": 1, "q": "Que provoque 'set { Vie = value; }' à l'intérieur de la propriété 'Vie' ?", "opts": ["Ne fait rien", "Met _vie à value", "Erreur de syntaxe", "StackOverflowException (récursion infinie)"], "ans": 3}, {"id": 9, "type": "mcq", "pts": 1, "q": "Dans 'public Croiseur(string n, int v) : base(n, v)', que se passe-t-il si on supprime ': base(n, v)' et que Vaisseau n'a pas de constructeur sans paramètre ?", "opts": ["Erreur de compilation CS7036", "n et v sont transmis automatiquement", "n vaut \"\" et v vaut 0", "Avertissement seulement"], "ans": 0}, {"id": 10, "type": "mcq", "pts": 1, "q": "Comment redéfinir ToString() dans une classe fille tout en réutilisant le ToString() de la classe mère ?", "opts": ["public string ToString() => this.ToString();", "public override string ToString() => \"[TAG] \" + base.ToString();", "static string ToString() => base();", "override ToString = base;"], "ans": 1}, {"id": 11, "type": "mcq", "pts": 1, "q": "Quelle propriété indique le nombre d'éléments d'une 'List<Unite>' ?", "opts": [".Size", ".Length", ".Count", ".GetLength(0)"], "ans": 2}, {"id": 12, "type": "mcq", "pts": 1, "q": "Pourquoi séparer les tests de notation sommatifs côté serveur plutôt que dans le navigateur ?", "opts": ["Aucune raison", "Parce que le navigateur ne sait pas afficher du texte", "Pour augmenter le nombre de clics", "Pour empêcher toute lecture des corrigés ou falsification locale des résultats"], "ans": 3}, {"id": 13, "type": "code", "pts": 4, "docId": "poo_poly", "q": "[CODE C# — 4 pts] Crée 'Croiseur : Vaisseau' appelant ': base(nom, vie)' et redéfinissant 'public override int Puissance()' => 60.", "starter": "using System;\nnamespace EvalPoo8 {\n    class Vaisseau {\n        public string Nom { get; set; }\n        public int Vie { get; set; }\n        public Vaisseau(string n, int v) { Nom = n; Vie = v; }\n        public virtual int Puissance() { return 10; }\n    }\n    // Crée Croiseur : Vaisseau\n}", "tests": [{"label": "Croiseur('Perseus',300) -> 60", "callMain": false, "assert": "const c=new Croiseur('Perseus',300); return c instanceof Vaisseau && c.Nom==='Perseus' && c.Vie===300 && c.Puissance()===60;", "hidden": false}]}, {"id": 14, "type": "code", "pts": 4, "docId": "poo_poly", "q": "[CODE C# — 4 pts] Complète 'Flotte.Frapper(Boss b)' : chaque unité de _u inflige u.Puissance() à b, puis retourne b.EstVaincu.", "starter": "using System;\nusing System.Collections.Generic;\nnamespace EvalPoo8 {\n    class Boss { private int _v; public int Vie => _v; public bool EstVaincu => _v <= 0; public Boss(int v) { _v = v; } public void Subir(int d) { _v = _v - d < 0 ? 0 : _v - d; } }\n    abstract class Unite { public abstract int Puissance(); }\n    class Chasseur : Unite { public override int Puissance() { return 25; } }\n    class Croiseur : Unite { public override int Puissance() { return 60; } }\n    class Flotte {\n        private List<Unite> _u = new List<Unite>();\n        public void Ajouter(Unite u) { _u.Add(u); }\n        public bool Frapper(Boss b) { return false; }\n    }\n}", "tests": [{"label": "25+60 vs Boss(80) -> true", "callMain": false, "assert": "const f=new Flotte(); f.Ajouter(new Chasseur()); f.Ajouter(new Croiseur()); const b=new Boss(80); return f.Frapper(b)===true && b.Vie===0;", "hidden": false}]}]}]};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🎓 Super C#")
    .addItem("1. Initialiser / Mettre à jour les onglets", "initTabs")
    .addItem("2. Générer les codes manquants", "generateMissingCodes")
    .addItem("3. Générer planche codes à imprimer", "generatePrintableCodes")
    .addItem("4. Appliquer mise en forme Notes", "applyNotesFormatting")
    .addItem("5. Détecter le plagiat (Copies_Sommatifs)", "detectPlagiarism")
    .addSeparator()
    .addItem("6. Reset Sommatif (1 élève)", "resetSommatifStudent")
    .addItem("7. Reset Sommatif (toute une classe)", "resetSommatifClass")
    .addItem("8. Reset COMPLET (1 élève)", "resetFullStudent")
    .addItem("9. Reset COMPLET (toute une classe)", "resetFullClass")
    .addToUi();
}

function initTabs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateTab(ss, "Eleves", ["CodeSecret", "Prenom", "Nom", "Classe", "Actif"]);
  getOrCreateTab(ss, "Progression", [
    "Cle", "CodeSecret", "Classe", "Nom", "Prenom", "Campagne",
    "Missions", "Bonus", "Score", "Shiny", "Formatifs", "DerniereSynchro"
  ]);

  const sommHeaders = ["EvalId", "Campagne", "Titre", "ClassesOuvertes (ex: 5TID / TOUTES / NON)", "DureeMin", "CodeSeance (optionnel)", "SEB_Obligatoire (OUI/NON)", "FeedbackVisible (OUI/NON)"];
  const shSomm = getOrCreateTab(ss, "Sommatifs", sommHeaders);
  // Migration douce v3 -> v4 si l'onglet Sommatifs existe déjà
  shSomm.getRange(1, 1, 1, sommHeaders.length).setValues([sommHeaders]).setFontWeight("bold").setBackground("#0f172a").setFontColor("#38bdf8");
  if (shSomm.getLastRow() < 2) {
    const rows = [];
    ["imp", "poo"].forEach(c => {
      (SOMMATIFS_BANK[c] || []).forEach(ev => {
        rows.push([ev.id, c.toUpperCase(), ev.title, "NON", ev.durationMin || 30, "", "NON", "NON"]);
      });
    });
    if (rows.length) shSomm.getRange(2, 1, rows.length, 8).setValues(rows);
  } else {
    const nRows = shSomm.getLastRow() - 1;
    const extraCols = shSomm.getRange(2, 7, nRows, 2).getValues();
    let changed = false;
    for (let i = 0; i < extraCols.length; i++) {
      if (String(extraCols[i][0]).trim() === "") { extraCols[i][0] = "NON"; changed = true; }
      if (String(extraCols[i][1]).trim() === "") { extraCols[i][1] = "NON"; changed = true; }
    }
    if (changed) shSomm.getRange(2, 7, nRows, 2).setValues(extraCols);
  }

  const shNotes = getOrCreateTab(ss, "Sommatifs_Notes", [
    "Cle", "CodeSecret", "Classe", "Nom", "Prenom", "EvalId",
    "Note", "Max", "QCM", "Code", "DetailsCode", "AltTab", "Collages", "DureeMin", "HorsTemps", "Date"
  ]);
  // Met à jour les en-têtes si v2 -> v3
  if (shNotes.getLastColumn() < 16) {
    const hdr = ["Cle", "CodeSecret", "Classe", "Nom", "Prenom", "EvalId",
      "Note", "Max", "QCM", "Code", "DetailsCode", "AltTab", "Collages", "DureeMin", "HorsTemps", "Date"];
    shNotes.getRange(1, 1, 1, hdr.length).setValues([hdr]).setFontWeight("bold").setBackground("#0f172a").setFontColor("#38bdf8");
  }

  getOrCreateTab(ss, "Copies_Sommatifs", [
    "Cle", "CodeSecret", "Classe", "Nom", "Prenom", "EvalId", "QuestionId", "TestAuto", "CodeEleve", "Date"
  ]);

  const shSess = getOrCreateTab(ss, "Sommatifs_Sessions", ["Cle", "CodeSecret", "EvalId", "DebutISO", "DureeMin"]);
  const shSave = getOrCreateTab(ss, "Sauvegardes", ["CodeSecret", "UpdatedAt", "StateJSON"]);
  const shFb = getOrCreateTab(ss, "Sommatifs_Feedback", ["Cle", "CodeSecret", "EvalId", "FeedbackJSON", "Date"]);
  // Masque les onglets techniques pour garder le classeur propre
  try { shSave.hideSheet(); } catch(e) {}
  try { shSess.hideSheet(); } catch(e) {}
  try { shFb.hideSheet(); } catch(e) {}

  applyNotesFormatting();
  SpreadsheetApp.getUi().alert("Tous les onglets Super C# v3 sont prêts !");
}

function applyNotesFormatting() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName("Sommatifs_Notes");
  if (!sh) return;
  const rules = [];
  const noteRange = sh.getRange("G2:G500");
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThanOrEqualTo(12)
    .setBackground("#dcfce7").setFontColor("#166534")
    .setRanges([noteRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberLessThan(10)
    .setBackground("#fee2e2").setFontColor("#991b1b")
    .setRanges([noteRange]).build());

  const altPasteRange = sh.getRange("L2:M500");
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThan(0)
    .setBackground("#ffedd5").setFontColor("#9a3412").setBold(true)
    .setRanges([altPasteRange]).build());

  const htRange = sh.getRange("O2:O500");
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextStartsWith("OUI")
    .setBackground("#fecaca").setFontColor("#991b1b").setBold(true)
    .setRanges([htRange]).build());

  sh.setConditionalFormatRules(rules);
}

function generatePrintableCodes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const shEl = ss.getSheetByName("Eleves");
  if (!shEl || shEl.getLastRow() < 2) {
    SpreadsheetApp.getUi().alert("Ajoute d'abord tes élèves dans l'onglet Eleves et génère leurs codes.");
    return;
  }
  const rows = shEl.getRange(2, 1, shEl.getLastRow() - 1, 5).getValues()
    .filter(r => String(r[0]).trim() && String(r[4] || "OUI").trim().toUpperCase() !== "NON");

  let sh = ss.getSheetByName("Codes_A_Imprimer");
  if (sh) sh.clear(); else sh = ss.insertSheet("Codes_A_Imprimer");

  sh.setColumnWidth(1, 290);
  sh.setColumnWidth(2, 24);
  sh.setColumnWidth(3, 290);

  let rIdx = 1;
  for (let i = 0; i < rows.length; i += 2) {
    const pair = [rows[i], rows[i + 1]];
    for (let c = 0; c < 2; c++) {
      const st = pair[c];
      if (!st) continue;
      const col = c === 0 ? 1 : 3;
      const cardText =
        "SUPER C# — CARTE D'ACCÈS ÉLÈVE\n" +
        "Élève : " + st[1] + " " + st[2] + " (" + st[3] + ")\n" +
        "CODE PERSONNEL :  " + st[0] + "\n" +
        "Site : " + SITE_URL + "\n" +
        "(Code personnel — ne pas partager)";
      const cell = sh.getRange(rIdx, col);
      cell.setValue(cardText)
        .setWrap(true)
        .setVerticalAlignment("middle")
        .setHorizontalAlignment("center")
        .setFontFamily("Consolas")
        .setFontSize(10)
        .setBackground("#f8fafc")
        .setBorder(true, true, true, true, false, false, "#0f172a", SpreadsheetApp.BorderStyle.DASHED);
    }
    sh.setRowHeight(rIdx, 108);
    sh.setRowHeight(rIdx + 1, 14);
    rIdx += 2;
  }
  ss.setActiveSheet(sh);
  SpreadsheetApp.getUi().alert("Planche générée dans l'onglet 'Codes_A_Imprimer' (" + rows.length + " cartes prêtes à imprimer/découper) !");
}

function makeCode_() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    if (i === 4) out += "-";
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function generateMissingCodes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = getOrCreateTab(ss, "Eleves", ["CodeSecret", "Prenom", "Nom", "Classe", "Actif"]);
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return;
  const data = sh.getRange(2, 1, lastRow - 1, 5).getValues();
  const used = new Set(data.map(r => String(r[0]).trim().toUpperCase()).filter(Boolean));
  let created = 0;
  for (let i = 0; i < data.length; i++) {
    const hasName = String(data[i][1]).trim() || String(data[i][2]).trim();
    if (hasName && !String(data[i][0]).trim()) {
      let c = makeCode_();
      while (used.has(c)) c = makeCode_();
      used.add(c);
      data[i][0] = c;
      if (String(data[i][4]).trim() === "") data[i][4] = "OUI";
      created++;
    }
  }
  sh.getRange(2, 1, data.length, 5).setValues(data);
  SpreadsheetApp.getUi().alert(created + " code(s) élève généré(s) !");
}

function getOrCreateTab(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#0f172a").setFontColor("#38bdf8");
    sh.setFrozenRows(1);
  } else if (headers && headers.length > 0 && sh.getLastColumn() < headers.length) {
    const startCol = sh.getLastColumn() + 1;
    const missing = headers.slice(startCol - 1);
    const rng = sh.getRange(1, startCol, 1, missing.length);
    rng.setValues([missing]).setFontWeight("bold").setBackground("#0f172a").setFontColor("#38bdf8");
  }
  return sh;
}

function findStudentByCode_(ss, rawCode) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return null;
  const sh = ss.getSheetByName("Eleves");
  if (!sh || sh.getLastRow() < 2) return null;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  for (let i = 0; i < rows.length; i++) {
    const rowCode = String(rows[i][0] || "").trim().toUpperCase();
    const actif = String(rows[i][4] || "OUI").trim().toUpperCase();
    if (rowCode === code && actif !== "NON" && actif !== "FALSE") {
      return {
        code: rowCode,
        fname: String(rows[i][1] || "").trim(),
        lname: String(rows[i][2] || "").trim(),
        cls: String(rows[i][3] || "-").trim()
      };
    }
  }
  return null;
}

function getSavedState_(ss, code) {
  const sh = ss.getSheetByName("Sauvegardes");
  if (!sh || sh.getLastRow() < 2) return null;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toUpperCase() === code) {
      return String(rows[i][2] || "") || null;
    }
  }
  return null;
}

function findSommatifDef_(evalId) {
  const all = [].concat(SOMMATIFS_BANK.imp || [], SOMMATIFS_BANK.poo || []);
  for (let i = 0; i < all.length; i++) {
    if (all[i].id === evalId) return all[i];
  }
  return null;
}

function isSommatifOpen_(ss, evalId, studentCls) {
  const sh = ss.getSheetByName("Sommatifs");
  if (!sh || sh.getLastRow() < 2) return { open: false, durationMin: 30, sessionCode: "", sebRequired: false, feedbackVisible: false };
  const cols = Math.max(8, sh.getLastColumn());
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, cols).getValues();
  const clsNorm = String(studentCls || "").trim().toUpperCase();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === evalId) {
      const raw = String(rows[i][3] || "NON").trim().toUpperCase();
      const dur = Number(rows[i][4]) || 30;
      const sessionCode = String(rows[i][5] || "").trim().toUpperCase();
      const sebVal = String(rows[i][6] || "NON").trim().toUpperCase();
      const sebRequired = (sebVal === "OUI" || sebVal === "TRUE" || sebVal === "1");
      const fbVal = String(rows[i][7] || "NON").trim().toUpperCase();
      const feedbackVisible = (fbVal === "OUI" || fbVal === "TRUE" || fbVal === "1");
      if (!raw || raw === "NON" || raw === "FALSE" || raw === "0") {
        return { open: false, durationMin: dur, sessionCode: sessionCode, sebRequired: sebRequired, feedbackVisible: feedbackVisible };
      }
      if (raw === "OUI" || raw === "TRUE" || raw === "1" || raw === "TOUTES" || raw === "ALL" || raw === "*") {
        return { open: true, durationMin: dur, sessionCode: sessionCode, sebRequired: sebRequired, feedbackVisible: feedbackVisible };
      }
      const allowed = raw.split(/[,;\s]+/).map(s => s.trim()).filter(Boolean);
      return { open: allowed.indexOf(clsNorm) !== -1, durationMin: dur, sessionCode: sessionCode, sebRequired: sebRequired, feedbackVisible: feedbackVisible };
    }
  }
  return { open: false, durationMin: 30, sessionCode: "", sebRequired: false, feedbackVisible: false };
}

function getOrStartSession_(ss, noteKey, studentCode, evalId, durationMin) {
  const sh = getOrCreateTab(ss, "Sommatifs_Sessions", ["Cle", "CodeSecret", "EvalId", "DebutISO", "DureeMin"]);
  const lastRow = sh.getLastRow();
  if (lastRow >= 2) {
    const rows = sh.getRange(2, 1, lastRow - 1, 5).getValues();
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][0]) === String(noteKey)) {
        return { startIso: String(rows[i][3]), durationMin: Number(rows[i][4]) || durationMin };
      }
    }
  }
  const nowIso = new Date().toISOString();
  sh.appendRow([noteKey, studentCode, evalId, nowIso, durationMin]);
  return { startIso: nowIso, durationMin: durationMin };
}

function hasSubmittedSommatif_(ss, key) {
  const sh = ss.getSheetByName("Sommatifs_Notes");
  if (!sh || sh.getLastRow() < 2) return false;
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (String(vals[i][0]) === String(key)) return true;
  }
  return false;
}

function upsertByKey_(sh, keyColIdx, keyVal, rowValues) {
  const lastRow = sh.getLastRow();
  let targetRow = lastRow + 1;
  if (lastRow >= 2) {
    const vals = sh.getRange(2, keyColIdx, lastRow - 1, 1).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (String(vals[i][0]) === String(keyVal)) { targetRow = i + 2; break; }
    }
  }
  sh.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
  return targetRow;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const student = findStudentByCode_(ss, data.code);

    if (!student) {
      return jsonOut_({ status: "error", message: "Code élève inconnu ou désactivé." });
    }

    if (data.action === "login") {
      const rawSaved = getSavedState_(ss, student.code);
      let savedState = rawSaved;
      let resetAt = null;
      if (rawSaved) {
        try {
          const parsed = JSON.parse(rawSaved);
          if (parsed && parsed.__resetAt) {
            savedState = null;
            resetAt = String(parsed.__resetAt);
          }
        } catch(e) {}
      }
      const submittedSommatifs = getSubmittedSommatifs_(ss, student.code);
      return jsonOut_({ status: "ok", student: student, savedState: savedState, resetAt: resetAt, submittedSommatifs: submittedSommatifs });
    }

    if (data.action === "sync") {
      const sh = getOrCreateTab(ss, "Progression", [
        "Cle", "CodeSecret", "Classe", "Nom", "Prenom", "Campagne",
        "Missions", "Bonus", "Score", "Shiny", "Formatifs", "DerniereSynchro",
        "MissionEnCours", "ErreursMission"
      ]);
      const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
      const camp = String(data.campaign || "IMPERATIF").toUpperCase();
      const key = student.code + "|" + camp;
      const formStr = Array.isArray(data.formatifs) ? data.formatifs.join(" / ") : "";
      upsertByKey_(sh, 1, key, [
        key, student.code, student.cls, student.lname, student.fname, camp,
        (data.missionsDone || 0) + "/" + (data.missionsTotal || 0),
        data.secretDone || 0,
        data.score || 0,
        data.shiny || 0,
        formStr,
        nowStr,
        String(data.currentMission || ""),
        Number(data.currentMissionErrors || 0)
      ]);
      if (data.stateJson && String(data.stateJson).length <= 49000) {
        const shSave = getOrCreateTab(ss, "Sauvegardes", ["CodeSecret", "UpdatedAt", "StateJSON"]);
        upsertByKey_(shSave, 1, student.code, [student.code, nowStr, String(data.stateJson)]);
      }
      return jsonOut_({ status: "ok", student: student.fname + " " + student.lname });
    }

    if (data.action === "report_bug") {
      const shRep = getOrCreateTab(ss, "Signalements", [
        "Date", "Classe", "Nom", "Prenom", "CodeSecret", "Campagne", "Mission", "Erreur", "CodeEleve"
      ]);
      const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
      shRep.appendRow([
        nowStr,
        student.cls,
        student.lname,
        student.fname,
        student.code,
        String(data.campaign || ""),
        String(data.missionId || ""),
        String(data.errorMsg || "").slice(0, 600),
        String(data.studentSource || "").slice(0, 12000)
      ]);
      return jsonOut_({ status: "ok", message: "Signalement enregistré pour le professeur." });
    }

    if (data.action === "start_sommatif") {
      const evalId = String(data.evalId || "").trim();
      const def = findSommatifDef_(evalId);
      if (!def) return jsonOut_({ status: "error", message: "Sommatif introuvable." });
      const cfg = isSommatifOpen_(ss, evalId, student.cls);
      if (!cfg.open) return jsonOut_({ status: "error", message: "Ce sommatif n'est pas ouvert pour ta classe (" + student.cls + ")." });
      if (cfg.sebRequired) {
        const ua = String(data.userAgent || "");
        if (ua.indexOf(SEB_USER_AGENT_TOKEN) === -1) {
          return jsonOut_({ status: "error", message: "Cet examen doit être lancé via Safe Exam Browser (fichier .seb du cours)." });
        }
      }
      if (cfg.sessionCode) {
        const entered = String(data.sessionCode || "").trim().toUpperCase();
        if (!entered) {
          return jsonOut_({ status: "need_session_code", message: "Entre le code séance affiché au tableau par le professeur :" });
        }
        if (entered !== cfg.sessionCode) {
          return jsonOut_({ status: "error", message: "Code séance incorrect." });
        }
      }
      const noteKey = student.code + "|" + evalId;
      if (hasSubmittedSommatif_(ss, noteKey)) {
        return jsonOut_({ status: "error", message: "Tu as déjà passé ce sommatif (1 seul essai autorisé)." });
      }
      const sess = getOrStartSession_(ss, noteKey, student.code, evalId, cfg.durationMin);
      const elapsedSec = Math.floor((Date.now() - Date.parse(sess.startIso)) / 1000);
      const remainingSec = Math.max(0, sess.durationMin * 60 - elapsedSec);
      if (remainingSec <= 0) {
        return jsonOut_({ status: "error", message: "Le temps imparti (" + sess.durationMin + " min) pour ce sommatif est écoulé." });
      }
      const sanitized = {
        id: def.id, code: def.code, chapter: def.chapter, kind: "sommatif",
        maxPts: def.maxPts, durationMin: sess.durationMin, title: def.title, scope: def.scope,
        questions: def.questions.map(q => q.type === "mcq"
          ? { id: q.id, type: "mcq", pts: q.pts, q: q.q, opts: q.opts }
          : { id: q.id, type: "code", pts: q.pts, docId: q.docId, q: q.q, starter: q.starter, tests: q.tests })
      };
      const endsAtIso = new Date(Date.parse(sess.startIso) + sess.durationMin * 60 * 1000).toISOString();
      return jsonOut_({ status: "ok", attemptId: noteKey, remainingSec: remainingSec, serverEndsAt: endsAtIso, evaluation: sanitized });
    }

    if (data.action === "submit_sommatif") {
      const evalId = String(data.evalId || "").trim();
      const def = findSommatifDef_(evalId);
      if (!def) return jsonOut_({ status: "error", message: "Sommatif introuvable." });
      const noteKey = student.code + "|" + evalId;
      if (hasSubmittedSommatif_(ss, noteKey)) {
        return jsonOut_({ status: "error", message: "Soumission déjà enregistrée." });
      }
      const mcqAnswers = data.mcqAnswers || {};
      let mcqPts = 0;
      def.questions.forEach(q => {
        if (q.type === "mcq" && Number(mcqAnswers[q.id]) === q.ans) mcqPts += q.pts;
      });
      const codePts = Math.max(0, Math.min(8, Number(data.codePts) || 0));
      const total = Math.round((mcqPts + codePts) * 10) / 10;

      // Vérification serveur du temps écoulé
      const cfg = isSommatifOpen_(ss, evalId, student.cls);
      const sess = getOrStartSession_(ss, noteKey, student.code, evalId, cfg.durationMin);
      const elapsedMin = Math.round(((Date.now() - Date.parse(sess.startIso)) / 60000) * 10) / 10;
      const horsTemps = elapsedMin > (sess.durationMin + 2)
        ? ("OUI (+" + Math.round((elapsedMin - sess.durationMin) * 10) / 10 + " min)")
        : "NON";

      const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
      const sh = getOrCreateTab(ss, "Sommatifs_Notes", [
        "Cle", "CodeSecret", "Classe", "Nom", "Prenom", "EvalId",
        "Note", "Max", "QCM", "Code", "DetailsCode", "AltTab", "Collages", "DureeMin", "HorsTemps", "Date"
      ]);
      upsertByKey_(sh, 1, noteKey, [
        noteKey, student.code, student.cls, student.lname, student.fname, evalId,
        total, def.maxPts, mcqPts, codePts, String(data.codeDetails || ""),
        Number(data.altTabs) || 0, Number(data.pastes) || 0, elapsedMin, horsTemps, nowStr
      ]);

      // Archive du vrai code C# de chaque défi pour vérification / défense orale
      if (Array.isArray(data.codeSubmissions) && data.codeSubmissions.length > 0) {
        const shCop = getOrCreateTab(ss, "Copies_Sommatifs", [
          "Cle", "CodeSecret", "Classe", "Nom", "Prenom", "EvalId", "QuestionId", "TestAuto", "CodeEleve", "Date"
        ]);
        data.codeSubmissions.forEach(sub => {
          const cKey = noteKey + "|Q" + sub.qId;
          upsertByKey_(shCop, 1, cKey, [
            cKey, student.code, student.cls, student.lname, student.fname, evalId,
            "Q" + sub.qId, sub.passed ? "OK" : "KO", String(sub.code || ""), nowStr
          ]);
        });
      }

      // Sauvegarde du feedback détaillé (visible par l'élève uniquement quand FeedbackVisible = OUI)
      const mcqFeedback = [];
      def.questions.forEach(q => {
        if (q.type === "mcq") {
          const chosenIdx = mcqAnswers[q.id] !== undefined ? Number(mcqAnswers[q.id]) : -1;
          const ok = chosenIdx === q.ans;
          mcqFeedback.push({
            id: q.id,
            q: q.q,
            ok: ok,
            chosen: chosenIdx >= 0 && q.opts[chosenIdx] !== undefined ? q.opts[chosenIdx] : "(Aucune réponse)",
            correct: q.opts[q.ans]
          });
        }
      });
      const codeFeedback = [];
      def.questions.forEach(q => {
        if (q.type === "code") {
          const sub = Array.isArray(data.codeSubmissions) ? data.codeSubmissions.find(s => Number(s.qId) === Number(q.id)) : null;
          codeFeedback.push({
            id: q.id,
            q: q.q,
            ok: !!(sub && sub.passed),
            errMsg: sub && sub.errMsg ? String(sub.errMsg) : "",
            code: sub && sub.code ? String(sub.code) : ""
          });
        }
      });
      const fbObj = {
        evalId: evalId,
        title: def.title,
        score: total,
        maxPts: def.maxPts,
        mcqPts: mcqPts,
        codePts: codePts,
        date: nowStr,
        mcq: mcqFeedback,
        code: codeFeedback
      };
      const shFb = getOrCreateTab(ss, "Sommatifs_Feedback", ["Cle", "CodeSecret", "EvalId", "FeedbackJSON", "Date"]);
      upsertByKey_(shFb, 1, noteKey, [noteKey, student.code, evalId, JSON.stringify(fbObj), nowStr]);

      return jsonOut_({ status: "ok", score: total, maxPts: def.maxPts, mcqPts: mcqPts, codePts: codePts, horsTemps: horsTemps, feedbackVisible: cfg.feedbackVisible });
    }

    if (data.action === "get_sommatif_feedback") {
      const evalId = String(data.evalId || "").trim();
      const cfg = isSommatifOpen_(ss, evalId, student.cls);
      if (!cfg.feedbackVisible) {
        return jsonOut_({ status: "locked", message: "La correction détaillée n'est pas encore ouverte par le professeur (elle apparaîtra ici quand tout le monde aura fini)." });
      }
      const noteKey = student.code + "|" + evalId;
      const shFb = ss.getSheetByName("Sommatifs_Feedback");
      if (!shFb || shFb.getLastRow() < 2) {
        return jsonOut_({ status: "error", message: "Aucun feedback enregistré pour ce sommatif." });
      }
      const rows = shFb.getRange(2, 1, shFb.getLastRow() - 1, 5).getValues();
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][0]).trim() === noteKey) {
          return jsonOut_({ status: "ok", feedback: JSON.parse(String(rows[i][3] || "{}")) });
        }
      }
      return jsonOut_({ status: "error", message: "Copie introuvable pour ce sommatif." });
    }

    return jsonOut_({ status: "error", message: "Action inconnue" });
  } catch (err) {
    return jsonOut_({ status: "error", message: String(err) });
  }
}


function normalizeCodeForPlagiarism_(code) {
  return String(code || "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "")
    .replace(/\s+/g, "")
    .toLowerCase();
}

function diceSimilarity_(a, b) {
  if (a === b) return 1.0;
  if (a.length < 3 || b.length < 3) return 0.0;
  const mapA = {};
  let totalA = 0;
  for (let i = 0; i <= a.length - 3; i++) {
    const g = a.slice(i, i + 3);
    mapA[g] = (mapA[g] || 0) + 1;
    totalA++;
  }
  let matches = 0, totalB = 0;
  for (let i = 0; i <= b.length - 3; i++) {
    const g = b.slice(i, i + 3);
    totalB++;
    if (mapA[g] > 0) { matches++; mapA[g]--; }
  }
  return (2 * matches) / (totalA + totalB);
}

function detectPlagiarism() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName("Copies_Sommatifs");
  if (!sh || sh.getLastRow() < 3) {
    SpreadsheetApp.getUi().alert("Pas assez de copies dans 'Copies_Sommatifs' pour lancer une comparaison.");
    return;
  }
  const nRows = sh.getLastRow() - 1;
  const rows = sh.getRange(2, 1, nRows, 10).getValues();
  // Réinitialise les couleurs
  sh.getRange(2, 1, nRows, 10).setBackground(null).setFontColor(null);

  const groups = {};
  for (let i = 0; i < rows.length; i++) {
    const gKey = String(rows[i][5]) + "|" + String(rows[i][6]); // EvalId|QuestionId
    const norm = normalizeCodeForPlagiarism_(rows[i][8]);
    if (norm.length < 40) continue;
    if (!groups[gKey]) groups[gKey] = [];
    groups[gKey].push({ rowIdx: i + 2, code: String(rows[i][1]), name: rows[i][4] + " " + rows[i][3] + " (" + rows[i][2] + ")", norm: norm });
  }

  const flaggedRows = new Set();
  const alerts = [];
  Object.keys(groups).forEach(gKey => {
    const list = groups[gKey];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        if (list[i].code === list[j].code) continue;
        const sim = diceSimilarity_(list[i].norm, list[j].norm);
        if (sim >= 0.90) {
          flaggedRows.add(list[i].rowIdx);
          flaggedRows.add(list[j].rowIdx);
          alerts.push(gKey + " : " + list[i].name + " <-> " + list[j].name + " (" + Math.round(sim * 100) + "%)");
        }
      }
    }
  });

  flaggedRows.forEach(r => {
    sh.getRange(r, 1, 1, 10).setBackground("#fecaca").setFontColor("#991b1b");
  });

  if (alerts.length === 0) {
    SpreadsheetApp.getUi().alert("Aucune similitude >= 90% détectée dans Copies_Sommatifs.");
  } else {
    ss.setActiveSheet(sh);
    SpreadsheetApp.getUi().alert(
      alerts.length + " paire(s) suspecte(s) (>= 90%) surlignée(s) en rouge :\n\n" + alerts.slice(0, 15).join("\n")
    );
  }
}


// ============================================================================
// OUTILS DE RESET PROFESSEUR (PAR ÉLÈVE OU PAR CLASSE)
// ============================================================================
function getSubmittedSommatifs_(ss, studentCode) {
  const sh = ss.getSheetByName("Sommatifs_Notes");
  if (!sh || sh.getLastRow() < 2) return [];
  const codeNorm = String(studentCode || "").trim().toUpperCase();
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues();
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][1] || "").trim().toUpperCase() === codeNorm) {
      const eid = String(rows[i][5] || "").trim();
      if (eid && out.indexOf(eid) === -1) out.push(eid);
    }
  }
  return out;
}

function getCodesForClass_(ss, className) {
  const sh = ss.getSheetByName("Eleves");
  if (!sh || sh.getLastRow() < 2) return [];
  const target = String(className || "").trim().toUpperCase();
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  const codes = [];
  for (let i = 0; i < rows.length; i++) {
    const code = String(rows[i][0] || "").trim().toUpperCase();
    const cls = String(rows[i][3] || "").trim().toUpperCase();
    if (code && cls === target) codes.push(code);
  }
  return codes;
}

function deleteRowsMatching_(ss, sheetName, predicate) {
  const sh = ss.getSheetByName(sheetName);
  if (!sh || sh.getLastRow() < 2) return 0;
  const lastRow = sh.getLastRow();
  const lastCol = sh.getLastColumn();
  const rows = sh.getRange(2, 1, lastRow - 1, lastCol).getValues();
  let deleted = 0;
  for (let i = rows.length - 1; i >= 0; i--) {
    if (predicate(rows[i])) {
      sh.deleteRow(i + 2);
      deleted++;
    }
  }
  return deleted;
}

function stripSommatifFromSavedState_(ss, codeSet, evalIdNorm) {
  const sh = ss.getSheetByName("Sauvegardes");
  if (!sh || sh.getLastRow() < 2) return;
  const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
  const nowIso = new Date().toISOString();
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
  for (let i = 0; i < rows.length; i++) {
    const c = String(rows[i][0] || "").trim().toUpperCase();
    if (!codeSet.has(c)) continue;
    try {
      const st = JSON.parse(String(rows[i][2] || ""));
      if (!st || st.__resetAt || !st.camp) continue;
      let changed = false;
      ["imp", "poo"].forEach(camp => {
        if (st.camp[camp] && st.camp[camp].evals) {
          Object.keys(st.camp[camp].evals).forEach(k => {
            const isTarget = evalIdNorm === "TOUS"
              ? (k.indexOf("_s") !== -1)
              : (k.toLowerCase() === evalIdNorm.toLowerCase());
            if (isTarget) {
              delete st.camp[camp].evals[k];
              changed = true;
            }
          });
        }
      });
      if (changed) {
        st.updatedAt = nowIso;
        sh.getRange(i + 2, 2, 1, 2).setValues([[nowStr, JSON.stringify(st)]]);
      }
    } catch (e) {}
  }
}

function executeSommatifReset_(ss, codes, evalIdInput) {
  const codeSet = new Set(codes.map(c => String(c || "").trim().toUpperCase()).filter(Boolean));
  const evalNorm = String(evalIdInput || "").trim().toUpperCase();
  const isAll = (evalNorm === "TOUS" || evalNorm === "ALL" || evalNorm === "*");
  const matchEval = (val) => isAll || String(val || "").trim().toUpperCase() === evalNorm;

  const dNotes = deleteRowsMatching_(ss, "Sommatifs_Notes", r => codeSet.has(String(r[1] || "").trim().toUpperCase()) && matchEval(r[5]));
  const dSess  = deleteRowsMatching_(ss, "Sommatifs_Sessions", r => codeSet.has(String(r[1] || "").trim().toUpperCase()) && matchEval(r[2]));
  const dCop   = deleteRowsMatching_(ss, "Copies_Sommatifs", r => codeSet.has(String(r[1] || "").trim().toUpperCase()) && matchEval(r[5]));
  const dFb    = deleteRowsMatching_(ss, "Sommatifs_Feedback", r => codeSet.has(String(r[1] || "").trim().toUpperCase()) && matchEval(r[2]));

  stripSommatifFromSavedState_(ss, codeSet, isAll ? "TOUS" : evalNorm);
  return { dNotes, dSess, dCop, dFb };
}

function executeFullReset_(ss, codes) {
  const codeSet = new Set(codes.map(c => String(c || "").trim().toUpperCase()).filter(Boolean));
  const dProg  = deleteRowsMatching_(ss, "Progression", r => codeSet.has(String(r[1] || "").trim().toUpperCase()));
  const dNotes = deleteRowsMatching_(ss, "Sommatifs_Notes", r => codeSet.has(String(r[1] || "").trim().toUpperCase()));
  const dSess  = deleteRowsMatching_(ss, "Sommatifs_Sessions", r => codeSet.has(String(r[1] || "").trim().toUpperCase()));
  const dCop   = deleteRowsMatching_(ss, "Copies_Sommatifs", r => codeSet.has(String(r[1] || "").trim().toUpperCase()));
  const dFb    = deleteRowsMatching_(ss, "Sommatifs_Feedback", r => codeSet.has(String(r[1] || "").trim().toUpperCase()));

  const shSave = getOrCreateTab(ss, "Sauvegardes", ["CodeSecret", "UpdatedAt", "StateJSON"]);
  const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
  const marker = JSON.stringify({ __resetAt: new Date().toISOString() });
  codeSet.forEach(c => upsertByKey_(shSave, 1, c, [c, nowStr, marker]));

  return { dProg, dNotes, dSess, dCop, dFb };
}

function resetSommatifStudent() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pCode = ui.prompt("Reset Sommatif (1 élève)", "Entre le CodeSecret de l'élève (ex: PROF LJ ou 7K9P-2M) :", ui.ButtonSet.OK_CANCEL);
  if (pCode.getSelectedButton() !== ui.Button.OK) return;
  const code = pCode.getResponseText().trim().toUpperCase();
  if (!code) return;

  const pEval = ui.prompt("Reset Sommatif — " + code, "Entre l'EvalId à réinitialiser (ex: imp_s1, poo_s2) ou TOUS pour tous ses sommatifs :", ui.ButtonSet.OK_CANCEL);
  if (pEval.getSelectedButton() !== ui.Button.OK) return;
  const evalId = pEval.getResponseText().trim();
  if (!evalId) return;

  const r = executeSommatifReset_(ss, [code], evalId);
  ui.alert(
    "Reset Sommatif terminé pour " + code + " (" + evalId + ") !\n\n" +
    "• Notes supprimées : " + r.dNotes + "\n" +
    "• Sessions chrono supprimées : " + r.dSess + "\n" +
    "• Copies supprimées : " + r.dCop + "\n" +
    "• Feedbacks supprimés : " + r.dFb + "\n\n" +
    "L'élève n'a qu'à se reconnecter sur le site (aucun vidage de cache requis)."
  );
}

function resetSommatifClass() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pCls = ui.prompt("Reset Sommatif (toute une classe)", "Entre le nom exact de la classe (ex: 5TID) :", ui.ButtonSet.OK_CANCEL);
  if (pCls.getSelectedButton() !== ui.Button.OK) return;
  const cls = pCls.getResponseText().trim();
  if (!cls) return;

  const codes = getCodesForClass_(ss, cls);
  if (codes.length === 0) {
    ui.alert("Aucun élève trouvé pour la classe '" + cls + "' dans l'onglet Eleves.");
    return;
  }

  const pEval = ui.prompt("Reset Sommatif — Classe " + cls + " (" + codes.length + " élèves)", "Entre l'EvalId à réinitialiser (ex: imp_s1) ou TOUS :", ui.ButtonSet.OK_CANCEL);
  if (pEval.getSelectedButton() !== ui.Button.OK) return;
  const evalId = pEval.getResponseText().trim();
  if (!evalId) return;

  const conf = ui.alert(
    "Confirmation",
    "Réinitialiser le sommatif '" + evalId + "' pour les " + codes.length + " élèves de " + cls + " ?",
    ui.ButtonSet.YES_NO
  );
  if (conf !== ui.Button.YES) return;

  const r = executeSommatifReset_(ss, codes, evalId);
  ui.alert(
    "Reset Sommatif terminé pour la classe " + cls + " (" + evalId + ") !\n\n" +
    "• Notes supprimées : " + r.dNotes + "\n" +
    "• Sessions chrono supprimées : " + r.dSess + "\n" +
    "• Copies supprimées : " + r.dCop + "\n" +
    "• Feedbacks supprimés : " + r.dFb
  );
}

function resetFullStudent() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pCode = ui.prompt("Reset COMPLET (1 élève)", "Entre le CodeSecret de l'élève à remettre à zéro (exercices + formatifs + sommatifs) :", ui.ButtonSet.OK_CANCEL);
  if (pCode.getSelectedButton() !== ui.Button.OK) return;
  const code = pCode.getResponseText().trim().toUpperCase();
  if (!code) return;

  const conf = ui.alert(
    "Confirmation — Reset COMPLET",
    "Effacer TOUTE la progression (missions, cartes, formatifs, sommatifs, copies) de l'élève " + code + " ?\n(Son compte dans l'onglet Eleves est conservé.)",
    ui.ButtonSet.YES_NO
  );
  if (conf !== ui.Button.YES) return;

  const r = executeFullReset_(ss, [code]);
  ui.alert(
    "Reset COMPLET effectué pour " + code + " !\n\n" +
    "• Progression : " + r.dProg + " ligne(s)\n" +
    "• Sommatifs : " + r.dNotes + " note(s), " + r.dCop + " copie(s)\n\n" +
    "Sa partie repartira de zéro automatiquement à sa prochaine connexion."
  );
}

function resetFullClass() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pCls = ui.prompt("Reset COMPLET (toute une classe)", "Entre le nom exact de la classe à remettre à zéro (ex: 5TID) :", ui.ButtonSet.OK_CANCEL);
  if (pCls.getSelectedButton() !== ui.Button.OK) return;
  const cls = pCls.getResponseText().trim();
  if (!cls) return;

  const codes = getCodesForClass_(ss, cls);
  if (codes.length === 0) {
    ui.alert("Aucun élève trouvé pour la classe '" + cls + "' dans l'onglet Eleves.");
    return;
  }

  const conf = ui.alert(
    "Confirmation — Reset COMPLET de la classe " + cls,
    "Effacer TOUTE la progression (missions, formatifs, sommatifs, copies) des " + codes.length + " élèves de " + cls + " ?\n(Leurs comptes dans l'onglet Eleves sont conservés.)",
    ui.ButtonSet.YES_NO
  );
  if (conf !== ui.Button.YES) return;

  const r = executeFullReset_(ss, codes);
  ui.alert(
    "Reset COMPLET effectué pour la classe " + cls + " (" + codes.length + " élèves) !\n\n" +
    "• Progression : " + r.dProg + " ligne(s)\n" +
    "• Sommatifs : " + r.dNotes + " note(s), " + r.dCop + " copie(s)\n\n" +
    "Toutes leurs parties repartiront de zéro automatiquement à leur prochaine connexion."
  );
}
