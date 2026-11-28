import './style.css';
import AutomatonWithPathfinding from './class/AutomatonWithPathfinding.js';
import AutomatonRenderer2D from './class/AutomatonRenderer2D.js';

const canvas = document.querySelector('#canvas');
const ctx = canvas.getContext('2d');

const cellSize = 10;
const rows = Math.floor(canvas.clientHeight / cellSize);
const cols = Math.floor(canvas.clientWidth / cellSize);

//les cellules qui sont vivantes du coup sont libres on pourra passer dessus
//et cellules mortes font etre comme des murs et on pourra pas passer dessus
const automaton = new AutomatonWithPathfinding({
  rows,
  cols,
  birth: [6, 7, 8],
  survival: [3, 4, 5, 6, 7, 8],
});

automaton.randomize(0.55);

//construit les formes du terrain avec 8 generations
for (let generation = 0; generation < 8; generation++) {
  automaton.applyRule();
}

const renderer = new AutomatonRenderer2D({
  automaton,
  ctx,
  cellSize,
  colorAlive: '#e6e6e6',
  colorDead: '#20242b',
});

renderer.redraw();