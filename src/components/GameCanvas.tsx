"use client";

import { useEffect, useRef } from "react";
import { useGameStore } from "@/store/gameStore";
import type { GameScene } from "@/game/GameScene";
import { setJoystickCallback } from "./VirtualJoystick";

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<GameScene | null>(null);

  useEffect(() => {
    let destroyed = false;

    const initGame = async () => {
      // Clear any previous canvas in the container
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }

      const [{ Game: PhaserGame }, { GameScene: GS }, { createGameConfig }] =
        await Promise.all([
          import("phaser"),
          import("@/game/GameScene"),
          import("@/game/config"),
        ]);

      if (destroyed) return;

      const config = createGameConfig("game-canvas");
      const game = new PhaserGame(config);

      // Add and start the scene
      game.scene.add("GameScene", GS, true);
      const scene = game.scene.getScene("GameScene") as unknown as GameScene;
      sceneRef.current = scene;

      // Register joystick callback to control the player
      setJoystickCallback((dx, dy) => {
        if (sceneRef.current?.player) {
          sceneRef.current.player.externalDx = dx;
          sceneRef.current.player.externalDy = dy;
        }
      });

      gameRef.current = game;
    };

    initGame();

    return () => {
      destroyed = true;
      setJoystickCallback(() => {});
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
      sceneRef.current = null;
    };
  }, []);

  // E key interaction is handled by GameScene directly (avoids double-trigger)

  return (
    <div
      ref={containerRef}
      id="game-canvas"
      className="absolute inset-0 z-0"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
