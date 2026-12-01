# Projet 1 — Recherche de chemin

**Nom :** Nuno Amaro — M53-2

## Description

Ce projet génère un terrain à l'aide d'un automate cellulaire, puis déplace un cercle vers une destination en évitant les murs. Un parcours en largeur (BFS) calcule le chemin à suivre.

## Installation et lancement

Depuis la racine du dépôt :

1. Installer les dépendances :

   ```bash
   npm install
   ```

2. Démarrer le serveur de développement :

   ```bash
   npm run dev
   ```

3. Ouvrir dans un navigateur l'adresse affichée par Vite.

Pour vérifier la compilation de production, lancer :

```bash
npm run build
```

## Utilisation

- Le cercle commence dans la cellule en haut à gauche;
- La destination initiale se trouve dans la cellule en bas à droite;
- Cliquer ou toucher une cellule libre pour choisir une destination;
- Crtl + clique gauche pour créer un mur (transforme cellule vivante en morte)
- Clique sur la touche R pour refresh un nouveau terrain;
- Les flèches représentent le flot et indiquent les directions du chemin calculé;
- Une destination accessible est bleue; une destination inaccessible est rouge.

<!-- ## Technologies principales

- JavaScript (modules ES)
- Canvas 2D
- Vite
- Automate cellulaire
- Parcours en largeur (BFS)
- Tweens et interpolation linéaire (`lerp`) -->
