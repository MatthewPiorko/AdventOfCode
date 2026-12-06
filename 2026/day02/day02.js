const _ = require('../../util/utils.js');

const WAYPOINTS = {
  'r': 1,
  'o': 2,
  'y': 3,
  'g': 4,
  'b': 5,
  'v': 6
}

function computeDistance(sequence) {
  let relativePos = 1;
  let totalDistance = 0;

  for (let waypoint of sequence) {
    let newPos = WAYPOINTS[waypoint];
    // jump to next 'r' to reset sequence
    if (relativePos >= newPos) {
      totalDistance += (6 - relativePos + 1);
      relativePos = 1;
    }
    totalDistance += (newPos - relativePos);
    relativePos = newPos;
  }

  return totalDistance;
}

let partOne = (inputs, testMode) => computeDistance(inputs[0]);

function partTwo(inputs, testMode) {
  let counts = {};
  for (let waypoint of inputs[0]) {
    counts[waypoint] = (counts[waypoint] || 0) + 1;
  }

  let newSequence = '';
  // use this order as the 'furthest' at each step (backwards, but with r at start)
  for (let waypoint of ['r', 'v', 'b', 'g', 'y', 'o']) {
    newSequence += waypoint.repeat(counts[waypoint]);
  }

  return computeDistance(newSequence);
}

module.exports = { partOne, partTwo };