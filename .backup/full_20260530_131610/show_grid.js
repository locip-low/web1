const fs = require("fs");
const content = fs.readFileSync("src/game/CollisionData.ts", "utf8");
const match = content.match(/COLLISION_RAW = \[([\s\S]*?)\];/);
const lines_raw = match[1].split("\n").filter(l => l.includes('"')).map(l => l.trim().replace(/"/g, "").replace(/,/g, ""));
const grid = lines_raw.map(row => row.split("").map(c => c === "1"));

// Format 1: 2-char wide cells (## vs ..)
let output = [];
output.push("    " + Array.from({length:25}, (_,c) => String(c).padStart(2)).join("") + "  " + Array.from({length:25}, (_,c) => String(c+25).padStart(2)).join(""));
for (let r = 0; r < 40; r++) {
  let line = String(r).padStart(2) + ": ";
  for (let c = 0; c < 50; c++) {
    line += grid[r][c] ? "@" : "#";
  }
  output.push(line + "  " + String(r));
}
output.push(output[0]); // repeat header

// Format 2: grouped by row (only blocked)
output.push("\n--- BLOCKED PER ROW ---");
for (let r = 0; r < 40; r++) {
  let ranges = [];
  let start = -1;
  for (let c = 0; c < 50; c++) {
    if (!grid[r][c] && start === -1) start = c;
    if (grid[r][c] && start !== -1) { ranges.push(start === c-1 ? String(start) : start + "-" + (c-1)); start = -1; }
  }
  if (start !== -1) ranges.push(start === 49 ? "49" : start + "-49");
  if (ranges.length > 0) output.push("  row " + String(r).padStart(2) + ": [" + ranges.join("], [") + "]");
}

fs.writeFileSync("collision_map.txt", output.join("\n"));
console.log("Done");


