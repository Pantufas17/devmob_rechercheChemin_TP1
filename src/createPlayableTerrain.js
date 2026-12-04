import AutomatonWithPathfinding from "./class/AutomatonWithPathfinding.js";

export default function createPlayableTerrain({
  rows,
  cols,
  startCell,
  destinationCell,
}) {
  const automaton = new AutomatonWithPathfinding({
    rows,
    cols,
    birth: [6, 7, 8],
    survival: [3, 4, 5, 6, 7, 8],
  });

  function generateTerrain() {
    automaton.randomize(0.55);

    for (let generation = 0; generation < 8; generation++) {
      automaton.applyRule();
    }
  }

  const maxAttempts = 100;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    generateTerrain();

    const startIsFree = automaton.isAlive(startCell.row, startCell.col);
    const destinationIsFree = automaton.isAlive(
      destinationCell.row,
      destinationCell.col,
    );

    if (!startIsFree || !destinationIsFree) continue;

    automaton.flowFieldTo(destinationCell.row, destinationCell.col);

    const sameCell =
      startCell.row === destinationCell.row &&
      startCell.col === destinationCell.col;

    const pathExists =
      sameCell || automaton.flowMap[startCell.row][startCell.col] !== false;

    if (pathExists) return automaton;
  }

  throw new Error(
    `Unable to generate a playable terrain after ${maxAttempts} attempts.`,
  );

  
}
