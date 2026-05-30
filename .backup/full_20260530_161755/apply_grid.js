const fs = require("fs");

// Read the user-edited collision_map.txt
const text = fs.readFileSync("collision_map.txt", "utf8");
const lines = text.split("\n");

// Parse the grid: rows start with "XX:" pattern
const newGrid = [];
for (const line of lines) {
  const match = line.match(/^\s*\d+:\s+([@#]+)/);
  if (match) {
    const row = match[1].split("").map(c => c === "@");
    newGrid.push(row);
  }
}

if (newGrid.length !== 40 || newGrid[0].length !== 50) {
  console.error("Invalid grid:", newGrid.length, "rows,", newGrid[0]?.length, "cols");
  process.exit(1);
}

// Generate CollisionData.ts
let codeLines = [];
for (let r = 0; r < 40; r++) {
  let line = "";
  for (let c = 0; c < 50; c++) {
    line += newGrid[r][c] ? "1" : "0";
  }
  codeLines.push('"' + line + '"');
}
let code = "const COLLISION_RAW = [\n  " + codeLines.join(",\n  ") + "\n];\n\nexport function loadCollisionGrid(): boolean[][] {\n  return COLLISION_RAW.map(row => row.split('').map(c => c === '1'));\n}\n";
fs.writeFileSync("src/game/CollisionData.ts", code);

// Stats
let blocked = 0;
for (let r = 0; r < 40; r++)
  for (let c = 0; c < 50; c++)
    if (!newGrid[r][c]) blocked++;
console.log("Applied! " + blocked + " blocked / " + (2000 - blocked) + " walkable");
