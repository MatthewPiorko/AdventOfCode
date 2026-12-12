const _ = require('../../util/utils.js');

function partOne(inputs, testMode) {
  let acc = 2026;

  for (let input of inputs) {
    let [, param1, op, param2, condition] = input.match(/acc = (-?[a-z0-9]*) ([+-]) (-?[a-z0-9]*)(.*)/);

    if (condition !== "") {
      let [, condOp, cond] = condition.match(/if acc ([<>]) (-?\d+)/);
      cond = Number(cond);
      if (condOp === ">" && acc <= cond) continue;
      if (condOp === "<" && acc >= cond) continue;
    }

    param1 = (param1 === "acc" ? acc : Number(param1));
    param2 = (param2 === "acc" ? acc : Number(param2));
    if (op === "+") acc = param1 + param2;
    if (op === "-") acc = param1 - param2;
  }

  return acc;
}

function preimage(param1, op, param2, ranges) {
  if (op === "+") { 
    let sub = param1 === "acc" ? Number(param2) : Number(param1);
    return ranges.map(([start, end]) => [start - sub, end - sub]);
  }
  if (op === "-" && param1 === "acc") { return ranges.map(([start, end]) => [start + Number(param2), end + Number(param2)]); }
  if (op === "-" && param2 === "acc") { return ranges.map(([start, end]) => [Number(param1) - end, Number(param1) - start]).reverse(); }
}

function removeBelow(ranges, n) {
  let newRanges = [];
  for (let [start, end] of ranges) {
    if (start > n) {
      newRanges.push([start, end]);
    } else if (end < n) {
      continue;
    } else {
      newRanges.push([n, end]);
    }
  }

  return newRanges;
}

function removeAbove(ranges, n) {
  let newRanges = [];
  for (let [start, end] of ranges) {
    if (start > n) {
      continue;
    } else if (end < n) {
      newRanges.push([start, end]);
    } else {
      newRanges.push([start, n]);
    }
  }

  return newRanges;
}

function mergeRanges(r1, r2) {
  let r1i = 0, r2i = 0;
  let newRanges = [];

  while (r1i !== r1.length || r2i !== r2.length) {
    if (r1i === r1.length) {
      newRanges.push(r2[r2i]);
      r2i++;
    }
    else if (r2i === r2.length) {
      newRanges.push(r1[r1i]);
      r1i++;
    } 
    // r2 begins right after r1
    else if (r2[r2i][0] === r1[r1i][1] + 1) {
      newRanges.push([r1[r1i][0], r2[r2i][1]]);
      r1i++;
      r2i++;
    }
    // r1 begins right after r2
    else if (r1[r1i][0] === r2[r2i][1] + 1) {
      newRanges.push([r2[r2i][0], r1[r1i][1]]);
      r1i++;
      r2i++;
    }
    // r1 ends before r2
    else if (r1[r1i][1] < r2[r2i][0]) {
      newRanges.push(r1[r1i]);
      r1i++;
    }
    // r2 ends before r1
    else if (r2[r2i][1] < r1[r1i][0]) {
      newRanges.push(r2[r2i]);
      r2i++;
    }
    // r1 and r2 overlap
    else {
      let newStart = Math.min(r1[r1i][0], r2[r2i][0]), newEnd = Math.max(r1[r1i][1], r2[r2i][1]);
      newRanges.push([newStart, newEnd]);
      r1i++;
      r2i++;
    }
  }

  return newRanges;
}

// do the inverse of each operation
// use ranges since recording every number overflows
function partTwo(inputs, testMode) {
  let ranges = [[2026,2026]];
  inputs = inputs.reverse();

  for (let input of inputs) {
    let [, param1, op, param2, condition] = input.match(/acc = (-?[a-z0-9]*) (.) (-?[a-z0-9]*) ?(.*)/);

    if (condition !== "") {
      let [, condOp, cond] = condition.match(/if acc ([><]) (-?\d+)/);
      cond = Number(cond);

      if (condOp === ">") {
        let r1 = removeAbove(ranges, cond);
        let r2 = removeBelow(preimage(param1, op, param2, ranges), cond + 1);

        ranges = mergeRanges(r1, r2);
      } else if (condOp === "<") {
        let r1 = removeBelow(ranges, cond);
        let r2 = removeAbove(preimage(param1, op, param2, ranges), cond - 1);

        ranges = mergeRanges(r1, r2);
      }
    } else {
      ranges = preimage(param1, op, param2, ranges);
    }
  }

  return _.sum(ranges.map(range => range[1] - range[0] + 1));
}

module.exports = { partOne, partTwo };