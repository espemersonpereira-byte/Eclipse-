/**
 * @module UI/TouchControls
 * Intuitive Mobile Controls for ECLIPSE — O Reino das Sombras:
 * - INVISIBLE Walking Zone on the lower-left side of the screen:
 *   Touch/hold the left side of the lower-left screen to walk backward (left),
 *   or touch/hold the right side of the lower-left screen to walk forward (right).
 * - INVISIBLE Jumping Zone on the lower-right side of the screen:
 *   Tap anywhere in the lower-right screen area (outside the action buttons) to Jump!
 * - LARGER Combat Buttons on the lower-right:
 *   Enlarged Magia and Esquiva buttons, and an extra-large primary Ataque button.
 */

import React, { useRef, useState } from 'react';
import {
  DoorOpen,
  Flame,
  Shield,
  Sparkles,
  Sword,
} from 'lucide-react';
import { EventBus } from '../core/EventBus';
import { PlatformBridge } from '../core/PlatformBridge';

interface TouchControlsProps {
  visible: boolean;
  nearSanctuary: boolean;
  nearDoorLabel?: string;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  visible,
  nearSanctuary,
  nearDoorLabel,
}) => {
  const [pressedMap, setPressedMap] = useState<Record<string, boolean>>({});
  const activeWalkPointerId = useRef<number | null>(null);
  const leftZoneRef = useRef<HTMLDivElement | null>(null);

  if (!visible) return null;

  const setPressedState = (key: string, isDown: boolean) => {
    setPressedMap((prev) => ({ ...prev, [key]: isDown }));
  };

  // Resolve whether touch in the lower-left zone is "back/left" or "forward/right"
  const updateWalkDirectionFromClientX = (clientX: number) => {
    const zoneEl = leftZoneRef.current;
    const zoneWidth = zoneEl ? zoneEl.getBoundingClientRect().width : window.innerWidth * 0.5;
    const midpoint = zoneWidth * 0.46;

    if (clientX < midpoint) {
      EventBus.emit('input:virtual', { left: true, right: false });
    } else {
      EventBus.emit('input:virtual', { left: false, right: true });
    }
  };

  const handleLeftZonePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    activeWalkPointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    PlatformBridge.triggerHapticFeedback(8);
    updateWalkDirectionFromClientX(e.clientX);
  };

  const handleLeftZonePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeWalkPointerId.current !== e.pointerId) return;
    updateWalkDirectionFromClientX(e.clientX);
  };

  const handleLeftZonePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeWalkPointerId.current !== null && activeWalkPointerId.current !== e.pointerId) {
      return;
    }
    activeWalkPointerId.current = null;
    EventBus.emit('input:virtual', { left: false, right: false });
  };

  // Tapping anywhere in the lower-right zone (outside the combat buttons) jumps!
  const handleRightZoneJumpTap = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    PlatformBridge.triggerHapticFeedback(12);
    EventBus.emit('input:virtual', { jumpJustPressed: true });
  };

  const handleActionDown = (
    key: string,
    action:
      | 'attackJustPressed'
      | 'dodgeJustPressed'
      | 'skillJustPressed'
      | 'interactJustPressed',
    e: React.PointerEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    PlatformBridge.triggerHapticFeedback(16);
    setPressedState(key, true);
    EventBus.emit('input:virtual', { [action]: true });
  };

  const handleActionUp = (key: string, e: React.PointerEvent) => {
    e.stopPropagation();
    setPressedState(key, false);
  };

  const showInteractButton = nearSanctuary || Boolean(nearDoorLabel);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none overflow-hidden">
      {/* 1. INVISIBLE LOWER-LEFT WALKING ZONE (Touch left side to walk back, right side to walk forward) */}
      <div
        ref={leftZoneRef}
        onPointerDown={handleLeftZonePointerDown}
        onPointerMove={handleLeftZonePointerMove}
        onPointerUp={handleLeftZonePointerUp}
        onPointerCancel={handleLeftZonePointerUp}
        className="pointer-events-auto absolute left-0 bottom-0 w-1/2 h-[58%] bg-transparent"
        aria-label="Zona de toque invisível para andar para trás ou para frente"
      />

      {/* 2. INVISIBLE LOWER-RIGHT JUMPING ZONE (Tap anywhere in the lower-right area to Jump) */}
      <div
        onPointerDown={handleRightZoneJumpTap}
        className="pointer-events-auto absolute right-0 bottom-0 w-1/2 h-[58%] bg-transparent"
        aria-label="Zona de toque invisível para pular"
      />

      {/* 3. LARGER COMBAT BUTTONS ON THE LOWER-RIGHT (Magia, Esquiva, and Extra-Large Ataque) */}
      <div className="pointer-events-none absolute right-3 sm:right-6 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex items-end gap-2.5 sm:gap-3.5">
        {showInteractButton && (
          <button
            type="button"
            onPointerDown={(e) => handleActionDown('interact', 'interactJustPressed', e)}
            onPointerUp={(e) => handleActionUp('interact', e)}
            onPointerCancel={(e) => handleActionUp('interact', e)}
            onPointerLeave={(e) => handleActionUp('interact', e)}
            className={`pointer-events-auto flex h-13 px-4 items-center justify-center gap-1.5 rounded-full border-2 text-xs font-extrabold text-white transition-all ${
              pressedMap.interact
                ? 'border-[#fbbf24] bg-[#581c87] scale-92 shadow-[0_0_20px_rgba(192,132,252,0.85)]'
                : 'border-[#c084fc] bg-[#2e1065]/90 shadow-lg'
            }`}
          >
            {nearSanctuary ? (
              <>
                <Flame className="w-4 h-4 text-[#fbbf24]" />
                <span>Salvar</span>
              </>
            ) : (
              <>
                <DoorOpen className="w-4 h-4 text-[#fbbf24]" />
                <span>Entrar</span>
              </>
            )}
          </button>
        )}

        {/* Enlarged MAGIA Button */}
        <button
          type="button"
          onPointerDown={(e) => handleActionDown('skill', 'skillJustPressed', e)}
          onPointerUp={(e) => handleActionUp('skill', e)}
          onPointerCancel={(e) => handleActionUp('skill', e)}
          onPointerLeave={(e) => handleActionUp('skill', e)}
          className={`pointer-events-auto flex h-15 w-15 sm:h-17 sm:w-17 flex-col items-center justify-center rounded-full border-2 transition-all ${
            pressedMap.skill
              ? 'border-[#fbbf24] bg-[#6d28d9] text-white scale-92 shadow-[0_0_22px_rgba(192,132,252,0.9)]'
              : 'border-[#c084fc]/85 bg-[#24123d]/85 text-[#f3e8ff] shadow-xl'
          }`}
          aria-label="Habilidade Umbral (Magia)"
        >
          <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#c084fc]" />
          <span className="text-[10px] sm:text-[11px] font-extrabold mt-0.5">Magia</span>
        </button>

        {/* Enlarged ESQUIVA Button */}
        <button
          type="button"
          onPointerDown={(e) => handleActionDown('dodge', 'dodgeJustPressed', e)}
          onPointerUp={(e) => handleActionUp('dodge', e)}
          onPointerCancel={(e) => handleActionUp('dodge', e)}
          onPointerLeave={(e) => handleActionUp('dodge', e)}
          className={`pointer-events-auto flex h-15 w-15 sm:h-17 sm:w-17 flex-col items-center justify-center rounded-full border-2 transition-all ${
            pressedMap.dodge
              ? 'border-[#f3e8ff] bg-[#7c3aed] text-white scale-92 shadow-[0_0_22px_rgba(168,85,247,0.85)]'
              : 'border-[#a855f7]/80 bg-[#1b112c]/85 text-[#e9d5ff] shadow-xl'
          }`}
          aria-label="Esquiva Sombria"
        >
          <Shield className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-[10px] sm:text-[11px] font-extrabold mt-0.5">Esquiva</span>
        </button>

        {/* EXTRA-LARGE PRIMARY ATAQUE Button */}
        <button
          type="button"
          onPointerDown={(e) => handleActionDown('attack', 'attackJustPressed', e)}
          onPointerUp={(e) => handleActionUp('attack', e)}
          onPointerCancel={(e) => handleActionUp('attack', e)}
          onPointerLeave={(e) => handleActionUp('attack', e)}
          className={`pointer-events-auto flex h-20 w-20 sm:h-22 sm:w-22 flex-col items-center justify-center rounded-full border-3 transition-all ${
            pressedMap.attack
              ? 'border-[#fbbf24] bg-[#ef4444] text-white scale-92 shadow-[0_0_28px_rgba(239,68,68,0.95)]'
              : 'border-[#ef4444] bg-[#7f1d1d]/90 text-white shadow-[0_0_20px_rgba(185,28,28,0.65)]'
          }`}
          aria-label="Ataque Principal"
        >
          <Sword className="w-8 h-8 sm:w-9 sm:h-9 text-[#fbbf24]" />
          <span className="text-xs sm:text-sm font-extrabold tracking-wide mt-0.5">
            ATAQUE
          </span>
        </button>
      </div>
    </div>
  );
};
