const fs = require("fs");
let code = fs.readFileSync("src/game/GameScene.ts", "utf8");

// Remove broken NPC wander line (from earlier regex)
code = code.replace(/    this\.npcs\.forEach[^\n]*\n/g, "");

// Fix sound init - add init call properly
code = code.replace(
  'if (this.isEntering) return;',
  'if (this.isEntering) return;\n\n    // Init audio on first frame\n    if (!this._audioInited) {\n      this._audioInited = true;\n      this.sfx.init();\n    }'
);

// Fix enterBuilding - add NPC check BEFORE message board check
code = code.replace(
  'enterBuilding() {\n    if (this.nearMessageBoard) {',
  'enterBuilding() {\n    if (this.nearNpc) {\n      const store = useGameStore.getState();\n      this.sfx.playDialogOpen();\n      store.openNpcDialog(this.nearNpc.def.name, this.nearNpc.getRandomDialogue());\n      return;\n    }\n\n    if (this.nearMessageBoard) {'
);

fs.writeFileSync("src/game/GameScene.ts", code);
console.log("Fixed enterBuilding NPC check and sound init");
