const _ = require('../../util/utils.js');

const OBJECTS = {
  CRYSTAL: '#',
  EMPTY: '.',
  ROBOT: '@',
  SHELTER: 'S'
}

function bfs(grid) {
  let [startX, startY] = _.find2D(grid, OBJECTS.ROBOT);
  let frontier = [[startX, startY, 0]];
  let visited = new Set();

  while (frontier.length > 0) {
    let [x, y, dist] = frontier.shift();
    visited.add(`${x},${y}`);

    if (grid[y][x] === OBJECTS.SHELTER) {
      return dist;
    }

    for (let [dx, dy] of _.ORTHOGONAL_ADJ) {
      if (_.safeGet2D(grid, x + dx, y + dy, OBJECTS.CRYSTAL) !== OBJECTS.CRYSTAL && !visited.has(`${x + dx},${y + dy}`)) {
        frontier.push([x + dx, y + dy, dist + 1]);
      }
    }
  }
}

function minDistance(region) {
  let verticalWalls = [];
  for (let x = 0; x < region[0].length; x++) {
    if (_.range(0, region.length - 1).every(y => region[y][x] === OBJECTS.CRYSTAL)) {
      verticalWalls.push(x);
    }
  }

  let grids = [];
  for (let i = 0; i < verticalWalls.length - 1; i++) {
    grids.push(region.map(row => row.slice(verticalWalls[i], verticalWalls[i + 1] + 1)));
  }

  return _.sum(grids.map(bfs));
}

function partOne(inputs, testMode) {
  let regions = inputs.join('\n').split('\n\n').map(region => region.split('\n').map(row => row.split('')));
  return _.product(regions.map(minDistance));
}

function heuristic(robots, distanceMaps) {
  return _.max(robots.map(([x,y], i) => distanceMaps[i][`${x},${y}`]));
}

function distanceMap(grid, offset) {
  let [startX, startY] = _.find2D(grid, OBJECTS.SHELTER);
  let distances = {};
  let frontier = [[startX, startY, 0]];

  while (frontier.length > 0) {
    let [x, y, dist] = frontier.shift();
    let key = `${x + offset},${y}`;

    if (distances[key] !== undefined) continue;
    distances[key] = dist;

    for (let [dx, dy] of _.ORTHOGONAL_ADJ) {
      if (_.safeGet2D(grid, x + dx, y + dy, OBJECTS.CRYSTAL) !== OBJECTS.CRYSTAL) {
        frontier.push([x + dx, y + dy, dist + 1]);
      }
    }
  }

  return distances;
}

function aStarSearch(grid) {
  let verticalWalls = [];
  for (let x = 0; x < grid[0].length; x++) {
    if (_.range(0, grid.length - 1).every(y => grid[y][x] === OBJECTS.CRYSTAL)) {
      verticalWalls.push(x);
    }
  }

  let distanceMaps = [];
  for (let i = 0; i < verticalWalls.length - 1; i++) {
    distanceMaps.push(distanceMap(grid.map(row => row.slice(verticalWalls[i], verticalWalls[i + 1] + 1)), verticalWalls[i]));
  }

  let startRobots = [];
  let shelters = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === OBJECTS.ROBOT) startRobots.push([x, y]);
      if (grid[y][x] === OBJECTS.SHELTER) shelters.push([x, y]);
    }
  }
  let startKey = startRobots.map(([x,y]) => `${x},${y}`).join(';');
  let goal = shelters.map(([x,y]) => `${x},${y}`).join(';');

  // based off of https://en.wikipedia.org/wiki/A*_search_algorithm
  let g_score = {};
  g_score[startKey] = 0;
  let f_score = {};
  f_score[startKey] = heuristic(startRobots, distanceMaps);

  let frontier = [startKey];

  while (true) {
    // poor man's priority queue; just search the list for the min
    let min = +Infinity, minIdx = undefined;
    for (let i = 0; i < frontier.length; i++) {
      if (f_score[frontier[i]] < min) {
        min = f_score[frontier[i]], minIdx = i;
      }
    }

    let [current] = frontier.splice(minIdx, 1);

    if (current === goal) return g_score[current];

    let robots = current.split(';').map(robot => robot.split(',').map(n => Number(n)));
    for (let [dx, dy] of _.ORTHOGONAL_ADJ) {
      let newRobots = robots.map(([x,y]) => 
        _.safeGet2D(grid, x + dx, y + dy, OBJECTS.CRYSTAL) === OBJECTS.CRYSTAL ?
        [x, y] :
        [x + dx, y + dy]
      );
      let neighbor = newRobots.map(([x,y]) => `${x},${y}`).join(';');

      tentative_g = g_score[current] + 1;
      if (tentative_g < (g_score[neighbor] ?? +Infinity)) {
        g_score[neighbor] = tentative_g;
        f_score[neighbor] = tentative_g + heuristic(newRobots, distanceMaps);

        frontier.push(neighbor);
      }
    }
  }

  return best;
}

function partTwo(inputs, testMode) {
  let regions = inputs.join('\n').split('\n\n').map(region => region.split('\n').map(row => row.split('')));
  return _.product(regions.map(aStarSearch));
}

module.exports = { partOne, partTwo };