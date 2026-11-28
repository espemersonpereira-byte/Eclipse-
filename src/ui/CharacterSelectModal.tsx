/**
 * @module UI/CharacterSelectModal
 * Commercial Dark-Fantasy Champions Hall for ECLIPSE — O Reino das Sombras.
 * Presents all 3 playable champions with large high-detail painted portraits,
 * subtle breathing highlight animation, class/specialty, concise story, signature weapon & spell,
 * clear active selection emblem, and tailored mobile + desktop responsive presentation.
 */

import React from 'react';
import { Check, Sparkles, Sword, X } from 'lucide-react';
import {
  CHARACTER_LIST,
  CharacterDefinition,
  PlayableCharacterId,
} from '../progression/CharacterRoster';

interface CharacterSelectModalProps {
  isOpen: boolean;
  selectedCharacterId: PlayableCharacterId;
  onSelectCharacter: (characterId: PlayableCharacterId) => void;
  onStartNewJourneyWithCharacter: (characterId: PlayableCharacterId) => void;
  onClose: () => void;
}

export const CharacterSelectModal: React.FC<CharacterSelectModalProps> = ({
  isOpen,
  selectedCharacterId,
  onSelectCharacter,
  onStartNewJourneyWithCharacter,
  onClose,
}) => {
  if (!isOpen) return null;

  const activeChar: CharacterDefinition =
    CHARACTER_LIST.find((c) => c.id === selectedCharacterId) || CHARACTER_LIST[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040208]/88 backdrop-blur-md p-3 sm:p-6 overflow-hidden">
      <div className="flex max-h-[94dvh] w-full max-w-6xl flex-col rounded-xl border border-[#c89d45]/60 bg-gradient-to-b from-[#110b1d] to-[#090611] text-[#e8e2d5] shadow-[0_28px_80px_rgba(0,0,0,0.95)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#c89d45]/25 px-4 sm:px-6 py-3.5 sm:py-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-[#c89d45]">
              Três Campeões · Estilos e Linhagens Distintas
            </p>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#f7f1e3] truncate">
              Seleção de Personagem
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#171127] text-[#cfc6b6] hover:border-[#c89d45] hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Fechar seleção de personagem"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Champions Showcase Body */}
        <div className="allow-touch-scroll flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          {/* MOBILE VIEW: Crisp 3-Champion Switcher Strip + Large Active Hero Showcase */}
          <div className="md:hidden space-y-3.5">
            <div className="grid grid-cols-3 gap-2">
              {CHARACTER_LIST.map((char) => {
                const isSelected = char.id === selectedCharacterId;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => onSelectCharacter(char.id)}
                    className={`relative flex flex-col items-center rounded-lg border p-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#fbbf24] bg-[#21132e] shadow-[0_0_20px_rgba(200,157,69,0.3)]'
                        : 'border-white/15 bg-[#0d0917] opacity-70'
                    }`}
                  >
                    <div className="relative h-16 w-full overflow-hidden rounded bg-[#06040a]">
                      <img
                        src={char.portraitSrc}
                        alt={char.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                      {isSelected && (
                        <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#991b1b] border border-[#fbbf24] text-white">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <span className="font-display mt-1 text-xs font-bold text-white truncate max-w-full">
                      {char.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Large Featured Active Champion Card on Mobile */}
            <div className="overflow-hidden rounded-xl border border-[#fbbf24]/75 bg-[#120c1f] shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
              <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-[#06040a]">
                <img
                  src={activeChar.portraitSrc}
                  alt={activeChar.name}
                  referrerPolicy="no-referrer"
                  className="eclipse-hero-breathe h-full w-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#120c1f] via-[#120c1f]/20 to-transparent" />
                <div className="absolute top-3 right-3 flex items-center gap-1 rounded-md border border-[#fbbf24]/80 bg-[#7f1d1d]/92 px-2.5 py-1 text-[11px] font-semibold text-[#fef3c7]">
                  <Check className="w-3 h-3 text-[#fbbf24]" />
                  <span>Escolhido</span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  <p className="text-xs font-medium text-[#d8b878]">{activeChar.title}</p>
                  <h3 className="font-display text-xl font-bold text-white">{activeChar.name}</h3>
                  <p className="text-[11px] text-[#cfc6b6] mt-0.5">{activeChar.archetype}</p>
                </div>
              </div>

              <div className="p-3.5 space-y-3">
                <p className="text-xs text-[#d4cbb8] leading-relaxed">
                  {activeChar.combatStyleSummary}
                </p>

                <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5 text-xs font-mono-tabular">
                  <div>
                    <span className="text-[#9c9283] block text-[11px] font-sans">Sangue · Magia</span>
                    <span className="font-semibold text-white">
                      {activeChar.baseHp} HP · {activeChar.baseUmbra} MP
                    </span>
                  </div>
                  <div>
                    <span className="text-[#9c9283] block text-[11px] font-sans">Arma Principal</span>
                    <span className="font-semibold text-[#fde68a] font-sans truncate block">
                      {activeChar.weaponName}
                    </span>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-2.5 text-xs">
                  <span className="font-semibold text-[#c084fc] block">
                    Magia: {activeChar.signatureSkillName}
                  </span>
                  <span className="text-[11px] text-[#b5ab9c]">
                    {activeChar.signatureSkillDescription}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* DESKTOP / TABLET VIEW: 3 Full-Height Majestic Champion Cards Side-by-Side */}
          <div className="hidden md:grid md:grid-cols-3 gap-5">
            {CHARACTER_LIST.map((char) => {
              const isSelected = char.id === selectedCharacterId;
              return (
                <div
                  key={char.id}
                  onClick={() => onSelectCharacter(char.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCharacter(char.id);
                    }
                  }}
                  className={`group flex flex-col justify-between overflow-hidden rounded-xl border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-[#fbbf24] bg-[#181028] shadow-[0_0_34px_rgba(200,157,69,0.24)] scale-[1.01]'
                      : 'border-white/12 bg-[#0d0917]/90 hover:border-[#c89d45]/60 hover:bg-[#130d21]'
                  }`}
                >
                  <div>
                    {/* Tall High-Detail Painted 3:4 Portrait Stage */}
                    <div className="relative h-64 lg:h-72 w-full overflow-hidden bg-[#06040b]">
                      <img
                        src={char.portraitSrc}
                        alt={char.name}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover object-top transition-transform duration-500 ${
                          isSelected
                            ? 'eclipse-hero-breathe'
                            : 'group-hover:scale-[1.03] opacity-90 group-hover:opacity-100'
                        }`}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#181028] via-transparent to-black/25" />

                      {isSelected && (
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-md border border-[#fbbf24]/85 bg-[#7f1d1d]/92 px-2.5 py-1 text-[11px] font-semibold text-[#fef3c7] shadow-lg">
                          <Check className="w-3.5 h-3.5 text-[#fbbf24]" />
                          <span>Selecionado</span>
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <p className="text-xs font-medium text-[#d8b878]">{char.title}</p>
                        <h3 className="font-display text-xl font-bold text-white leading-tight">
                          {char.name}
                        </h3>
                      </div>
                    </div>

                    {/* Class, Weapon & Short Description */}
                    <div className="px-4 pt-3">
                      <p className="text-xs font-semibold text-[#fde68a]">{char.archetype}</p>
                      <p className="mt-1.5 text-xs text-[#cfc6b6] leading-relaxed">
                        {char.combatStyleSummary}
                      </p>
                    </div>
                  </div>

                  {/* Clean Tabular Attributes & Signature Magic */}
                  <div className="mt-4 px-4 pb-4 space-y-2 text-xs">
                    <div className="border-t border-white/10 pt-3 space-y-1.5 font-mono-tabular">
                      <div className="flex justify-between">
                        <span className="text-[#9c9283] font-sans">Sangue / Magia</span>
                        <span className="text-white font-semibold">
                          {char.baseHp} HP · {char.baseUmbra} MP
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9c9283] font-sans">Força / Arcano</span>
                        <span className="text-white font-semibold">
                          FOR {char.startingAttributes.strength} · ARC {char.startingAttributes.arcane}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9c9283] font-sans">Agilidade / Defesa</span>
                        <span className="text-white font-semibold">
                          AGI {char.startingAttributes.agility} · RES {char.startingAttributes.endurance}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-2.5">
                      <span className="text-[11px] font-semibold text-[#c084fc] block">
                        Magia: {char.signatureSkillName}
                      </span>
                      <span className="text-[11px] text-[#a89f91] leading-snug block mt-0.5">
                        {char.weaponName}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#c89d45]/25 bg-[#0a0712] px-4 sm:px-6 py-3.5 shrink-0">
          <div className="hidden sm:flex items-center gap-2.5 text-xs min-w-0">
            <Sparkles className="w-4 h-4 text-[#c89d45] shrink-0" />
            <span className="font-semibold text-white whitespace-nowrap">
              {activeChar.name}
            </span>
            <span className="text-[#6e6659]">·</span>
            <span className="text-[#bfb5a4] truncate max-w-md">
              {activeChar.weaponName}
            </span>
          </div>

          <div className="flex w-full sm:w-auto items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none min-h-[44px] rounded-lg border border-white/15 bg-[#161024] px-4 py-2 text-xs font-semibold text-[#d4cbb8] hover:border-[#c89d45] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Confirmar Seleção
            </button>

            <button
              type="button"
              onClick={() => onStartNewJourneyWithCharacter(activeChar.id)}
              className="flex-1 sm:flex-none min-h-[44px] flex items-center justify-center gap-2 rounded-lg border border-[#fbbf24]/85 bg-gradient-to-r from-[#7f1d1d] to-[#991b1b] px-5 py-2 text-xs font-bold text-white shadow-[0_6px_20px_rgba(153,27,27,0.5)] hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
            >
              <Sword className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
              <span>Jogar com {activeChar.name.split(' ')[0]}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
