const _ = require('../../util/utils.js');

const OPERATORS = {
  ADD: 0,
  MUL: 1,
  DIV: 2,
  SWAP: 3,
  OCT: 4,
  BKSP: 5
}

function parseCommand(command) {
  if (command === '[oct]') return [OPERATORS.OCT, []];
  else if (command === '[bksp]') return [OPERATORS.BKSP, []];

  let [x, y] = command.match(/(\d)/g);
  if (command.includes('*')) return [OPERATORS.MUL, [x]];
  else if (command.includes('/')) return [OPERATORS.DIV, [x]];
  else if (command.includes('->')) return [OPERATORS.SWAP, [x, y]];
  else return [OPERATORS.ADD, [x]];
}

function toOctal(n) {
  let oct = "";
  while (n > 0) {
    oct = (n % 8) + "" + oct;
    n = Math.floor(n / 8);
  }

  return Number(oct);
}

function runCommand(display, command) {
  let [op, [x, y]] = command;
  switch (op) {
    case OPERATORS.ADD:
      display = Number(display + "" + x);
      break;
    case OPERATORS.MUL:
      display *= Number(x);
      break;
    case OPERATORS.DIV:
      display = Math.floor(display / Number(x));
      break;
    case OPERATORS.SWAP:
      display = Number(display.toString().replaceAll(x, y))
      break;
    case OPERATORS.OCT:
      display = toOctal(display);
      break;
    case OPERATORS.BKSP:
      display = display.toString();
      display = Number(display.slice(0, display.length - 1))
      break;
    }

  return display;
}

function findReachableNumbers(inputs, allowLongerThanThree) {
  let commands = [], frontier = [];
  for (let input of inputs[0].split(' ')) {
    let command = parseCommand(input);
    commands.push(command);
    frontier.push([0, command, 1]);
  }

  let visited = new Set();
  while (frontier.length > 0) {
    let [currentDisplay, currentCommand, count] = frontier.shift();

    if (!allowLongerThanThree && count > 3) continue;

    let result = runCommand(currentDisplay, currentCommand);
    // don't allow overflow
    if (result.toString().length > 4) continue;

    if (visited.has(result)) continue;
    visited.add(result);

    for (let command of commands) {
      frontier.push([result, command, count + 1]);
    }
  }

  visited.delete(undefined);
  return _.sum(visited.values());
}

let partOne = (inputs, testMode) => findReachableNumbers(inputs, false);
let partTwo = (inputs, testMode) => findReachableNumbers(inputs, true);

module.exports = { partOne, partTwo };