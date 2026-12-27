# FLIGHT DECK

Cockpit 3D interativo para navegador, construído com Three.js e JavaScript ES Modules. A experiência abre no assento do comandante e apresenta uma cabine comercial estilizada com painel principal, console, manetes, assentos, overhead e displays instrumentais em tempo real.

## Executar

O projeto é estático. Para desenvolvimento local, sirva a raiz com qualquer servidor HTTP estático (por exemplo, a extensão Live Server do VS Code) e abra `index.html`. Os módulos importam Three.js 0.170 do jsDelivr por import map. Não é necessário bundler.

Para GitHub Pages, publique a raiz da branch escolhida nas configurações **Settings → Pages**.

## Controles

- Arraste o mouse para olhar pelo cockpit.
- Use a roda para aproximar ou afastar, dentro de limites seguros.
- Clique em **ENTER COCKPIT** para remover a tela de entrada.
- Clique nos comandos do console central para alternar energia, motores, flaps e trem de pouso. Os displays e indicadores acompanham o estado central da aeronave.

## Organização

- `src/main.js`: inicialização, cena, iluminação e ciclo de renderização.
- `src/cockpit/structure.js`: geometria e materiais do cockpit.
- `src/instruments/displays.js`: telas CanvasTexture atualizadas a partir do estado da aeronave.
- `src/controls/interactions.js`: controles de câmera e comandos clicáveis.
- `styles/main.css`: interface responsiva.

## Escopo

Esta primeira etapa entrega o ambiente visual e controles de estado demonstrativos. Não há dinâmica de voo, navegação real, sistemas elétricos ou lógica de motor simulada. A cena precisa de conexão à internet para carregar o módulo Three.js e as fontes hospedadas externamente.
