const _ = require('../../util/utils.js');

const OBJECTS = {
  WALL: '#',
  EMPTY: '.'
};
const SIDES = {
  TOP: 0,
  RIGHT: 1,
  BOTTOM: 2,
  LEFT: 3
};
const DIRS = {
  TOP: [0, -1],
  RIGHT: [1, 0],
  BOTTOM: [0, 1],
  LEFT: [-1, 0]
};
const OPPOSITE = {
  TOP: 'BOTTOM',
  RIGHT: 'LEFT',
  BOTTOM: 'TOP',
  LEFT: 'RIGHT'
};

function bfs(grid, [startX, startY], [goalX, goalY], edgeCost, startSide, goalSide) {
  let frontier = [[startX, startY, startSide, 0]];
  let visited = {};
  let best = +Infinity;

  while (frontier.length > 0) {
    let [x, y, sideA, dist] = frontier.shift();

    if (x === goalX && y === goalY) {
      // include the final move inside of the goal to the end
      dist += edgeCost(x, y, sideA, goalSide);

      best = Math.min(best, dist);
      continue;
    }

    let key = `${x},${y},${sideA}`;
    if (visited[key] < dist) continue;
    visited[key] = dist;

    for (let sideB of Object.keys(SIDES)) {
      if (sideA === sideB) continue;

      let [dx, dy] = DIRS[sideB];
      if (_.safeGet2D(grid, x + dx, y + dy, OBJECTS.WALL) !== OBJECTS.WALL) {
        let inc = edgeCost(x, y, sideA, sideB);
        if (inc === +Infinity) continue;

        frontier.push([x + dx, y + dy, OPPOSITE[sideB], dist + inc]);
      }
    }
  }

  return best;
}

function partOne(inputs, testMode) {
  let recursiveRooms = {}, mundaneRooms = {};
  inputs = inputs.join('\n').split('\n\n\n');
  for (let input of inputs) {
    let [roomString, recursive, mundane] = input.split('\n\n');
    let [, room] = roomString.match(/Room "(.*)"/);

    recursiveRooms[room] = recursive.split('\n').map(row => row.split(''));
    mundaneRooms[room] = mundane.split('\n').map(row => row.split(''));
  }

  let size = recursiveRooms["T"].length - 1;
  let middle = Math.floor(size / 2);
  let CENTERS = [ [middle, 0], [size, middle], [middle, size], [0, middle]];

  let cache = {};
  let cachedSearchRecursively = (...params) => _.cachedFunction(searchRecursively, (...params) => params.join(','), cache, ...params);

  // do a min-cost search on the top-most layer,
  // where the edge cost is recursively defined by the layer below
  let searchRecursively = (room, layer, sideA, sideB) => {
    if (layer === 0) {
      let mundaneMoveCost = (x, y, sideA, sideB) => 1;
      return bfs(mundaneRooms[room], CENTERS[SIDES[sideA]], CENTERS[SIDES[sideB]], mundaneMoveCost, sideA, sideB);
    }

    let lowerLayerCost = (x, y, sideA, sideB) => {
      return cachedSearchRecursively(recursiveRooms[room][y][x], layer - 1, sideA, sideB);
    }

    return bfs(recursiveRooms[room], CENTERS[SIDES[sideA]], CENTERS[SIDES[sideB]], lowerLayerCost, sideA, sideB);
  }

  // remove the last move that would off into a non-existing next region
  return searchRecursively("T", 9, "LEFT", "RIGHT") - 1;
}

function partTwo(inputs, testMode) {
  return undefined;
}

module.exports = { partOne, partTwo };