const fs = require("fs");
let code = fs.readFileSync("src/game/GameScene.ts", "utf8");

// Remove NPC wander update
code = code.replace(/    this\.npcs\.forEach\(npc => npc\.update\(_time, delta\)\);\s*/, '');

// Add sound init on first key press in update
code = code.replace(
  "if (this.isEntering) return;",
  "if (this.isEntering) return;\n\n    // Init sound on first interaction\n    if (!this.sfx[\"initialized\"]) {\n      this.sfx.init();\n    }"
);

// Make sure NPC proximity is checked before building interaction
// The NPC check is already in enterBuilding, verify it's there

// Print the enterBuilding NPC part
const enterIdx = code.indexOf("// NPC dialog");
if (enterIdx > 0) {
  console.log("NPC dialog check found at position", enterIdx);
} else {
  console.log("WARNING: NPC dialog check not found in enterBuilding!");
}

fs.writeFileSync("src/game/GameScene.ts", code);
console.log("Patched");
