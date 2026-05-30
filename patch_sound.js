const fs = require("fs");
let code = fs.readFileSync("src/game/GameScene.ts", "utf8");

// Fix import line
code = code.replace(
  'import { useGameStore } from "@/store/gameStore";',
  'import { SoundManager } from "./SoundManager";\nimport { useGameStore } from "@/store/gameStore";'
);

// Add sound property
code = code.replace(
  "private walkableGrid: boolean[][] = [];",
  "private walkableGrid: boolean[][] = [];\n  public sound!: SoundManager;"
);

// Create sound in create()
code = code.replace(
  "this.walkableGrid = loadCollisionGrid();",
  "this.walkableGrid = loadCollisionGrid();\n    this.sound = new SoundManager();"
);

// Pass sound to player
code = code.replace(
  "new Player(this, spawnX, spawnY, (x, y) => this.isWalkable(x, y))",
  "new Player(this, spawnX, spawnY, (x, y) => this.isWalkable(x, y), this.sound)"
);

// Add enter building sound
code = code.replace(
  "useGameStore.getState().startTransition(building.route, building.displayName);",
  "this.sound.playEnterBuilding();\n        useGameStore.getState().startTransition(building.route, building.displayName);"
);

fs.writeFileSync("src/game/GameScene.ts", code);
console.log("Patched");
