const fs = require("fs");
const content = fs.readFileSync("src/game/CollisionData.ts", "utf8");
const match = content.match(/COLLISION_RAW = \[([\s\S]*?)\];/);
const lines_raw = match[1].split("\n").filter(l => l.includes('"')).map(l => l.trim().replace(/"/g, "").replace(/,/g, ""));
const grid = lines_raw.map(row => row.split("").map(c => c === "1"));

// Generate JS code: tileNumbers[row][col] = number or 0
let num = 1;
let rows = [];
for (let r = 0; r < 40; r++) {
  let vals = [];
  for (let c = 0; c < 50; c++) {
    vals.push(grid[r][c] ? "0" : String(num++));
  }
  rows.push("  [" + vals.join(",") + "]");
}
let code = "export const TILE_NUMBERS: number[][] = [\n" + rows.join(",\n") + "\n];\n";
fs.writeFileSync("src/game/TileNumbers.ts", code);
console.log("Done:", num-1, "tiles");
