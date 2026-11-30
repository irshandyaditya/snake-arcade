import Phaser from 'phaser';
import './ui/style.css';
import { BOARD_HEIGHT, BOARD_WIDTH } from './game/config';
import { GameScene } from './game/scenes/GameScene';
import { UIController } from './ui/UIController';

// Create the UI first so it can't miss the scene's initial events.
new UIController();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-container',
  width: BOARD_WIDTH,
  height: BOARD_HEIGHT,
  backgroundColor: '#0a0f1e',
  banner: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // Input is handled by our own InputManager (DOM events).
  input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  scene: [GameScene],
});
