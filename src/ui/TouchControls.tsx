/**
 * @module UI/TouchControls
 * Responsive Dark-Fantasy Mobile Controls for ECLIPSE — O Reino das Sombras:
 * - Left side: Ergonomic visible Left / Right movement pad with continuous thumb-slide tracking
 *   (slide thumb smoothly between Left and Right without lifting!) + safe pointer release cleanup.
 * - Right side: Dedicated, prominent, clearly visible PULO button (double-jump ready),
 *   extra-large primary ATAQUE button, ESQUIVA, MAGIA, and contextual Salvar / Entrar button.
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
  const dpadRef = useRef<HTMLDivElement | null>(null);

  // Guarantee virtual walk state never gets stuck on hide, unmount, or window blur
  useEffect(() => {
    const clearWalk = () => {
      activeWalkPointerId.current = null;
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

  const resolveWalkDirection = (clientX: number): 'left' | 'right' => {
    const rect = dpadRef.current?.getBoundingClientRect();
    if (!rect) return 'right';
    const center = rect.left + rect.width * 0.5;
    return clientX < center ? 'left' : 'right';
  };

  const handleDpadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    activeWalkPointerId.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic touch events
    }
    const dir = resolveWalkDirection(e.clientX);
    setWalkDir(dir);
    PlatformBridge.triggerHapticFeedback(8);
    EventBus.emit('input:virtual', {
      left: dir === 'left',
      right: dir === 'right',
    });
  };

  const handleDpadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeWalkPointerId.current !== e.pointerId) return;
    const dir = resolveWalkDirection(e.clientX);
    if (dir !== walkDir) {
      setWalkDir(dir);
      EventBus.emit('input:virtual', {
        left: dir === 'left',
        right: dir === 'right',
      });
    }
  };

  const handleDpadPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeWalkPointerId.current !== null && activeWalkPointerId.current !== e.pointerId) {
      return;
    }
    activeWalkPointerId.current = null;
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
      {/* ==================== LEFT SIDE: TACTILE DARK-GOTHIC DIRECTIONAL PAD ==================== */}
      <div className="pointer-events-none absolute left-3 sm:left-6 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-30 flex items-end">
        <div
          ref={dpadRef}
          onPointerDown={handleDpadPointerDown}
          onPointerMove={handleDpadPointerMove}
          onPointerUp={handleDpadPointerUp}
          onPointerCancel={handleDpadPointerUp}
          onLostPointerCapture={handleDpadPointerUp}
          className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-[#c89d45]/35 bg-[#0b0714]/55 p-1.5 backdrop-blur-xs shadow-[0_10px_28px_rgba(0,0,0,0.6)] touch-none"
          aria-label="Controles de movimento esquerda e direita"
        >
          <div
            className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-xl border transition-all duration-100 ${
              walkDir === 'left'
                ? 'border-[#fbbf24] bg-[#2a193f]/95 text-[#fde68a] scale-95 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                : 'border-[#c89d45]/45 bg-[#130d21]/82 text-[#e8dec8]'
            }`}
          >
            <ChevronLeft className="h-7 w-7 sm:h-8 sm:w-8" />
          </div>

          <div
            className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-xl border transition-all duration-100 ${
              walkDir === 'right'
                ? 'border-[#fbbf24] bg-[#2a193f]/95 text-[#fde68a] scale-95 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                : 'border-[#c89d45]/45 bg-[#130d21]/82 text-[#e8dec8]'
            }`}
          >
            <ChevronRight className="h-7 w-7 sm:h-8 sm:w-8" />
          </div>
        </div>
      </div>

      {/* ==================== RIGHT SIDE: DEDICATED JUMP + COMBAT CLUSTER ==================== */}
      <div className="pointer-events-none absolute right-3 sm:right-6 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-30 flex flex-col items-end gap-2 sm:gap-2.5">
        {/* Upper Secondary Row: Contextual Salvar/Entrar + Magia + Esquiva */}
        <div className="flex items-center gap-2 sm:gap-2.5 pr-1">
          {showInteractButton && (
            <button
              type="button"
              onPointerDown={(e) => handleActionDown('interact', 'interactJustPressed', e)}
              onPointerUp={(e) => handleActionUp('interact', e)}
              onPointerCancel={(e) => handleActionUp('interact', e)}
              onPointerLeave={(e) => handleActionUp('interact', e)}
              className={`pointer-events-auto flex h-12 px-3.5 items-center justify-center gap-1.5 rounded-full border-2 text-xs font-extrabold text-white transition-all touch-none ${
                pressedMap.interact
                  ? 'border-[#fbbf24] bg-[#581c87] scale-92 shadow-[0_0_20px_rgba(192,132,252,0.85)]'
                  : 'border-[#c084fc] bg-[#241047]/90 shadow-lg'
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

          {/* MAGIA Button */}
          <button
            type="button"
            onPointerDown={(e) => handleActionDown('skill', 'skillJustPressed', e)}
            onPointerUp={(e) => handleActionUp('skill', e)}
            onPointerCancel={(e) => handleActionUp('skill', e)}
            onPointerLeave={(e) => handleActionUp('skill', e)}
            className={`pointer-events-auto flex h-13 w-13 sm:h-15 sm:w-15 flex-col items-center justify-center rounded-full border-2 transition-all touch-none ${
              pressedMap.skill
                ? 'border-[#fbbf24] bg-[#6d28d9] text-white scale-92 shadow-[0_0_22px_rgba(192,132,252,0.9)]'
                : 'border-[#c084fc]/85 bg-[#201038]/85 text-[#f3e8ff] shadow-xl'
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
            className={`pointer-events-auto flex h-13 w-13 sm:h-15 sm:w-15 flex-col items-center justify-center rounded-full border-2 transition-all touch-none ${
              pressedMap.dodge
                ? 'border-[#f3e8ff] bg-[#4338ca] text-white scale-92 shadow-[0_0_22px_rgba(129,140,248,0.85)]'
                : 'border-[#818cf8]/80 bg-[#151230]/85 text-[#e0e7ff] shadow-xl'
            }`}
            aria-label="Esquiva Sombria"
          >
            <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-[#a5b4fc]" />
            <span className="text-[9px] sm:text-[10px] font-extrabold mt-0.5 leading-none">
              Esquiva
            </span>
          </button>
        </div>

        {/* Lower Primary Row: Dedicated Visible PULO Button + Extra-Large ATAQUE Button */}
        <div className="flex items-end gap-2.5 sm:gap-3.5">
          {/* DEDICATED VISIBLE PULO BUTTON (Supports instant single & double jump) */}
          <button
            type="button"
            onPointerDown={(e) => handleActionDown('jump', 'jumpJustPressed', e)}
            onPointerUp={(e) => handleActionUp('jump', e)}
            onPointerCancel={(e) => handleActionUp('jump', e)}
            onPointerLeave={(e) => handleActionUp('jump', e)}
            className={`pointer-events-auto flex h-16 w-16 sm:h-18 sm:w-18 flex-col items-center justify-center rounded-full border-2 transition-all touch-none ${
              pressedMap.jump
                ? 'border-[#fef08a] bg-[#047857] text-white scale-92 shadow-[0_0_24px_rgba(52,211,153,0.9)]'
                : 'border-[#fbbf24]/90 bg-gradient-to-b from-[#163832]/92 to-[#0b1f1e]/92 text-[#fef3c7] shadow-[0_0_18px_rgba(16,185,129,0.38)]'
            }`}
            aria-label="Pular e Pulo Duplo"
          >
            <ArrowUp className="h-6 w-6 sm:h-7 sm:w-7 text-[#fde047] stroke-[2.6]" />
            <span className="text-[10px] sm:text-[11px] font-extrabold tracking-wider leading-none mt-0.5">
              PULO
            </span>
          </button>

          {/* EXTRA-LARGE PRIMARY ATAQUE BUTTON */}
          <button
            type="button"
            onPointerDown={(e) => handleActionDown('attack', 'attackJustPressed', e)}
            onPointerUp={(e) => handleActionUp('attack', e)}
            onPointerCancel={(e) => handleActionUp('attack', e)}
            onPointerLeave={(e) => handleActionUp('attack', e)}
            className={`pointer-events-auto flex h-18 w-18 sm:h-21 sm:w-21 flex-col items-center justify-center rounded-full border-3 transition-all touch-none ${
              pressedMap.attack
                ? 'border-[#fbbf24] bg-[#ef4444] text-white scale-92 shadow-[0_0_28px_rgba(239,68,68,0.95)]'
                : 'border-[#ef4444] bg-gradient-to-b from-[#991b1b]/95 to-[#5c1116]/95 text-white shadow-[0_0_22px_rgba(185,28,28,0.68)]'
            }`}
            aria-label="Ataque Principal"
          >
            <Sword className="h-7 w-7 sm:h-8 sm:w-8 text-[#fbbf24]" />
            <span className="text-[11px] sm:text-xs font-extrabold tracking-wide leading-none mt-0.5">
              ATAQUE
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
