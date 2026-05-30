const fs = require("fs");
let code = fs.readFileSync("src/game/GameScene.ts", "utf8");

// Remove the duplicate debugNight from line 51
code = code.replace(/private debugNight = false;`.n  private debugNight = false;/, "private debugNight = false;");

// Move N key to create
code = code.replace(
  'this.interactKey = this.input.keyboard!.addKey("E");',
  'this.interactKey = this.input.keyboard!.addKey("E");\n    this.nKey = this.input.keyboard!.addKey("N");'
);

// Add nKey property
code = code.replace(
  "private interactKey!: Phaser.Input.Keyboard.Key;",
  "private interactKey!: Phaser.Input.Keyboard.Key;\n  private nKey!: Phaser.Input.Keyboard.Key;"
);

// Fix the update: remove addKey, just check
code = code.replace(
  "const nKey = this.input.keyboard!.addKey(\"N\");\n    if (Phaser.Input.Keyboard.JustDown(nKey)) {",
  "if (Phaser.Input.Keyboard.JustDown(this.nKey)) {"
);

fs.writeFileSync("src/game/GameScene.ts", code);
console.log("Fixed");
