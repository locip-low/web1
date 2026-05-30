const fs = require("fs");
let code = fs.readFileSync("src/game/Player.ts", "utf8");

code = code.replace(
  'import { Direction, TILE_SIZE, MAP_COLS, MAP_ROWS, PLAYER_FRAME_W, PLAYER_FRAME_H } from "./types";',
  'import { Direction, TILE_SIZE, MAP_COLS, MAP_ROWS, PLAYER_FRAME_W, PLAYER_FRAME_H } from "./types";\nimport { SoundManager } from "./SoundManager";'
);

code = code.replace(
  "private canWalk: (x: number, y: number) => boolean;",
  "private canWalk: (x: number, y: number) => boolean;\n  private sound: SoundManager;"
);

code = code.replace(
  "canWalk: (x: number, y: number) => boolean\n  ) {",
  "canWalk: (x: number, y: number) => boolean,\n    sound: SoundManager\n  ) {"
);

code = code.replace(
  "this.canWalk = canWalk;",
  "this.canWalk = canWalk;\n    this.sound = sound;"
);

// Add footstep call in update when moving
code = code.replace(
  "this.direction = this.angleToDirection(Math.atan2(dy, dx));",
  "this.direction = this.angleToDirection(Math.atan2(dy, dx));\n\n      this.sound.playFootstep();"
);

fs.writeFileSync("src/game/Player.ts", code);
console.log("Patched");
