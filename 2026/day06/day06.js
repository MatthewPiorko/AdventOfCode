const _ = require('../../util/utils.js');

function parseGrid(inputs) {
  let graph = {};

  for (let input of inputs) {
    let [_, start, ends] = input.match(/(\d+)-(.*)/);
    if (graph[start] === undefined) graph[start] = new Set();

    for (let end of ends.split(",")) {
      if (graph[end] === undefined) graph[end] = new Set();

      graph[start].add(end);
      graph[end].add(start);
    }
  }

  let corners = [];
  for (let node of Object.keys(graph)) {
    if (graph[node].size === 2) corners.push(node);
  }

  return [graph, corners];
}

function buildMap(graph, corner, startingDirection) {
  let visited = new Set();
  visited.add(corner);
  let second = Array.from(graph[corner])[startingDirection];
  let row = [corner, second];
  visited.add(second);
  let current = second, prev = corner;

  // form top row, following nodes with 2/3 neighbors along the top edge
  while (true) {
    let neighbors = Array.from(graph[current]);
    if (neighbors.length === 2) {
      break;
    }
    let next = neighbors.filter(neighbor => !visited.has(neighbor) && graph[neighbor].size < 4)[0];
    visited.add(next);
    row.push(next);
    prev = current;
    current = next;
  }
  let map = [row];

  // form remaining rows, following nodes which are linked to the one above it
  let y = 1;
  while (true) {
    let nextStart = Array.from(graph[map[y - 1][0]]).filter(neighbor => !visited.has(neighbor))[0];
    // if all leftmost nodes are visited, the map is finished
    if (nextStart === undefined) {
      break;
    }

    row = [nextStart], current = nextStart;
    visited.add(nextStart);
    for (let i = 1; i < map[0].length; i++) {
      let neighbors = Array.from(graph[current]);
      let next = Array.from(graph[current]).filter(neighbor => !visited.has(neighbor) && graph[neighbor].has(map[y - 1][i]))[0];
      visited.add(next);
      row.push(next);
      prev = current;
      current = next;
    }
    map.push(row);
    y++;
  }

  return map;
}

function partOne(inputs, testMode) {
  let [graph, corners] = parseGrid(inputs);
  let map = buildMap(graph, corners[0], 0);
  return map[Math.floor(map.length / 2)][Math.floor(map.length / 2)];
}

function testOrientation(graph, corner, startingDirection) {
  let map = buildMap(graph, corner, startingDirection);

  // verify the 1 is correctly relative to 2/3
  let [offsetX, offsetY] = _.find2D(map, "1");
  if (_.safeGet2D(map, offsetX - 18, offsetY + 29) != "2" ||
      _.safeGet2D(map, offsetX + 9, offsetY + 5) != "3") {
    return undefined;
  }

  let [x, y] = _.find2D(map, "2026");
  return `${47 - offsetX + x},${30 - offsetY + y}`;
}

function partTwo(inputs, testMode) {
  let [graph, corners] = parseGrid(inputs);

  // there are 8 possible grid orientations (which corner is top left, and which edge to follow first)
  // test all for the correct orientation
  for (let cornerIndex = 0; cornerIndex < 4; cornerIndex++) {
    for (let startingDirection = 0; startingDirection < 2; startingDirection++) {
      result = testOrientation(graph, corners[cornerIndex], startingDirection);
      if (result != undefined) return result;
    }
  }
}

module.exports = { partOne, partTwo };