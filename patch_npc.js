const fs = require("fs");
let code = fs.readFileSync("src/game/GameScene.ts", "utf8");

// Add imports
code = code.replace(
  'import { SoundManager } from "./SoundManager";',
  'import { SoundManager } from "./SoundManager";\nimport { NPC, NPC_DEFS } from "./NPC";'
);

// Add NPC array property
code = code.replace(
  "public sfx!: SoundManager;",
  "public sfx!: SoundManager;\n  private npcs: NPC[] = [];\n  private nearNpc: NPC | null = null;"
);

// Create NPCs in create(), after player creation
code = code.replace(
  "this.interactKey = this.input.keyboard!.addKey(\"E\");",
  "this.spawnNPCs();\n\n    this.interactKey = this.input.keyboard!.addKey(\"E\");"
);

// Add NPC update in update()
code = code.replace(
  "this.player.update(_time, delta);",
  "this.player.update(_time, delta);\n    this.npcs.forEach(npc => npc.update(_time, delta));\n    this.checkNpcProximity();"
);

// Add enterBuilding dialog check (before "if (this.nearMessageBoard)")
code = code.replace(
  "// Message board toggle",
  "// NPC dialog\n    if (this.nearNpc) {\n      const store = useGameStore.getState();\n      this.sfx.playDialogOpen();\n      store.openNpcDialog(this.nearNpc.def.name, this.nearNpc.getRandomDialogue());\n      return;\n    }\n\n    // Message board toggle"
);

// Add NPC methods before the last }
code = code.replace(
  "  enterBuilding() {",
  `  private spawnNPCs() {
    NPC_DEFS.forEach((def) => {
      this.npcs.push(new NPC(this, def));
    });
  }

  private checkNpcProximity() {
    this.nearNpc = null;
    const px = this.player.getPixelX();
    const py = this.player.getPixelY();
    for (const npc of this.npcs) {
      const dist = Phaser.Math.Distance.Between(px, py, npc.getPixelX(), npc.getPixelY());
      if (dist < 40) {
        this.nearNpc = npc;
        break;
      }
    }
  }

  enterBuilding() {`
);

fs.writeFileSync("src/game/GameScene.ts", code);
console.log("Patched");
