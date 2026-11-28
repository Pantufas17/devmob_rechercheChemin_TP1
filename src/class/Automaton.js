//ca va etre pour appliquer les differentes regles

import Matrix2D from "./Matrix2D.js";

export default class Automaton {
  constructor({ rows, cols, birth = [3], survival = [2, 3] }) {
    this.rows = rows;
    this.cols = cols;

    //les Set pour permettre de test si une regle contient un nombre de voisins vivants
    this.birth = new Set(birth);
    this.survival = new Set(survival);

    //du coup la grille commence avec une matrice de cellules mortes
    //et ca va etre apres avec le randomize quon va mettre des cellules vivantes
    this.matrix = new Matrix2D(rows, cols);
  }

  //ca va du coup attribuer l etat "vivant" ou "mort" a chaque cellule de la grille
  //etant vivant = 1 et mort = 0
  randomize(prob) {
    this.matrix.forEach((row, col) => {
      const isAlive = Math.random() < prob;
      this.matrix.set(row, col, isAlive ? 1 : 0);
    });
  }

  //fonction pour savoir si une cellule est vivante ou morte
  //et return true si vivante (donc 1) et false si morte (donc 0)
  isAlive(row, col) {
    return this.matrix.get(row, col) === 1;
  }

  //pour faire le switch detat dune cellule
  //une vivante passe a morte et une morte a vivante
  switchState(row, col) {
    this.matrix.set(row, col, this.isAlive(row, col) ? 0 : 1);
  }

  //calcule une generation complete de l autonmate
  //
  applyRule() {
    const cellsToSwitch = [];

    this.matrix.forEach((row, col) => {
      const neighbors = this.matrix.getNeighborhoodFlatTorusIndexes(row, col);
      let aliveNeighbors = 0;

      for (const [neighborRow, neighborCol] of neighbors) {
        if (this.isAlive(neighborRow, neighborCol)) {
          aliveNeighbors++;
        }
      }

      const cellIsAlive = this.isAlive(row, col);
      const shouldDie = cellIsAlive && !this.survival.has(aliveNeighbors);
      const shouldBeBorn = !cellIsAlive && this.birth.has(aliveNeighbors);

      if (shouldDie || shouldBeBorn) {
        cellsToSwitch.push([row, col]);
      }
    });

    //prend chaque paire de coordonnées à tour de rôle. [row, col]
    //recupere les deux valeurs de la paire
    //et applique le switchState pour changer l'état de la cellule
    for (const [row, col] of cellsToSwitch) {
      //et du coup ca inverse alors letat de la cellule
      this.switchState(row, col);
    }
  }

  //donnes acces a la matrice au renderer pour quil puisse dessiner la grille avec les cellules
  //sans donner les regles de l automate, juste la matrice avec les cellules vivantes et mortes
  getMatrix2D() {
    return this.matrix;
  }
}
