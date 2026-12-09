const _ = require('../../util/utils.js');

function partOne(inputs, testMode) {
  let [, seed] = inputs[0].match(/Seed: (\w+)/);
  let [, passwordStart] = inputs[1].match(/Password start: (\w+)/);
  passwordStart = Number(passwordStart);
  let [, passwordLength] = inputs[2].match(/Password length: (\w+)/);
  passwordLength = Number(passwordLength);

  let password = seed;
  for (let i = 1; password.length <= passwordStart + passwordLength; i++) {
    password = password + password.slice(i - 1, i * 2 - 1).split('').reverse().join('');
  }
  return password.slice(passwordStart - 1, passwordStart + passwordLength - 1);
}

function partTwo(inputs, testMode) {
  let [, seed] = inputs[0].match(/Seed: (\w+)/);
  let [, passwordStart] = inputs[1].match(/Password start: (\w+)/);
  passwordStart = Number(passwordStart) + 100000000000000;
  let [, passwordLength] = inputs[2].match(/Password length: (\w+)/);
  passwordLength = Number(passwordLength);

  let result = "";
  for (let n = passwordStart - 1; n < passwordStart + passwordLength - 1; n++) {
    result += seed[remap(seed, n)];
  }
  return result;
}

// build the length of seed up to n
// and then go backwards one iteration, finding where n would have been before swapping
function remap(seed, n) {
  let cur = seed.length, size = 1;
  while (cur <= n) {
    cur += size;
    size++;
  }

  // size - 1 is the start index of the previous window (-1 for iterations starting at 1)
  // cur - n - 2 is how far from into the window n was before swapping
  let previous = (size - 1) + (cur - n - 2);
  // recur until it's inside the original seed
  if (previous >= seed.length) return remap(seed, previous);
  
  return previous;
}

module.exports = { partOne, partTwo };