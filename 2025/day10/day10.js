const _ = require('../../util/utils.js');

function partOne(inputs, testMode) {
  let problems = inputs.map(parseInput);
  return _.sum(problems.map(solveBFS));
}

function parseInput(input) {
  let [match, desiredToggles, buttons, desiredJoltage] = input.match(/\[(.*)\] (.*) \{(.*)\}/);
  desiredToggles = desiredToggles.split('').map(str => str === '#');
  buttons = buttons.split(' ').map(str => {
      // filter out parenthesis of (1,3)
      str = str.slice(1, str.length - 1);
      return str.split(',').map(Number);
    });
  desiredJoltage = desiredJoltage.split(',').map(Number);

  return [desiredToggles, buttons, desiredJoltage];
}

function solveBFS([desiredToggles, buttons, joltage]) {
  let solvedState = desiredToggles.join('');
  let frontier = [[desiredToggles.map(i => false), 0]];
  let best = +Infinity;
  let visited = new Set();

  while (frontier.length > 0) {
    let [state, cost] = frontier.shift();

    if (cost > best) continue;

    let key = `${state.join('')},${cost}`;
    if (visited.has(key)) continue;
    visited.add(key);

    if (state.join('') === solvedState) {
      best = cost;
      continue;
    }

    for (let button of buttons) {
      let proposedState = state.map(i => i);
      for (let index of button) proposedState[index] = !proposedState[index];

      frontier.push([proposedState, cost + 1]);
    }
  }

  return best;
}

function partTwo(inputs, testMode) {
  let problems = inputs.map(parseInput);
  return _.sum(problems.map(solveLinearAlgebra));
}

function solveLinearAlgebra([desiredToggles, buttons, desiredJoltage]) {
  // set up system of equations
  let matrix = _.arr2D(buttons.length, desiredJoltage.length, 0);
  for (let y = 0; y < matrix.length; y++) {
    for (let x = 0; x < matrix[y].length; x++) {
      matrix[y][x] = buttons[x].indexOf(y) >= 0 ? new _.Decimal(1) : new _.Decimal(0);
    }
    matrix[y].push(new _.Decimal(desiredJoltage[y]));
  }

  let reduced = _.gaussJordanElimination(matrix);

  if (isInReducedRowEchelonForm(reduced)) {
    let lastColumn = reduced.map(row => row.at(-1).toNumber());

    // if some button needs to be pressed a negative number of times, or partial number of times, ignore it
    // this only happens when exploring free variables
    if (lastColumn.some(x => x < 0)) return +Infinity;
    if (lastColumn.some(x => Math.ceil(x) !== Math.floor(x))) return +Infinity;

    return _.sum(lastColumn);
  }

  // if it's not fully reduced, need to find the right values for the free variables
  // brute force all possible values
  let freeVariable = firstFreeVariable(reduced);
  let lastColumn = matrix.filter(row => row[freeVariable].toNumber() !== 0).map(row => row.at(-1));
  let max = _.max(lastColumn.map(x => x.toNumber()));

  let bestSolution = +Infinity;
  for (let value = 0; value <= max; value++) {
    let newButtons = [...buttons.slice(0, freeVariable), ...buttons.slice(freeVariable + 1)];
    let newDesiredJoltage = desiredJoltage.map(i => i);

    for (let index of buttons[freeVariable]) newDesiredJoltage[index] -= value;

    if (newDesiredJoltage.some(i => i < 0 || Math.floor(i) !== Math.ceil(i))) continue;

    bestSolution = Math.min(bestSolution, value + solveLinearAlgebra([desiredToggles, newButtons, newDesiredJoltage]));
  }

  return bestSolution;
}

function firstFreeVariable(matrix) {
  for (let x = 0; x < matrix[0].length - 1; x++) {
    let seenNonZero = false;
    for (let y = 0; y < matrix.length; y++) {
      if (matrix[y][x].toNumber() !== 0 && seenNonZero) return x;
      if (matrix[y][x].toNumber() !== 0 && !seenNonZero) seenNonZero = true;
    }
  }
}

function isInReducedRowEchelonForm(matrix) {
  let numVariables = matrix[0].length - 1;
  if (numVariables > matrix.length) return false;

  for (let y = 0; y < numVariables; y++) {
    for (let x = 0; x < matrix[0].length - 1; x++) {
      if (x === y && matrix[y][x].toNumber() !== 1) return false;
      if (x !== y && matrix[y][x].toNumber() !== 0) return false;
    }
  }

  return true;
}

module.exports = { partOne, partTwo };