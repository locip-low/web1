import Phaser from "phaser";

export interface NPCDef {
  id: string;
  name: string;
  x: number;
  y: number;
  color: number;
  dialogues: string[];
  spriteKey?: string;
  frameW?: number;
  frameH?: number;
}

export class NPC {
  scene: Phaser.Scene;
  container: Phaser.GameObjects.Container;
  def: NPCDef;
  sprite?: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  animLocked = false;

  constructor(scene: Phaser.Scene, def: NPCDef) {
    this.scene = scene;
    this.def = def;

    const children: Phaser.GameObjects.GameObject[] = [];

    if (def.spriteKey) {
      // Use sprite instead of circle
      this.sprite = scene.add.sprite(0, 0, def.spriteKey, 0);
      this.sprite.setOrigin(0.5, 1);
      this.sprite.setDisplaySize(55, 55);
      children.push(this.sprite);
    } else {
      const body = scene.add.circle(0, 0, 10, def.color, 1);
      body.setStrokeStyle(2, 0xffffff, 0.5);
      children.push(body);
    }

    this.label = scene.add.text(0, -16, def.name, {
      fontSize: "8px", fontFamily: "monospace", color: "#ffffff",
    });
    this.label.setOrigin(0.5);
    children.push(this.label);

    this.container = scene.add.container(def.x, def.y, children);
    this.container.setDepth(95);

    // Start idle animation
    if (this.sprite) {
      const idleKey = def.id + "_idle";
      if (scene.anims.exists(idleKey)) {
        this.sprite.play(idleKey);
      } else {
        scene.time.delayedCall(200, () => {
          if (this.sprite && scene.anims.exists(idleKey)) {
            this.sprite.play(idleKey);
          }
        });
      }
    }
  }

  getPixelX() { return this.container.x; }
  getPixelY() { return this.container.y; }

  getRandomDialogue(): string {
    return this.def.dialogues[Math.floor(Math.random() * this.def.dialogues.length)];
  }

  destroy() { this.container.destroy(); }
}

export const NPC_DEFS: NPCDef[] = [
  {
    id: "npc_guide",
    name: "小镇向导",
    x: 640, y: 540,
    color: 0x44aaff,
    dialogues: [
      "欢迎来到像素小镇！用 WASD 移动，走到建筑前按 E 进入。",
      "题解之馆里有我写的算法笔记，感兴趣可以去看看~",
      "广场中央的留言板可以给路过的人留下便签。",
      "每天都有新的内容更新，记得常回来看看！",
      "你喜欢这个小镇吗？它是我用代码搭建的。",
    ],
  },
  {
    id: "npc_coder",
    name: "程序员",
    x: 860, y: 540,
    color: 0x44cc88,
    spriteKey: "programmer_idle",
    frameW: 342, frameH: 342,
    dialogues: [
      "今晚又写了一个通宵...终于把那个 bug 修好了。",
      "你知道吗？这个网站是用 Next.js + Phaser 搭的。",
      "代码和人一样，都需要偶尔重构一下。",
      "我在项目工坊里放了几个开源项目，欢迎 star！",
      "喝杯咖啡，写行代码，生活就这么简单。",
    ],
  },
  {
    id: "npc_cat",
    name: "流浪猫",
    x: 780, y: 620,
    color: 0xff9944,
    dialogues: [
      "喵~",
      "喵喵？",
      "喵——",
      "呼噜呼噜...",
      "...喵。",
    ],
  },
];
