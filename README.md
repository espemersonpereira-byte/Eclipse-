# ECLIPSE — O Reino das Sombras

Fundação oficial, modular e multiplataforma do jogo **ECLIPSE — O Reino das Sombras**, um Metroidvania 2D gótico medieval de ação e aventura construído com **Phaser 3.90.0**, **React 19**, **TypeScript**, **IndexedDB** (Local-First) e **Supabase** (Autenticação e Salvamento em Nuvem com Row Level Security).

---

## 1. Tecnologias Utilizadas

- **Motor de Jogo**: `phaser@3.90.0` (Renderização HTML5 Canvas com física Arcade e resolução lógica `960x540` HD Pixel Art)
- **Aplicação e Interfaces**: `react@19.0.1` + `typescript@7.0.2` + `tailwindcss@4.3.3`
- **Salvamento Local**: `IndexedDB` nativo (`eclipse_kingdom_of_shadows_db`) com controle de revisão monotônico
- **Autenticação e Salvamento em Nuvem**: `@supabase/supabase-js@2.119.2` com políticas de **Row Level Security (RLS)**
- **PWA Multiplataforma**: `vite-plugin-pwa@2.0.0` configurado para orientação `landscape`, cache offline e instalação em PC, Android e iOS
- **Ponte Nativa**: `PlatformBridge` preparada para futura integração com **Capacitor**

---

## 2. Arquitetura Modular (15 Módulos Independentes)

Cada sistema reside em seu próprio diretório em `src/`:

1. **`src/core/`**: Inicialização do Phaser 3.90.0 (`GameConfig.ts`, `GameEngine.ts`), barramento de eventos tipado (`EventBus.ts`), gerenciador unificado de entradas (`InputManager.ts` para Teclado, Controle USB/Bluetooth e Toque) e ponte de hardware (`PlatformBridge.ts`).
2. **`src/scenes/`**: Cenas do Phaser (`BootScene.ts` com geração de texturas Pixel Art HD e `ValtherionHallScene.ts` com a primeira sala do Castelo de Valtherion).
3. **`src/entities/`**: Protagonista controlável Kaelen Vane (`Player.ts`) e ponto de salvamento interativo Altar da Chama Umbral (`SaveSanctuary.ts`).
4. **`src/combat/`**: Sistema de combate corpo a corpo (`CombatSystem.ts`), cálculo de mitigação de dano, números flutuantes, faíscas de impacto e tremor de câmera.
5. **`src/enemies/`**: Classe base escalável (`EnemyBase.ts`) e o primeiro inimigo funcional com patrulha, detecção e ataque telegrafado (`ShadowSentinel.ts`).
6. **`src/bosses/`**: Registro estruturado de chefes e fases (`BossRegistry.ts`).
7. **`src/world/`**: Registro de regiões, salas, portas e pontos de salvamento (`WorldRegistry.ts`) e construtor arquitetônico gótico com paralaxe e iluminação (`ValtherionRoomBuilder.ts`).
8. **`src/inventory/`**: Catálogo e gerenciamento de armas, armaduras, relíquias e consumíveis (`InventorySystem.ts`).
9. **`src/abilities/`**: Registro de habilidades de travessia e combate (`AbilityRegistry.ts`).
10. **`src/progression/`**: Sistema de experiência, curvas de nível e 5 atributos principais (`ProgressionSystem.ts`).
11. **`src/audio/`**: Sintetizador gótico medieval em Ré Menor Harmônico e efeitos sonoros de combate via Web Audio API (`GothicAudioEngine.ts`).
12. **`src/ui/`**: Interfaces temáticas (`OpeningScreen.tsx`, `MainMenu.tsx`, `AuthModal.tsx`, `CampaignSelect.tsx`, `GameHUD.tsx`, `TouchControls.tsx`, `PauseModal.tsx`, `PWAInstallButton.tsx`).
13. **`src/auth/`**: Cliente Supabase (`supabaseClient.ts`) e serviço real de autenticação (`AuthService.ts`).
14. **`src/localSave/`**: Esquema canônico de campanha (`SaveTypes.ts`) e armazenamento local-first (`IndexedDBSaveStore.ts`).
15. **`src/cloudSave/`**: Sincronização bidirecional com controle de versão, prevenção contra sobrescrita e resolução de conflitos (`CloudSyncService.ts`).

---

## 3. Configuração do Supabase (Autenticação e Banco de Dados)

O projeto nunca expõe chaves secretas (`service_role`) no navegador e não simula autenticação falsa.

### Passo 1: Variáveis de Ambiente
Configure as variáveis públicas no ambiente (ou em um arquivo `.env` local baseado no `.env.example`):

```env
VITE_SUPABASE_URL="https://SEU_PROJETO.supabase.co"
VITE_SUPABASE_ANON_KEY="SUA_CHAVE_PUBLICA_ANON_KEY"
```

### Passo 2: Criação das Tabelas e Row Level Security (RLS)
Abra o **SQL Editor** no painel do seu projeto Supabase e execute o script completo disponível em:

- [`supabase/schema.sql`](./supabase/schema.sql)

Esse script cria as tabelas `public.profiles` e `public.campaign_saves` (com suporte a múltiplos espaços de campanha, atributos, inventário, habilidades, regiões descobertas, chefes derrotados, missões, posição de salvamento, revisão e timestamp) protegidas por políticas estritas de **Row Level Security (`auth.uid() = user_id`)**.

---

## 4. Instruções de Execução

```bash
# 1. Instalar dependências
npm install

# 2. Executar servidor de desenvolvimento (porta 3000)
npm run dev

# 3. Verificar tipagem TypeScript
npm run lint

# 4. Gerar build de produção e Service Worker PWA
npm run build
```
