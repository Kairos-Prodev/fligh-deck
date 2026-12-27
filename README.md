# FLIGHT DECK — Boeing 737-800 NG

Cockpit tridimensional para navegador baseado no Boeing 737-800 NG do FlightGear. A cena usa malhas e texturas reais de cockpit com displays CanvasTexture, iluminação em tempo real, sombras suaves e pós-processamento Three.js.

## Abrir o projeto

Sirva a raiz por HTTP local (por exemplo, Live Server no VS Code) ou publique a branch `main` pela opção **Settings → Pages** do GitHub. Three.js 0.170 e os módulos de renderização são carregados pelo jsDelivr; o cockpit e suas texturas ficam no próprio repositório em `assets/models/b737/`.

## Controles

- Arraste o mouse para olhar ao redor a partir do assento do comandante. A posição da câmera permanece fixa dentro dos limites do cockpit.
- Use a roda do mouse para ajustar o campo de visão.
- Clique nos comandos físicos de motor, flaps e trem de pouso para alternar os estados demonstrativos. As leituras e os displays são atualizados pelo estado central em `src/main.js`.

## Estrutura

- `src/main.js`: cena, iluminação, pós-processamento e ciclo de renderização.
- `src/cockpit/flightgear.js`: leitor AC3D e montagem do modelo 737.
- `src/cockpit/structure.js`: ponto de entrada da estrutura física.
- `src/instruments/displays.js`: instrumentos dinâmicos.
- `src/controls/interactions.js`: olhar com mouse e comandos interativos.
- `assets/models/b737/`: modelo e texturas FlightGear; ver `ASSET-CREDITS.md`.

## Escopo e licença

O ambiente visual e os controles de cockpit estão implementados. A indicação dos motores, flaps e trem ainda é estado de demonstração, sem simulação física ou sistemas aeronáuticos completos.

O cockpit derivado do FlightGear e a distribuição combinada deste projeto seguem a GNU GPL versão 2. A licença está em `COPYING`. As fontes originais e créditos estão em `ASSET-CREDITS.md`.
