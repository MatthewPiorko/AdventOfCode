const _ = require('../../util/utils.js');

const OBJECTS = {
  EMPTY: '.',
  TREE: '#'
};

function countSquares(inputs, allowRotation) {
  let map = [];
  for (let input of inputs) {
    map.push(input.split(''));
  }

  // search for top-left vertices
  let numTrees = 0;
  for (let y = 0; y < map.length - 1; y++) {
    for (let x = 0; x < map[y].length - 1; x++) {
      if (map[y][x] === OBJECTS.TREE) {
        numTrees += searchForTopRightVertices(map, x, y, allowRotation);
      }
    }
  }

  return numTrees;
}

// given a top-left vertex, search for top right vertices
function searchForTopRightVertices(map, startX, startY, allowRotation) {
  let numTrees = 0;
  // if you can't rotate, then only search for squares where the top-left and top-right share a row
  for (let y = startY; y < (allowRotation ? map.length: startY + 1); y++) {
    for (let x = startX + 1; x < map[startY].length; x++) {
      if (map[y][x] != OBJECTS.TREE) continue;

      if (isSquare(map, startX, startY, x - startX, y - startY)) {
        numTrees++;
      }
    }
  }

  return numTrees;
}

// given a top-left vertex, top-right vertex, and the line (dx, dy) between:
//   * the bottom-left vertex is perpendicular to the top-left vertex
//   * the bottom-right vertex is perpendicular to the top-right vertex
// the downwards-facing perpendicular line to (dx, dy) is (-dy, dx)
function isSquare(map, x, y, dx, dy) {
  return _.safeGet2D(map, x - dy, y + dx, OBJECTS.EMPTY) === OBJECTS.TREE &&
         _.safeGet2D(map, x + dx - dy, y + dy + dx, OBJECTS.EMPTY) === OBJECTS.TREE;
}

let partOne = (inputs, testMode) => countSquares(inputs, false);
let partTwo = (inputs, testMode) => countSquares(inputs, true);

module.exports = { partOne, partTwo };