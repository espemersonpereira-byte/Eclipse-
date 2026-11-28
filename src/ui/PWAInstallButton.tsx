/**
 * @module UI/PWAInstallButton
 * In-app PWA installation control and offline connectivity banner.
 */

import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from './usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex items-center gap-2 rounded-md border border-[#c89d45]/45 bg-[#161124] px-3.5 py-2 text-xs font-medium text-[#e8e2d5] hover:border-[#c89d45] hover:bg-[#1f1833] transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 text-[#c89d45]" />
        <span>Instalar Jogo (PWA)</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="flex items-center gap-2 rounded-md border border-[#c89d45]/35 bg-[#141020] px-3 py-1.5 text-xs font-medium text-[#d4cbb8] hover:border-[#c89d45] hover:text-white transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 text-[#c89d45]" />
        <span>{isIOS ? 'Instalar no iOS' : 'Instalar App'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#c89d45]/40 bg-[#120e1c] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-base font-bold text-[#e8e2d5]">
                Instalar ECLIPSE no Dispositivo
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-[#a39b8b] hover:text-white"
                aria-label="Fechar guia de instalação"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-[#c7beae] leading-relaxed">
              {isIOS ? (
                <p>
                  1. Toque no botão <strong>Compartilhar</strong> na barra do Safari.<br />
                  2. Selecione <strong>Adicionar à Tela de Início</strong> para jogar em tela cheia horizontal.
                </p>
              ) : (
                <p>
                  Para instalar como aplicativo nativo no computador ou celular, clique no ícone de{' '}
                  <strong>Instalar Aplicativo</strong> na barra de endereços do navegador (Chrome / Edge) ou no menu do navegador em{' '}
                  <strong>Adicionar à tela inicial</strong>.
                </p>
              )}
              <p className="text-xs text-[#9e9482]">
                O jogo funciona offline com salvamento local via IndexedDB e sincroniza automaticamente quando conectado.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-md bg-[#991b1b] py-2.5 text-xs font-semibold text-white hover:bg-[#b91c1c] transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded-md border border-amber-500/40 bg-[#171224]/95 px-3 py-1.5 text-xs font-medium text-amber-200 shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>Modo Offline — Progresso salvo localmente no IndexedDB</span>
    </div>
  );
};
