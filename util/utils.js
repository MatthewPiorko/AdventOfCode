function range(start, stop, step = 1, initial = undefined) {
  let len = Math.abs(stop - start) + 1;

  if (start > stop && step > 0) step *= -1;
  if (start < stop && step < 0) step *= -1;

  return Array.from({ length: len }, (val, idx) => initial || start + (idx * step));
}

function arr2D(x, y, initial = undefined) {
  return Array.from({ length: y }, (val, idx) => Array.from({ length: x }, (val, idx) => initial));
}

function print2D(arr2D, sep = '') {
  for (let row of arr2D) {
    console.log(row.join(sep));
  }
  console.log('');
}

function arrEqual2D(arr1, arr2) {
  if (arr1.length !== arr2.length) return false;

  for (let y = 0; y < arr1.length; y++) {
    if (arr1[y].length !== arr2[y].length) return false;

    if (range(0, arr1[y].length).some(i => arr1[y][i] !== arr2[y][i])) return false;
  }

  return true;
}

function map2D(arr2D, f) {
  return arr2D.map(arr => arr.map(f));
}

function safeGet2D(arr2D, x, y, fallback = undefined) {
  if (y < 0 || y >= arr2D.length) return fallback;
  if (x < 0 || x >= arr2D[0].length) return fallback;
  return arr2D[y][x];
}

function sum(arr) {
  return arr.reduce((acc, val) => val + acc, 0);
}

function product(arr) {
  return arr.reduce((acc, val) => val * acc, 1);
}

function sum2D(arr2D) {
  return arr2D.reduce((acc, arr) => sum(arr) + acc, 0);
}

function max(arr) {
  return arr.reduce((acc, val) => Math.max(val, acc), -Infinity);
}

function min(arr) {
  return arr.reduce((acc, val) => Math.min(val, acc), +Infinity);
}

function gcd(a, b) {
  if (b == 0) return a;

  return gcd(b, a % b);
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

// can do modulo on negative numbers, from https://stackoverflow.com/questions/4467539/javascript-modulo-gives-a-negative-result-for-negative-numbers
function safeMod(n, mod) {
  return ((n % mod) + mod) % mod;
}

function find2D(grid, obj) {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === obj) return [x, y];
    }
  }

  return undefined;
}

const ADJ = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const ORTHOGONAL_ADJ = [[-1,0],[1,0],[0,-1],[0,1]];
const ORTHOGONAL_ADJ_3D = [[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];

// return the first value between min & max that returns truthy
function binarySearch(min, max, func) {
  if (min === max) return min;

  let middle = Math.floor((max + min) / 2);
  let isValid = func(middle);

  if (isValid) return binarySearch(min, middle, func);
  else return binarySearch(middle + 1, max, func);
}

function cachedFunction(func, keyGenerator, cache, ...params) {
  let key = keyGenerator(...params);
  if (cache[key] !== undefined) return cache[key];

  let val = func(...params);
  cache[key] = val;
  return val;
}

// using custom Number to avoid floating point issues
class Decimal {
  constructor (numerator, denominator = 1) {
    if (denominator !== 1 && numerator !== 0 && Number.isInteger(denominator / numerator)) {
      let common = gcd(numerator, denominator);
      numerator = numerator / common;
      denominator = denominator / common;
    }

    this.numerator = numerator;
    this.denominator = denominator;
  }

  multiply(other) {
    return new Decimal(this.numerator * other.numerator, this.denominator * other.denominator);
  }

  divide(other) {
    return new Decimal(this.numerator * other.denominator, this.denominator * other.numerator);
  }

  subtract(other) {
    if (other.denominator !== this.denominator) {
      let common = lcm(this.denominator, other.denominator);
      
      let newNumerator = this.numerator * (common / this.denominator) - other.numerator * (common / other.denominator)
      return new Decimal(newNumerator, common);
    }

    return new Decimal(this.numerator - other.numerator, this.denominator);
  }

  toNumber() {
    return this.numerator / this.denominator;
  }
}

function gaussJordanElimination(matrix) {
  let reducedMatrix = matrix.map(row => row.map(i => i));
  let leadingColumn = 0;

  for (let i = 0; i < matrix.length; i++) {
    if (leadingColumn > matrix[0].length - 2) break;

    // if this starts with a zero, swap one that doesn't into this row
    if (reducedMatrix[i][leadingColumn].toNumber() === 0) {
      for (let j = i + 1; j < matrix.length; j++) {
        if (reducedMatrix[j][leadingColumn].toNumber() !== 0) {
          [reducedMatrix[i], reducedMatrix[j]] = [reducedMatrix[j], reducedMatrix[i]];
          break;
        }
      }
    }

    let lead = reducedMatrix[i][leadingColumn];
    // if every row leads with a 0, this is a free variable so retry this row on the next column
    if (lead.toNumber() === 0) { i--; leadingColumn++; continue; }

    if (lead.toNumber() !== 1) {
      // normalize the row to be [1, ...]
      for (let j = 0; j < reducedMatrix[i].length; j++) reducedMatrix[i][j] = reducedMatrix[i][j].divide(lead);
    }

    // remove the leadingColumn value from all rows
    // e.g. in a row of [3,5,10] with a leading row of [1,0,2]: 
    //    [3, 5, 10] - 3 * [1, 0, 2] = [0, 0, 4]
    for (let j = 0; j < matrix.length; j++) {
      if (i === j) continue;
      if (reducedMatrix[j][leadingColumn].toNumber() === 0) continue;

      let multiple = reducedMatrix[j][leadingColumn];
      for (let k = 0; k < matrix[j].length; k++) {
        reducedMatrix[j][k] = reducedMatrix[j][k].subtract(reducedMatrix[i][k].multiply(multiple));
      }
    }

    leadingColumn++;
  }

  return reducedMatrix;
}

module.exports = { 
  range, arr2D, arrEqual2D, print2D, map2D, safeGet2D, sum, product, sum2D, 
  max, min, gcd, lcm, safeMod, find2D,
  ADJ, ORTHOGONAL_ADJ, ORTHOGONAL_ADJ_3D,
  binarySearch, cachedFunction, Decimal, gaussJordanElimination };