const fs = require("fs");
let code = fs.readFileSync("src/game/GameScene.ts", "utf8");

// Add debug toggle
code = code.replace(
  "private isNight = false;",
  "private isNight = false;\n  private debugNight = false;"
);

// Make updateDayNight respect debug toggle
code = code.replace(
  "const hour = this.getBeijingHour();",
  "if (this.debugNight) { this.nightOverlay.setFillStyle(0x0a0a2e, 0.45); this.isNight = true; return; }\n    const hour = this.getBeijingHour();"
);

// Add N key toggle at the end of update, before the interactKey check
code = code.replace(
  'if (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) {',
  'const nKey = this.input.keyboard!.addKey("N");\n    if (Phaser.Input.Keyboard.JustDown(nKey)) {\n      this.debugNight = !this.debugNight;\n      if (!this.debugNight) this.updateDayNight();\n    }\n\n    if (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) {'
);

fs.writeFileSync("src/game/GameScene.ts", code);
console.log("Patched");
