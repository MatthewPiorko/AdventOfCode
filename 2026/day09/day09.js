const _ = require('../../util/utils.js');

const SHAPES = { WALL: '#', UNKNOWN: '.' };
const TRACES = [ '|', '-', 'F', '7', 'L', 'J' ];

const CONNECTS_FROM = {
  '#': new Set(),
  '.': new Set([`-1,0`, `1,0`, `0,-1`, `0,1`]),
  '|': new Set([`0,-1`, `0,1`]),
  '-': new Set([`-1,0`, `1,0`]),
  'F': new Set([`0,-1`, `-1,0`]),
  '7': new Set([`0,-1`, `1,0`]),
  'L': new Set([`0,1`, `-1,0`]),
  'J': new Set([`0,1`, `1,0`]),
};
const CONNECTS_TO = {
  '|': [[0, -1], [0, 1]],
  '-': [[-1, 0], [1, 0]],
  'F': [[0, 1], [1, 0]],
  '7': [[0, 1], [-1, 0]],
  'L': [[0, -1], [1, 0]],
  'J': [[0, -1], [-1, 0]],
};
const PRINT_TIMES = {
  '|': 2,
  '-': 3,
  'F': 5,
  '7': 7,
  'L': 11,
  'J': 13
};

// find cells in the grid which have 2 forced connections
function iterateGrid(grid) {
  let changed = false;
  let possibilityGrid = grid.map(row => row.map(x => new Set()));

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] !== SHAPES.UNKNOWN) continue;

      let possibleTraces = TRACES;
      
      for (let [dx, dy] of _.ORTHOGONAL_ADJ) {
        let adj = _.safeGet2D(grid, x + dx, y + dy, SHAPES.WALL);
        // if adjacent cannot touch, remove traces that touch
        if (!CONNECTS_FROM[adj].has(`${dx},${dy}`)) {
          possibleTraces = possibleTraces.filter(trace => !CONNECTS_FROM[trace].has(`${dx * -1},${dy * -1}`));
        }
        // if adjacent must touch, remove traces that don't touch
        if (TRACES.includes(adj) && CONNECTS_FROM[adj].has(`${dx},${dy}`)) {
          possibleTraces = possibleTraces.filter(trace => CONNECTS_FROM[trace].has(`${dx * -1},${dy * -1}`));
        }
      }

      possibilityGrid[y][x] = possibleTraces;
      if (possibleTraces.length === 1) {
        grid[y][x] = possibleTraces[0];
        changed = true;
      }
    }
  }

  return [changed, possibilityGrid];
}

function fillInGrid(grid) {
  while (true) {
    let [changed, possibilityGrid] = iterateGrid(grid);
    if (!changed) return [totalPrintTime(grid), possibilityGrid];
  }
}

function totalPrintTime(grid) {
  printTime = 0;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      let shape = grid[y][x];

      if (PRINT_TIMES[shape] === undefined) continue;
      printTime += PRINT_TIMES[shape] * (1 + y + (1000 * x));
    }
  }

  return printTime;
}

function partOne(inputs, testMode) {
  let grid = inputs.map(row => row.split(''));
  return fillInGrid(grid)[0];
}

// fill in this grid section with the same loop index for connected traces
function propogateLoop(grid, loopGrid, originX, originY, loopIndex) {
  let frontier = [[originX, originY]];
  let visited = new Set();

  while (frontier.length > 0) {
    let [x, y] = frontier.pop();

    if (visited.has(`${x},${y}`)) continue;
    visited.add(`${x},${y}`);

    let shape = _.safeGet2D(grid, x, y, SHAPES.WALL);
    if (shape === SHAPES.WALL || shape === SHAPES.UNKNOWN) continue;
    loopGrid[y][x] = loopIndex;

    for (let [dx, dy] of CONNECTS_TO[shape]) frontier.push([x + dx, y + dy]);
  }
}

// build a map so that each connected loop segment shares an index
// F..7
// L..J
// maps to
// 0..1
// 0..1
function assignLoops(grid) {
  let loopIndex = 0;
  let loopGrid = grid.map(row => row.map(x => undefined));
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (TRACES.includes(grid[y][x]) && loopGrid[y][x] === undefined) {
        propogateLoop(grid, loopGrid, x, y, loopIndex);
        loopIndex++;
      }
    }
  }

  return loopGrid;
}

// check if any adjacent cell would have the same index as this proposed index
function makesSameLoop(grid, x, y, loopIndex, loopGrid) {
  for (let [dx, dy] of _.ORTHOGONAL_ADJ) {
    let adj = _.safeGet2D(loopGrid, x + dx, y + dy, undefined);
    if (adj === loopIndex && CONNECTS_FROM[grid[y + dy][x + dx]].has(`${dx},${dy}`)) return true;
  }

  return false;
}

// try possible entries in each cell
// if some entry would cause a loop, discard it
function fillInWithoutLoops(grid, loopGrid, possibilityGrid) {
  let newGrid = grid.map(row => row.map(x => x));

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] !== SHAPES.UNKNOWN) continue;

      let validOptions = [];
      for (let shape of possibilityGrid[y][x]) {
        let loopIndex, otherX, otherY;
        // the previous known shape is the loop this proposal belongs to
        // the next unknown shape is the shape to check if this forces a loop
        for (let [dx, dy] of CONNECTS_TO[shape]) {
          if (_.safeGet2D(grid, x + dx, y + dy, SHAPES.WALL) !== SHAPES.UNKNOWN) {
            loopIndex = loopGrid[y + dy][x + dx];
          } else {
            otherX = x + dx, otherY = y + dy;
          }
        }
 
        if (!makesSameLoop(grid, otherX, otherY, loopIndex, loopGrid)) validOptions.push(shape);
      }

      if (validOptions.length === 1) {
        newGrid[y][x] = validOptions[0];
      }
    }
  }

  return newGrid;
}

function isSolved(grid) {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === SHAPES.UNKNOWN) return false;
    }
  }

  return true;
}

function partTwo(inputs, testMode) {
  let grid = inputs.map(row => row.split(''));

  while (true) {
    let [printTime, possibilityGrid] = fillInGrid(grid);
    if (isSolved(grid)) return printTime;

    let loopGrid = assignLoops(grid);
    grid = fillInWithoutLoops(grid, loopGrid, possibilityGrid);
  }
}

module.exports = { partOne, partTwo };