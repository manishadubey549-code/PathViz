const rows = 20;
const cols = 20;
let grid = [];
let mode = "wall";

let startNode = null;
let endNode = null;

// CREATE GRID
window.onload = () => {
  const gridDiv = document.getElementById("grid");

  for (let r = 0; r < rows; r++) {
    let row = [];
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row = r;
      cell.dataset.col = c;

      cell.onclick = () => handleClick(cell, r, c);

      gridDiv.appendChild(cell);
      row.push(cell);
    }
    grid.push(row);
  }
};

// MODE SWITCH
function setMode(m) {
  mode = m;
}

// HANDLE CLICK
function handleClick(cell, r, c) {
  if (mode === "wall") {
    cell.classList.toggle("wall");
  }

  if (mode === "start") {
    if (startNode) startNode.classList.remove("start");
    cell.classList.remove("wall");
    cell.classList.add("start");
    startNode = { r, c };
  }

  if (mode === "end") {
    if (endNode) endNode.classList.remove("end");
    cell.classList.remove("wall");
    cell.classList.add("end");
    endNode = { r, c };
  }
}

// RESET GRID
function clearGrid() {
  location.reload();
}

// DELAY
function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

// DIJKSTRA ON GRID
async function runDijkstra() {
  if (!startNode || !endNode) {
    alert("Set start and end!");
    return;
  }

  let dist = Array(rows).fill().map(() => Array(cols).fill(Infinity));
  let prev = Array(rows).fill().map(() => Array(cols).fill(null));

  let visited = new Set();

  dist[startNode.r][startNode.c] = 0;

  while (true) {
    let min = Infinity;
    let curr = null;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!visited.has(`${r},${c}`) && dist[r][c] < min) {
          min = dist[r][c];
          curr = { r, c };
        }
      }
    }

    if (!curr) break;

    let { r, c } = curr;
    visited.add(`${r},${c}`);

    if (!(r === startNode.r && c === startNode.c)) {
      grid[r][c].classList.add("visited");
      await sleep(20);
    }

    if (r === endNode.r && c === endNode.c) break;

    let directions = [
      [0,1],[1,0],[0,-1],[-1,0]
    ];

    for (let [dr, dc] of directions) {
      let nr = r + dr;
      let nc = c + dc;

      if (nr >= 0 && nc >= 0 && nr < rows && nc < cols) {
        if (grid[nr][nc].classList.contains("wall")) continue;

        if (dist[r][c] + 1 < dist[nr][nc]) {
          dist[nr][nc] = dist[r][c] + 1;
          prev[nr][nc] = { r, c };
        }
      }
    }
  }

  // RECONSTRUCT PATH
  let path = [];
  let curr = endNode;

  while (curr) {
    path.push(curr);
    curr = prev[curr.r][curr.c];
  }

  path.reverse();

  for (let { r, c } of path) {
    grid[r][c].classList.add("path");
    await sleep(30);
  }

  document.getElementById("output").innerText = "Shortest Path Found!";
}
