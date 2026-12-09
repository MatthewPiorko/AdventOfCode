const _ = require('../../util/utils.js');

const OPERATORS = {
  AT: 0,
  RELATIVE: 1,
  BETWEEN: 2
};

function parseInput(input) {
  if (input.includes("from")) {
    let [_, loc, dx, dy, origin] = input.match(/(\w+) is (.\d+),(.\d+) from (\w+)/);
    return [OPERATORS.RELATIVE, loc, [Number(dx), Number(dy), origin]];
  } else if (input.includes("between")) {
    let [_, loc, start, end] = input.match(/(\w+) is between (\w+) and (\w+)/);
    return  [OPERATORS.BETWEEN, loc, [start, end]];
  } else {
    let [_, loc, x, y] = input.match(/(\w+) is at (.\d+),(.\d+)/);
    return [OPERATORS.AT, loc, [Number(x), Number(y)]];
  }
}

function findNode(graph, node) {
  let [operator, params] = graph[node];

  switch (operator) {
    case OPERATORS.AT:
      return params;
    case OPERATORS.RELATIVE:
      let [dx, dy, origin] = params;
      let [subx, suby] = findNode(graph, origin);
      return [subx + dx, suby + dy];
    case OPERATORS.BETWEEN:
      let [start, end] = params;
      let [x1, y1] = findNode(graph, start);
      let [x2, y2] = findNode(graph, end);
      return [(x1 + x2) / 2, (y1 + y2) / 2];
  }
}

function partOne(inputs, testMode) {
  let graph = {};

  for (let input of inputs) {
    let [operator, loc, params] = parseInput(input);
    graph[loc] = [operator, params];
  }

  return findNode(graph, "SHOVEL");
}

function partTwo(inputs, testMode) {
  let variables = new Set();

  for (let input of inputs) {
    if (input.includes("from")) {
      let [_, loc, dx, dy, origin] = input.match(/(\w+) is (.\d+),(.\d+) from (\w+)/);
      variables.add(loc);
      variables.add(origin);
    } else if (input.includes("between")) {
      let [_, loc, start, end] = input.match(/(\w+) is between (\w+) and (\w+)/);
      variables.add(loc);
      variables.add(start);
      variables.add(end);
    } else {
      let [_, loc, x, y] = input.match(/(\w+) is at (.\d+),(.\d+)/);
      variables.add(loc);
    }
  }

  let indices = Array.from(variables).map((n, index) => [n, index]).reduce((acc, [n, index]) => { acc[n] = index; return acc }, {});

  // generate a system of equations, where A + B + C + ... + X + ... = n
  let matrixX = [], matrixY = [];
  for (let input of inputs) {
    let rowX = new Array(variables.size + 1).fill(new _.Decimal(0)), rowY = new Array(variables.size + 1).fill(new _.Decimal(0));

    // loc = origin + dx, i.e. loc - origin = dx
    if (input.includes("from")) {
      let [whole, loc, dx, dy, origin] = input.match(/(\w+) is (-?\+?\d+),(-?\+?\d+) from (\w+)/);
      rowX[indices[loc]] = new _.Decimal(1);
      rowX[indices[origin]] = new _.Decimal(-1);
      rowX[rowX.length - 1] = new _.Decimal(Number(dx));

      rowY[indices[loc]] = new _.Decimal(1);
      rowY[indices[origin]] = new _.Decimal(-1);
      rowY[rowY.length - 1] = new _.Decimal(Number(dy));
    // loc = (start + end) / 2, i.e. loc - 0.5start - 0.5end = 0
    } else if (input.includes("between")) {
      let [whole, loc, start, end] = input.match(/(\w+) is between (\w+) and (\w+)/);
      rowX[indices[loc]] = new _.Decimal(1);
      rowX[indices[start]] = new _.Decimal(-0.5);
      rowX[indices[end]] = new _.Decimal(-0.5);

      rowY[indices[loc]] = new _.Decimal(1);
      rowY[indices[start]] = new _.Decimal(-0.5);
      rowY[indices[end]] = new _.Decimal(-0.5);
    // loc = n
    } else {
      let [whole, loc, x, y] = input.match(/(\w+) is at (-?\+?\d+),(-?\+?\d+)/);
      rowX[indices[loc]] = new _.Decimal(1);
      rowX[rowX.length - 1] = new _.Decimal(Number(x));

      rowY[indices[loc]] = new _.Decimal(1);
      rowY[rowY.length - 1] = new _.Decimal(Number(y));
    }
    matrixX.push(rowX);
    matrixY.push(rowY);
  }

  let reducedX = _.gaussJordanElimination(matrixX), reducedY = _.gaussJordanElimination(matrixY);
  let x = findX(reducedX, indices["X"]), y = findX(reducedY, indices["X"]);
  return `${x},${y}`;
}

function findX(matrix, index) {
  for (let y = 0; y < matrix.length; y++) {
    if (matrix[y][index].toNumber() === 1) return matrix[y][matrix[y].length - 1].toNumber();
  }
}

module.exports = { partOne, partTwo };