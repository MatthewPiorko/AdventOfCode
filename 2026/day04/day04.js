const _ = require('../../util/utils.js');

const ILLEGIBLE = '?';

function findShortestBarcode(barcode) {
  for (let len = 1; len < barcode.length + 1; len++) {
    if (isPossibleBarcode(barcode, len)) return len;
  }
}

// split a barcode into bits, e.g. "??bg?v??" => "??bg", "?v??"
// the split works if every position shares one color (or are illegible / empty)
function isPossibleBarcode(barcode, len) {
  let regex = new RegExp("(" + ".".repeat(len) + ")");
  let bits = barcode.split(regex).filter(bit => bit.length > 0);

  for (let pos = 0; pos < len; pos++) {
    let knownColors = new Set();
    for (let bit of bits) {
      let color = bit[pos];
      if (color === ILLEGIBLE || color === undefined) continue;
      
      knownColors.add(color);
      if (knownColors.size > 1) return false;
    }
  }

  return true;
}

let partOne = (inputs, testMode) => _.sum(inputs.map(findShortestBarcode));
let partTwo = (inputs, testMode) => findShortestBarcode(inputs.join(''));

module.exports = { partOne, partTwo };