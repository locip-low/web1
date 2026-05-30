const fs = require("fs");
let code = fs.readFileSync("src/game/GameScene.ts", "utf8");

// Add import
code = code.replace(
  'import { loadCollisionGrid } from "./CollisionData";',
  'import { loadCollisionGrid } from "./CollisionData";\nimport { TILE_NUMBERS } from "./TileNumbers";'
);

// Extend drawCollisionOverlay to render numbers
code = code.replace(
  "private drawCollisionOverlay() {",
  `private drawCollisionOverlay() {
    const gfx = this.add.graphics();
    gfx.setDepth(4);
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        if (!this.walkableGrid[row][col]) {
          gfx.fillStyle(0xff0000, 0.3);
          gfx.fillRect(col * TILE_SIZE + 1, row * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          // Number label
          const n = TILE_NUMBERS[row][col];
          if (n > 0) {
            const label = this.add.text(col * TILE_SIZE + 3, row * TILE_SIZE + 1, String(n), {
              fontSize: "8px", fontFamily: "monospace", color: "#ffff00",
            });
            label.setDepth(5);
          }
        }
      }
    }
  }

  private _old_drawCollisionOverlay`
);

// Remove old method body (the original that's now under _old_)
code = code.replace(/  private _old_drawCollisionOverlay\(\) \{[\s\S]*?\n  \}\n/, "");

fs.writeFileSync("src/game/GameScene.ts", code);
console.log("Patched");
