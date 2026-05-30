const fs = require("fs");
let code = fs.readFileSync("src/game/GameScene.ts", "utf8");

// Fix the broken audio init line (replace the current broken one)
code = code.replace(
  /if \(!this\.audioInited[^}]*\}\s*/,
`if (!this.audioInited) {
      const initAudio = () => {
        this.audioInited = true;
        this.sfx.init();
        window.removeEventListener('keydown', initAudio);
      };
      window.addEventListener('keydown', initAudio);
    }
`
);

fs.writeFileSync("src/game/GameScene.ts", code);
console.log("Fixed");
