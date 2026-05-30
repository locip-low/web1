const fs = require("fs");
const content = fs.readFileSync("src/game/CollisionData.ts", "utf8");
const match = content.match(/COLLISION_RAW = \[([\s\S]*?)\];/);
const lines_raw = match[1].split("\n").filter(l => l.includes('"')).map(l => l.trim().replace(/"/g, "").replace(/,/g, ""));
const grid = lines_raw.map(row => row.split("").map(c => c === "1"));

let num = 1;
let numToPos = {};
for (let r = 0; r < 40; r++)
  for (let c = 0; c < 50; c++)
    if (!grid[r][c]) { numToPos[num] = { col: c, row: r }; num++; }

const toRemove = [114,205,320,327,378,400,418,401,402,419,191,193,148,107,67,68,6,245,264,265,346,364];

for (const n of toRemove) {
  const pos = numToPos[n];
  if (pos) {
    grid[pos.row][pos.col] = true;
    console.log("Unblock #" + n + " at (" + pos.col + "," + pos.row + ")");
  } else {
    console.log("NOT FOUND or already removed: #" + n);
  }
}

let codeLines = [];
for (let r = 0; r < 40; r++) { let line = ""; for (let c = 0; c < 50; c++) line += grid[r][c] ? "1" : "0"; codeLines.push('"' + line + '"'); }
let code = "const COLLISION_RAW = [\n  " + codeLines.join(",\n  ") + "\n];\n\nexport function loadCollisionGrid(): boolean[][] {\n  return COLLISION_RAW.map(row => row.split('').map(c => c === '1'));\n}\n";
fs.writeFileSync("src/game/CollisionData.ts", code);

num = 1;
let numRows = [];
for (let r = 0; r < 40; r++) { let vals = []; for (let c = 0; c < 50; c++) vals.push(grid[r][c] ? "0" : String(num++)); numRows.push("  [" + vals.join(",") + "]"); }
code = "export const TILE_NUMBERS: number[][] = [\n" + numRows.join(",\n") + "\n];\n";
fs.writeFileSync("src/game/TileNumbers.ts", code);

let blocked = 0;
for (let r = 0; r < 40; r++) for (let c = 0; c < 50; c++) if (!grid[r][c]) blocked++;
console.log("\nDone: " + blocked + " blocked");
