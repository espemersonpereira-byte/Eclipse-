/**
 * @module Core/InputManager
 * Unified Multiplatform Input Manager supporting:
 * 1. PC Keyboard (WASD / Arrow keys / Space / Shift / J / U / K / E / Esc)
 * 2. USB & Bluetooth Gamepads (HTML5 Gamepad API)
 * 3. Mobile Virtual Touch Controls (via EventBus)
 * Automatically clears held virtual/keyboard states on pause, tab blur, or visibility change
 * so movement never gets stuck.
 */

import Phaser from 'phaser';
import { EventBus, VirtualControlState } from './EventBus';

export interface FrameInputSnapshot {
  moveAxisX: number; // -1 (left), 0, +1 (right)
  jumpJustPressed: boolean;
  attackJustPressed: boolean;
  skillJustPressed: boolean;
  dodgeJustPressed: boolean;
  interactJustPressed: boolean;
  pauseJustPressed: boolean;
  gamepadConnected: boolean;
}

export class InputManager {
  private scene: Phaser.Scene;
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    j: Phaser.Input.Keyboard.Key;
    z: Phaser.Input.Keyboard.Key;
    u: Phaser.Input.Keyboard.Key;
    i: Phaser.Input.Keyboard.Key;
    x: Phaser.Input.Keyboard.Key;
    k: Phaser.Input.Keyboard.Key;
    c: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    f: Phaser.Input.Keyboard.Key;
    esc: Phaser.Input.Keyboard.Key;
    p: Phaser.Input.Keyboard.Key;
  };

  private virtualState: VirtualControlState = {
    left: false,
    right: false,
    jumpJustPressed: false,
    attackJustPressed: false,
    skillJustPressed: false,
    dodgeJustPressed: false,
    interactJustPressed: false,
  };

  private prevGamepadButtons: Record<number, boolean> = {};
  private unsubscribeVirtual?: () => void;
  private unsubscribePause?: () => void;
  private onBlurReset?: () => void;
  private onVisibilityReset?: () => void;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    if (this.scene.input.keyboard) {
      const kb = this.scene.input.keyboard;
      this.keys = {
        left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        j: kb.addKey(Phaser.Input.Keyboard.KeyCodes.J),
        z: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
        u: kb.addKey(Phaser.Input.Keyboard.KeyCodes.U),
        i: kb.addKey(Phaser.Input.Keyboard.KeyCodes.I),
        x: kb.addKey(Phaser.Input.Keyboard.KeyCodes.X),
        k: kb.addKey(Phaser.Input.Keyboard.KeyCodes.K),
        c: kb.addKey(Phaser.Input.Keyboard.KeyCodes.C),
        shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        f: kb.addKey(Phaser.Input.Keyboard.KeyCodes.F),
        esc: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
        p: kb.addKey(Phaser.Input.Keyboard.KeyCodes.P),
      };
    }

    this.unsubscribeVirtual = EventBus.on('input:virtual', (patch) => {
      this.virtualState = {
        ...this.virtualState,
        ...patch,
      };
    });

    this.unsubscribePause = EventBus.on('game:set_paused', (paused) => {
      if (paused) {
        this.resetHeldInputs();
      }
    });

    if (typeof window !== 'undefined') {
      this.onBlurReset = () => this.resetHeldInputs();
      this.onVisibilityReset = () => {
        if (document.hidden) {
          this.resetHeldInputs();
        }
      };
      window.addEventListener('blur', this.onBlurReset);
      document.addEventListener('visibilitychange', this.onVisibilityReset);
    }
  }

  public resetHeldInputs(): void {
    this.virtualState = {
      left: false,
      right: false,
      jumpJustPressed: false,
      attackJustPressed: false,
      skillJustPressed: false,
      dodgeJustPressed: false,
      interactJustPressed: false,
    };
    this.scene.input?.keyboard?.resetKeys();
  }

  public pollFrameInput(): FrameInputSnapshot {
    let moveAxisX = 0;
    let jumpJustPressed = false;
    let attackJustPressed = false;
    let skillJustPressed = false;
    let dodgeJustPressed = false;
    let interactJustPressed = false;
    let pauseJustPressed = false;
    let gamepadConnected = false;

    // 1. Keyboard Polling
    if (this.keys) {
      const kbLeft = this.keys.left.isDown || this.keys.a.isDown;
      const kbRight = this.keys.right.isDown || this.keys.d.isDown;
      if (kbLeft && !kbRight) moveAxisX = -1;
      if (kbRight && !kbLeft) moveAxisX = 1;

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.space) ||
        Phaser.Input.Keyboard.JustDown(this.keys.w) ||
        Phaser.Input.Keyboard.JustDown(this.keys.up)
      ) {
        jumpJustPressed = true;
      }

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.j) ||
        Phaser.Input.Keyboard.JustDown(this.keys.z)
      ) {
        attackJustPressed = true;
      }

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.u) ||
        Phaser.Input.Keyboard.JustDown(this.keys.i) ||
        Phaser.Input.Keyboard.JustDown(this.keys.x)
      ) {
        skillJustPressed = true;
      }

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.k) ||
        Phaser.Input.Keyboard.JustDown(this.keys.c) ||
        Phaser.Input.Keyboard.JustDown(this.keys.shift)
      ) {
        dodgeJustPressed = true;
      }

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.e) ||
        Phaser.Input.Keyboard.JustDown(this.keys.f)
      ) {
        interactJustPressed = true;
      }

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.esc) ||
        Phaser.Input.Keyboard.JustDown(this.keys.p)
      ) {
        pauseJustPressed = true;
      }
    }

    // 2. USB / Bluetooth Gamepad Polling via HTML5 Gamepad API
    const gamepads =
      typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const activePad = Array.from(gamepads).find(
      (pad): pad is Gamepad => pad !== null && pad.connected
    );

    if (activePad) {
      gamepadConnected = true;
      const stickX = activePad.axes[0] ?? 0;
      const dpadLeft = activePad.buttons[14]?.pressed ?? false;
      const dpadRight = activePad.buttons[15]?.pressed ?? false;

      if (stickX < -0.28 || dpadLeft) moveAxisX = -1;
      else if (stickX > 0.28 || dpadRight) moveAxisX = 1;

      const isJustPressed = (btnIndex: number): boolean => {
        const pressed = activePad.buttons[btnIndex]?.pressed ?? false;
        const wasPressed = this.prevGamepadButtons[btnIndex] ?? false;
        this.prevGamepadButtons[btnIndex] = pressed;
        return pressed && !wasPressed;
      };

      // Gamepad Mapping: 0=A/Cross (Jump), 2=X/Square (Attack), 4=LB/7=RT (Signature Skill), 1=B/Circle/5=RB (Dodge), 3=Y/Triangle (Interact), 9=Start (Pause)
      if (isJustPressed(0)) jumpJustPressed = true;
      if (isJustPressed(2)) attackJustPressed = true;
      if (isJustPressed(4) || isJustPressed(7)) skillJustPressed = true;
      if (isJustPressed(1) || isJustPressed(5)) dodgeJustPressed = true;
      if (isJustPressed(3)) interactJustPressed = true;
      if (isJustPressed(9)) pauseJustPressed = true;
    }

    // 3. Mobile Touch Controls Polling
    if (this.virtualState.left && !this.virtualState.right) moveAxisX = -1;
    if (this.virtualState.right && !this.virtualState.left) moveAxisX = 1;
    if (this.virtualState.jumpJustPressed) jumpJustPressed = true;
    if (this.virtualState.attackJustPressed) attackJustPressed = true;
    if (this.virtualState.skillJustPressed) skillJustPressed = true;
    if (this.virtualState.dodgeJustPressed) dodgeJustPressed = true;
    if (this.virtualState.interactJustPressed) interactJustPressed = true;

    // Reset one-shot virtual edges
    this.virtualState.jumpJustPressed = false;
    this.virtualState.attackJustPressed = false;
    this.virtualState.skillJustPressed = false;
    this.virtualState.dodgeJustPressed = false;
    this.virtualState.interactJustPressed = false;

    return {
      moveAxisX,
      jumpJustPressed,
      attackJustPressed,
      skillJustPressed,
      dodgeJustPressed,
      interactJustPressed,
      pauseJustPressed,
      gamepadConnected,
    };
  }

  public destroy(): void {
    this.unsubscribeVirtual?.();
    this.unsubscribePause?.();
    if (typeof window !== 'undefined') {
      if (this.onBlurReset) {
        window.removeEventListener('blur', this.onBlurReset);
      }
      if (this.onVisibilityReset) {
        document.removeEventListener('visibilitychange', this.onVisibilityReset);
      }
    }
  }
}
