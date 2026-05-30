const sharp = require("sharp");
const fs = require("fs");

const input = "public/sprites/map_ground.png";
const before = fs.statSync(input).size;
console.log("Before:", (before / 1024).toFixed(0), "KB");

// Convert to WebP with quality 80
sharp(input)
  .webp({ quality: 80 })
  .toFile("public/sprites/map_ground.webp", (err) => {
    if (err) { console.error(err); return; }
    const after = fs.statSync("public/sprites/map_ground.webp").size;
    console.log("WebP:", (after / 1024).toFixed(0), "KB (" + (100 - after/before*100).toFixed(0) + "% smaller)");
    console.log("Done - now update GameScene to use .webp");
  });
