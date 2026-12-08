Quiz STI






Quiz pour la matière STI (Systèmes et technologies de l’informatique), destiné aux élèves de 4ᵉ année Sciences de l’informatique (SI) en Tunisie. Ce travail fait partie du projet [Cours STI](https://fodel.github.io/cours-sti/).

Licence : GPL-3.0.
GitHub

✨ Fonctionnalités

Quiz côté client (aucun backend requis).

Banque de questions JSON chargée depuis le dossier data/ via un serveur local ou GitHub Pages.

Interface simple, responsive et accessible. Coloration du code avec Prism intégré localement.

Calcul de score et récapitulatif de fin.

Images/brand : logo.png (optionnel pour l’en-tête).

📦 Structure du projet
quiz-sti/
├─ index.html       # Page principale (ouvre le quiz)
├─ style.css        # Interface responsive et accessible
├─ app.js           # Logique du quiz (chargement questions, navigation, score)
├─ robots.txt       # Référencement
├─ sitemap.xml      # Plan du site
├─ data/            # Banques de questions JSON
├─ vendor/prism/    # Coloration syntaxique Prism
├─ logo.png         # Logo du projet (facultatif)
└─ LICENSE          # GPL-3.0


Les fichiers visibles dans le dépôt incluent index.html, app.js, data/, logo.png et LICENSE.
GitHub

🚀 Démarrage rapide

Cloner le dépôt :

git clone https://github.com/fodel/quiz-sti.git
cd quiz-sti


Lancer localement :

Servir le projet en local :

# Python 3
python -m http.server 8000
# puis ouvre http://localhost:8000 dans ton navigateur

🧩 Données des questions

Place tes fichiers de questions dans data/.

Tu peux organiser par thème, niveau ou chapitre (ex. sti-reseaux.json, algorithmes-4SI.json, etc.).

Les fichiers JSON sont chargés par app.js ; la page doit donc être ouverte depuis un serveur local ou GitHub Pages.

Consulte les exemples présents dans data/ et adapte le format de manière cohérente.
GitHub

🖥️ Personnalisation

Logo/Titre : remplace logo.png et mets à jour le titre dans index.html.

Styles : modifie le fichier `style.css`.

Feedback : dans app.js, tu peux activer/désactiver l’affichage des réponses correctes à la fin du quiz.

✅ Bonnes pratiques pédagogiques

Mélange QCM, vrai/faux, complétion de code (pour STI/4SI).

Varie le niveau de difficulté (débutant → avancé).

Ajoute des explications après chaque réponse pour renforcer l’apprentissage.

🧪 Tests & Qualité

Ouvre le quiz et parcours un jeu de questions complet.

Vérifie :

le chargement des données,

le calcul du score,

le comportement sur mobile,

les cas limites (aucune question, formats inattendus).

🤝 Contribuer

Les contributions sont les bienvenues !

Fork le repo

Crée une branche : git checkout -b feat/nouvelle-fonction

Commit : git commit -m "Ajoute: …"

Push : git push origin feat/nouvelle-fonction

Ouvre une Pull Request

N’oublie pas :

d’ajouter/adapter les fichiers dans data/,

d’inclure des exemples de questions et un court README de données si tu ajoutes un nouveau format.

🗺️ Roadmap (suggestions)

 Chronomètre par question/série.

 Mode examen (désactive indication immédiate).

 Filtrage par niveau / chapitre.

 Export des résultats (CSV/JSON).

 Localisation (français → arabe/anglais).

 Hébergement via GitHub Pages (Settings → Pages).

📄 Licence

Ce projet est sous licence GPL-3.0 – voir le fichier LICENSE
.
GitHub

👤 Auteur

ABIDI Mohamed Fadhel — auteur et mainteneur du projet.
L’objectif est d’offrir un outil simple et libre pour réviser la matière STI en 4ᵉ année Sciences de l’informatique (SI) en Tunisie.
GitHub
