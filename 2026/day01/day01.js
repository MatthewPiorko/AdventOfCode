const _ = require('../../util/utils.js');

function sortThings(inputs, sortDescending) {
  let objects = {};
  for (let input of inputs) {
    item = Number(input);
    objects[item] = (objects[item] || 0) + 1;
  }

  let sorted = Object.keys(objects).sort((a,b) => sortDescending ? objects[b] - objects[a] : objects[a] - objects[b]);
  return _.product(sorted.slice(0, 3).map(i => Number(i)));
}

let partOne = (inputs, testMode) => sortThings(inputs, true);
let partTwo = (inputs, testMode) => sortThings(inputs, false);

module.exports = { partOne, partTwo };