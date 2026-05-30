const fs = require("fs");

const content = fs.readFileSync("src/game/CollisionData.ts", "utf8");
const match = content.match(/COLLISION_RAW = \[([\s\S]*?)\];/);
const lines_raw = match[1].split("\n").filter(l => l.includes('"')).map(l => l.trim().replace(/"/g, "").replace(/,/g, ""));
const grid = lines_raw.map(row => row.split("").map(c => c === "1"));

// Number each blocked tile
let num = 1;
let list = [];
for (let r = 0; r < 40; r++) {
  for (let c = 0; c < 50; c++) {
    if (!grid[r][c]) {
      list.push(num + ": (" + c + "," + r + ")");
      num++;
    }
  }
}
fs.writeFileSync("numbered_tiles.txt", list.join("\n"));

// Also generate a numbered grid map
let map = [];
map.push("    " + Array.from({length:25}, (_,c) => String(c).padStart(1)).join("") + " " + Array.from({length:25}, (_,c) => String(c+25).padStart(1)).join(""));
num = 1;
let numGrid = Array.from({length:40}, () => Array(50).fill("@@"));
for (let r = 0; r < 40; r++) {
  for (let c = 0; c < 50; c++) {
    if (!grid[r][c]) {
      numGrid[r][c] = String(num).padStart(2);
      num++;
    }
  }
}
for (let r = 0; r < 40; r++) {
  map.push(String(r).padStart(2) + ": " + numGrid[r].join("") + " " + String(r));
}
map.push(map[0]);
fs.writeFileSync("numbered_map.txt", map.join("\n"));

console.log("Done:", num-1, "tiles");
