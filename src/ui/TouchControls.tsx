/**
 * @module UI/TouchControls
 * Responsive Dark-Fantasy Mobile Screen-Zone & Button Controls for ECLIPSE — O Reino das Sombras:
 * - Lower-Left Screen Zone: Touch anywhere in the lower-left corner of the screen (or slide thumb
 *   left/right) to walk backward (left) or forward (right), with visual < / > directional feedback.
 * - Lower-Right Screen Zone (Above Combat Buttons): Touch anywhere in the lower-right area above
 *   the Attack, Dodge, and Magic buttons (or on the PULO button) to Jump and Double-Jump.
 * - Bottom-Right Combat Row: Dedicated Magia, Esquiva, and Ataque buttons (plus contextual Salvar/Entrar).
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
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
  const [walkDir, setWalkDir] = useState<'left' | 'right' | null>(null);
  const activeWalkPointerId = useRef<number | null>(null);
  const dragAnchorX = useRef<number | null>(null);
  const leftZoneRef = useRef<HTMLDivElement | null>(null);
  const dpadVisualRef = useRef<HTMLDivElement | null>(null);

  // Guarantee virtual walk state never gets stuck on hide, unmount, or window blur
  useEffect(() => {
    const clearWalk = () => {
      activeWalkPointerId.current = null;
      dragAnchorX.current = null;
      setWalkDir(null);
      setPressedMap({});
      EventBus.emit('input:virtual', { left: false, right: false });
    };

    if (!visible) {
      clearWalk();
      return;
    }

    const onVisibilityChange = () => {
      if (document.hidden) clearWalk();
    };

    window.addEventListener('blur', clearWalk);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('blur', clearWalk);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      clearWalk();
    };
  }, [visible]);

  if (!visible) return null;

  const setPressedState = (key: string, isDown: boolean) => {
    setPressedMap((prev) => (prev[key] === isDown ? prev : { ...prev, [key]: isDown }));
  };

  /**
   * Resolves initial left/right direction when touching anywhere in the lower-left corner:
   * - If the touch is inside the visual D-pad box, split at the D-pad center.
   * - Otherwise split at the center of the lower-left touch zone so left half = backward, right half = forward.
   */
  const resolveInitialWalkDirection = (clientX: number, clientY: number): 'left' | 'right' => {
    const dpadRect = dpadVisualRef.current?.getBoundingClientRect();
    if (
      dpadRect &&
      clientX >= dpadRect.left - 18 &&
      clientX <= dpadRect.right + 18 &&
      clientY >= dpadRect.top - 24
    ) {
      const dpadCenter = dpadRect.left + dpadRect.width * 0.5;
      return clientX < dpadCenter ? 'left' : 'right';
    }

    const zoneRect = leftZoneRef.current?.getBoundingClientRect();
    if (!zoneRect) return 'right';
    const zoneDivider = zoneRect.left + zoneRect.width * 0.44;
    return clientX < zoneDivider ? 'left' : 'right';
  };

  const handleLeftZonePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    activeWalkPointerId.current = e.pointerId;
    dragAnchorX.current = e.clientX;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic touch events
    }
    const dir = resolveInitialWalkDirection(e.clientX, e.clientY);
    setWalkDir(dir);
    PlatformBridge.triggerHapticFeedback(8);
    EventBus.emit('input:virtual', {
      left: dir === 'left',
      right: dir === 'right',
    });
  };

  const handleLeftZonePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeWalkPointerId.current !== e.pointerId) return;

    let nextDir: 'left' | 'right' = walkDir || resolveInitialWalkDirection(e.clientX, e.clientY);
    const anchor = dragAnchorX.current;

    if (anchor !== null) {
      const dx = e.clientX - anchor;
      if (dx <= -16) {
        nextDir = 'left';
        dragAnchorX.current = e.clientX;
      } else if (dx >= 16) {
        nextDir = 'right';
        dragAnchorX.current = e.clientX;
      } else {
        nextDir = resolveInitialWalkDirection(e.clientX, e.clientY);
      }
    } else {
      nextDir = resolveInitialWalkDirection(e.clientX, e.clientY);
    }

    if (nextDir !== walkDir) {
      setWalkDir(nextDir);
      EventBus.emit('input:virtual', {
        left: nextDir === 'left',
        right: nextDir === 'right',
      });
    }
  };

  const handleLeftZonePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeWalkPointerId.current !== null && activeWalkPointerId.current !== e.pointerId) {
      return;
    }
    activeWalkPointerId.current = null;
    dragAnchorX.current = null;
    setWalkDir(null);
    EventBus.emit('input:virtual', { left: false, right: false });
  };

  const handleActionDown = (
    key: string,
    action:
      | 'jumpJustPressed'
      | 'attackJustPressed'
      | 'dodgeJustPressed'
      | 'skillJustPressed'
      | 'interactJustPressed',
    e: React.PointerEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    PlatformBridge.triggerHapticFeedback(action === 'attackJustPressed' ? 16 : 12);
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
      {/* ==================== LOWER-LEFT SCREEN ZONE: TOUCH ANYWHERE TO MOVE BACKWARD / FORWARD ==================== */}
      <div
        ref={leftZoneRef}
        onPointerDown={handleLeftZonePointerDown}
        onPointerMove={handleLeftZonePointerMove}
        onPointerUp={handleLeftZonePointerUp}
        onPointerCancel={handleLeftZonePointerUp}
        onLostPointerCapture={handleLeftZonePointerUp}
        className="pointer-events-auto absolute left-0 bottom-0 z-20 h-[56%] w-[48%] touch-none flex flex-col justify-end items-start pl-3 sm:pl-6 pb-[max(0.85rem,env(safe-area-inset-bottom))]"
        aria-label="Área de toque no canto esquerdo inferior para andar para trás e para frente"
      >
        {/* Subtle touch-anywhere zone hint & visual directional pad */}
        <div
          ref={dpadVisualRef}
          className="flex items-center gap-2 rounded-2xl border border-[#c89d45]/35 bg-[#0b0714]/55 p-1.5 backdrop-blur-xs shadow-[0_10px_28px_rgba(0,0,0,0.6)]"
        >
          <div
            className={`flex h-13 w-14 sm:h-15 sm:w-16 items-center justify-center rounded-xl border transition-all duration-100 ${
              walkDir === 'left'
                ? 'border-[#fbbf24] bg-[#2a193f]/95 text-[#fde68a] scale-95 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                : 'border-[#c89d45]/45 bg-[#130d21]/82 text-[#e8dec8]'
            }`}
          >
            <ChevronLeft className="h-7 w-7 sm:h-8 sm:w-8" />
          </div>

          <div
            className={`flex h-13 w-14 sm:h-15 sm:w-16 items-center justify-center rounded-xl border transition-all duration-100 ${
              walkDir === 'right'
                ? 'border-[#fbbf24] bg-[#2a193f]/95 text-[#fde68a] scale-95 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                : 'border-[#c89d45]/45 bg-[#130d21]/82 text-[#e8dec8]'
            }`}
          >
            <ChevronRight className="h-7 w-7 sm:h-8 sm:w-8" />
          </div>
        </div>
      </div>

      {/* ==================== LOWER-RIGHT JUMP ZONE: ABOVE ATTACK, DODGE & MAGIC BUTTONS ==================== */}
      <div
        onPointerDown={(e) => handleActionDown('jump', 'jumpJustPressed', e)}
        onPointerUp={(e) => handleActionUp('jump', e)}
        onPointerCancel={(e) => handleActionUp('jump', e)}
        onPointerLeave={(e) => handleActionUp('jump', e)}
        className="pointer-events-auto absolute right-0 bottom-[6.1rem] sm:bottom-[7.1rem] z-25 h-[42%] w-[48%] touch-none flex flex-col justify-end items-end pr-3 sm:pr-6 pb-2"
        aria-label="Área de pulo e pulo duplo no lado inferior direito acima dos botões de ataque, esquiva e magia"
      >
        {/* Contextual Salvar / Entrar button floats cleanly above the Pulo indicator when near Altar or Portal */}
        {showInteractButton && (
          <button
            type="button"
            onPointerDown={(e) => handleActionDown('interact', 'interactJustPressed', e)}
            onPointerUp={(e) => handleActionUp('interact', e)}
            onPointerCancel={(e) => handleActionUp('interact', e)}
            onPointerLeave={(e) => handleActionUp('interact', e)}
            className={`pointer-events-auto mb-2.5 flex h-11 px-4 items-center justify-center gap-1.5 rounded-full border-2 text-xs font-extrabold text-white transition-all touch-none ${
              pressedMap.interact
                ? 'border-[#fbbf24] bg-[#581c87] scale-92 shadow-[0_0_20px_rgba(192,132,252,0.85)]'
                : 'border-[#c084fc] bg-[#241047]/92 shadow-lg'
            }`}
            aria-label={nearSanctuary ? 'Salvar no Altar' : 'Entrar no Portal'}
          >
            {nearSanctuary ? (
              <>
                <Flame className="h-4 w-4 text-[#fbbf24]" />
                <span>Salvar</span>
              </>
            ) : (
              <>
                <DoorOpen className="h-4 w-4 text-[#fbbf24]" />
                <span>Entrar</span>
              </>
            )}
          </button>
        )}

        {/* Visible Jump Indicator / Button positioned directly above the Attack, Dodge, and Magic buttons */}
        <div
          className={`flex h-13 px-5 sm:h-14 sm:px-6 items-center justify-center gap-2 rounded-2xl border-2 transition-all ${
            pressedMap.jump
              ? 'border-[#fef08a] bg-[#047857]/90 text-white scale-95 shadow-[0_0_24px_rgba(52,211,153,0.9)]'
              : 'border-[#fbbf24]/75 bg-gradient-to-b from-[#163832]/75 to-[#0b1f1e]/80 text-[#fef3c7] shadow-[0_0_18px_rgba(16,185,129,0.32)]'
          }`}
        >
          <ArrowUp className="h-5 w-5 sm:h-6 sm:w-6 text-[#fde047] stroke-[2.6]" />
          <span className="text-[11px] sm:text-xs font-extrabold tracking-wider uppercase leading-none">
            PULO
          </span>
        </div>
      </div>

      {/* ==================== BOTTOM-RIGHT ROW: MAGIA, ESQUIVA & ATAQUE BUTTONS ==================== */}
      <div className="pointer-events-none absolute right-3 sm:right-6 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-30 flex items-end gap-2.5 sm:gap-3">
        {/* MAGIA Button */}
        <button
          type="button"
          onPointerDown={(e) => handleActionDown('skill', 'skillJustPressed', e)}
          onPointerUp={(e) => handleActionUp('skill', e)}
          onPointerCancel={(e) => handleActionUp('skill', e)}
          onPointerLeave={(e) => handleActionUp('skill', e)}
          className={`pointer-events-auto flex h-14 w-14 sm:h-16 sm:w-16 flex-col items-center justify-center rounded-full border-2 transition-all touch-none ${
            pressedMap.skill
              ? 'border-[#fbbf24] bg-[#6d28d9] text-white scale-92 shadow-[0_0_22px_rgba(192,132,252,0.9)]'
              : 'border-[#c084fc]/85 bg-[#201038]/88 text-[#f3e8ff] shadow-xl'
          }`}
          aria-label="Habilidade Umbral (Magia)"
        >
          <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-[#c084fc]" />
          <span className="text-[9px] sm:text-[10px] font-extrabold mt-0.5 leading-none">
            Magia
          </span>
        </button>

        {/* ESQUIVA Button */}
        <button
          type="button"
          onPointerDown={(e) => handleActionDown('dodge', 'dodgeJustPressed', e)}
          onPointerUp={(e) => handleActionUp('dodge', e)}
          onPointerCancel={(e) => handleActionUp('dodge', e)}
          onPointerLeave={(e) => handleActionUp('dodge', e)}
          className={`pointer-events-auto flex h-14 w-14 sm:h-16 sm:w-16 flex-col items-center justify-center rounded-full border-2 transition-all touch-none ${
            pressedMap.dodge
              ? 'border-[#f3e8ff] bg-[#4338ca] text-white scale-92 shadow-[0_0_22px_rgba(129,140,248,0.85)]'
              : 'border-[#818cf8]/80 bg-[#151230]/88 text-[#e0e7ff] shadow-xl'
          }`}
          aria-label="Esquiva Sombria"
        >
          <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-[#a5b4fc]" />
          <span className="text-[9px] sm:text-[10px] font-extrabold mt-0.5 leading-none">
            Esquiva
          </span>
        </button>

        {/* EXTRA-LARGE PRIMARY ATAQUE BUTTON */}
        <button
          type="button"
          onPointerDown={(e) => handleActionDown('attack', 'attackJustPressed', e)}
          onPointerUp={(e) => handleActionUp('attack', e)}
          onPointerCancel={(e) => handleActionUp('attack', e)}
          onPointerLeave={(e) => handleActionUp('attack', e)}
          className={`pointer-events-auto flex h-17 w-17 sm:h-20 sm:w-20 flex-col items-center justify-center rounded-full border-3 transition-all touch-none ${
            pressedMap.attack
              ? 'border-[#fbbf24] bg-[#ef4444] text-white scale-92 shadow-[0_0_28px_rgba(239,68,68,0.95)]'
              : 'border-[#ef4444] bg-gradient-to-b from-[#991b1b]/95 to-[#5c1116]/95 text-white shadow-[0_0_22px_rgba(185,28,28,0.68)]'
          }`}
          aria-label="Ataque Principal"
        >
          <Sword className="h-6 w-6 sm:h-7 sm:w-7 text-[#fbbf24]" />
          <span className="text-[10px] sm:text-xs font-extrabold tracking-wide leading-none mt-0.5">
            ATAQUE
          </span>
        </button>
      </div>
    </div>
  );
};
