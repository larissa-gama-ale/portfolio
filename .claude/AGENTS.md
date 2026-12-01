# Portfólio Larissa Gama Alecrim — guia para agentes

Fonte única de orientação para Claude, Codex e outros desenvolvedores.
`CLAUDE.md` apenas importa este arquivo; edite as regras **aqui**.

Site estático (HTML, CSS e JS puros, sem build, sem npm, sem módulos ES).
Scripts são carregados com `<script defer>` e compartilham variáveis globais.

## Estrutura

```
index.html              Home (único HTML da aplicação na raiz)
home/                   Exclusivo da home
  css/home.css          Hero, globo, terminal de boot, dialogs, botões
  js/app.js             Botões START MISSION / EXPLORE PORTFOLIO, animações GSAP
  js/globe.js           Globo em canvas (depende de land.js)
  js/land.js            Máscara de continentes usada pelo globo (dados)
  vendor/gsap.min.js    GSAP (só a home usa)
portfolio/              Página profissional
  index.html
                        Seções: apresentação (foto), 01 Sobre mim, 02 Competências,
                        03 Trajetória & conquistas, 04 Contato (rodapé compacto)
  css/portfolio.css     Paleta própria + layout das seções
  js/portfolio.js       Decrypt do nome, digitação da função, revelação na rolagem
  assets/images/        larissa.webp — fotografia original 2000×1125 (fundo da apresentação)
shared/                 Somente o que é usado por mais de um módulo
  css/base.css          Fontes, cores (:root), fundo em grade, header, footer,
                        .eyebrow, .role, .cursor, h1 base — home e portfólio
  fonts/                Barlow e IBM Plex Mono (+ licenças) — home, portfólio e jogo
game/                   Jogo Cyber Defense (Phaser), isolado
  index.html            Aberto em <iframe> pela home
  css/                  game.css (base do jogo) + um CSS por missão
  js/core/              Estado, preferências, áudio, cena Phaser, UI e menu
  js/missions/soc/      Missão 02 — Silent Intrusion
  js/missions/network/  Missão 03 — Operation Firewall
  js/missions/blackout/ Missão 04 — Operation Blackout
  js/missions/final/    Missão 05 — The Final Investigation
  vendor/phaser.min.js  Phaser (+ licença)
.claude/launch.json     Servidor local de teste
```

A missão 01 (Phishing Alert) não tem pasta própria: seu estado está em
`js/core/mission.js` e seus diálogos em `js/core/interface.js`, misturados com
código compartilhado (preferências, `AudioManager`, `show()`, `btn()`).
Separá-la exige refatoração; não faça sem autorização.

## Navegação

- Home → jogo: `START MISSION` cria um `<iframe src="./game">` dentro de `#mission-window` (home/js/app.js).
- Jogo → home: `exitGame()` (game/js/core/interface.js) envia `postMessage("blackout:exit")` ao pai; aberto sozinho, vai para `./`.
- Home → portfólio: `EXPLORE PORTFOLIO` navega para `./portfolio` (home/js/app.js).
- Portfólio → home: links `./` (marca e "VOLTAR AO SISTEMA").
- Portfólio → jogo: botões "JOGAR CYBER DEFENSE" (Sobre e rodapé) abrem `./game` na mesma aba; o Sair do jogo volta à home.
- O dialog `#profile-window` em index.html não é mais aberto por nenhum botão (bio antiga mantida como referência).

Rotas públicas: /, /portfolio e /game (sem barra final). /sobre redireciona para /portfolio#sobre.
Redirecionamentos 308 em vercel.json: /inicio, /home e /index.html → /; endereços antigos com .html
(/portfolio/portfolio.html, /portfolio/index.html, /game/index.html etc.) → rota limpa.
As páginas de portfolio/ e game/ usam caminhos `./shared/...`, `./portfolio/...`, `./game/...`:
só funcionam servidas em /portfolio e /game sem barra final (por isso `trailingSlash: false`).

## Convenções de caminhos

- Todos os caminhos são **relativos**. Não use caminhos absolutos (`/...`): o site precisa funcionar em subpasta de hospedagem.
- Em HTML e JS, caminhos se resolvem a partir da **página** (ex.: `home/js/app.js` usa `'./portfolio'` porque roda em `index.html`).
- Em CSS, `url()` se resolve a partir do **próprio arquivo CSS** (ex.: `shared/css/base.css` → `../fonts/`, `game/css/game.css` → `../../shared/fonts/`).
- Ordem de CSS: `shared/css/base.css` sempre antes do CSS do módulo.
- Nomes de arquivo em minúsculas com hífen; prefixo da missão nos arquivos do jogo (`soc-`, `network-`, `blackout-`, `final-`).
- Recurso novo usado por um só módulo fica no módulo; só vai para `shared/` quando outro módulo também usar.

## Cuidados com o jogo (Phaser)

- Não há sprites, imagens ou áudio em arquivo: o cenário é desenhado em código (`js/core/art.js`) e os sons são gerados pelo `AudioManager` (`js/core/mission.js`).
- **A ordem dos `<script defer>` em game/index.html é obrigatória**: os arquivos dependem de globais definidos antes (`officeMap`, `run`, `tones`, `$`, `btn`, `show`...). Ao adicionar um script, respeite essa ordem.
- Se no futuro houver assets carregados pelo Phaser (`this.load.*`), os caminhos serão relativos a `game/index.html`, não ao arquivo JS.
- Não altere mecânicas, diálogos, personagens, pontuação, seleção de missões, progressão, controles nem encerramento sem pedido explícito.
- Links finais do jogo ficam em `finalLinks` (js/missions/final/final-case.js).
- Controles: teclado (WASD/setas) preenche `office.held`; no toque, um joystick invisível em `#world`
  (fim de js/core/interface.js) preenche `office.stick` com a direção unitária. `office.update` usa o
  teclado se houver tecla, senão o stick — mesma velocidade e colisão. Mouse não move o personagem.
  Não há mais botões de seta. `touch-action: none` vale só em `#world` (game.css); a dica
  "ARRASTE NO CENÁRIO" aparece com `(hover: none) and (pointer: coarse)`.

## Preservação

- Não altere identidade visual (cores, fontes, grade), layout, animações nem textos sem pedido explícito.
- **Paleta do projeto inteiro (home, portfólio e jogo)** — grafite `#101217`, cinza azulado `#64748B`, cinza claro `#CBD5E1`, branco `#F5F5F5` e vermelho `#C92B3B`. Não há mais azul/ciano nem laranja decorativos.
  - Vermelho só em detalhes (linhas, indicadores, hover, foco, marca); nunca grandes blocos. Títulos principais em branco.
  - Cinza azulado `#64748B` em linhas, bordas, separadores e ícones. Para texto pequeno use tons mais claros (`#94A3B8` ou `#CBD5E1`): `#64748B` sobre grafite tem só ~3,9:1.
  - Superfícies escuras derivadas do grafite (ex.: `#171a20`, `#1e222a`, `#2a303a` para linhas). Não use azul-marinho.
- Home (shared/css/base.css): `--bg #101217`, `--line #2a303a`, `--slate #b8c3d1` (destaque claro, antigo ciano), `--accent #c92b3b`, `--muted #bec8d6`. Globo e glitch do nome definem cores direto no JS (home/js/globe.js, app.js).
- Portfólio: `--gray #94a3b8` (texto secundário), `--dim #64748b` (detalhes), `--text #cbd5e1`, `--line #2a303a`. portfolio.css redefine `--slate` → branco.
- Jogo (game/css/game.css): `--slate #a0adbe` (destaque de interface, antigo ciano), `--accent #c92b3b` (bordas, foco, números grandes), `--accent-text #e8606b` (vermelho legível em texto pequeno). O cenário Phaser (art.js, salas) também usa a rampa grafite/cinza azulado.
- Cores funcionais que NÃO seguem a paleta (não trocar): `--green #50e3a4` e LEDs teal = sucesso/online; âmbar `#f5c76a`/`#e1b875` (network.css) = "suspeito"; `--threat #f16d7a` = ameaça.
- Personagens mantêm cores próprias (roupa, pele, cabelo): `officeMap.staff` e `makePerson` em art.js, analista em office.js. Madeira, envelope e objetos do cenário também.
- Ao alterar CSS/JS, aumente o `?v=N` nos links do HTML correspondente (cache).
- O portfólio não usa GSAP (está em home/vendor); as animações são CSS + IntersectionObserver. Para usar GSAP no portfólio, mova-o antes para shared/.
- Conteúdo do portfólio: use só fatos confirmados pela Larissa (currículo/LinkedIn). Sem níveis de proficiência; cursos em andamento nunca aparecem como concluídos; o projeto Junta.ai é colaborativo, não emprego formal. E-mail público: larissa.gama.ale@gmail.com. Nunca exibir endereço, telefone ou data de nascimento.
- Primeira seção do portfólio: altura = tela útil (`100svh` menos o cabeçalho, com limites); a foto fica contida nela. As demais seções crescem com o conteúdo.
- Os links de CSS/JS do portfólio têm `?v=N` para evitar cache antigo; aumente o número ao alterar esses arquivos.
- Respeite `prefers-reduced-motion` em toda animação nova.
- Não instale bibliotecas nem introduza build/npm sem autorização.

## Colaboração entre agentes

1. Examine o estado atual dos arquivos antes de editar; não presuma que estão como na sessão anterior.
2. Não sobrescreva trabalho recente do outro agente; mudanças pequenas e localizadas.
3. Não editem os mesmos arquivos ao mesmo tempo sem coordenação.
4. Fique no escopo pedido; refatorações extensas só com autorização.
5. O projeto **não usa Git**: antes de mudanças grandes, faça uma cópia de segurança fora da pasta do projeto. Não inicialize nem publique repositório sem autorização.
6. Registre neste arquivo decisões de arquitetura que mudem estrutura ou convenções.

## Executar e testar

Para testar as rotas públicas e os redirecionamentos de vercel.json, use o servidor local da Vercel:

```bash
npx vercel dev --listen 127.0.0.1:5173
```

Depois acesse http://localhost:5173/. Python não está instalado nesta máquina.

Checklist mínimo após mudanças:
- Home: globo desenha, animação de boot roda, START MISSION abre o jogo, EXPLORE PORTFOLIO abre o portfólio.
- Portfólio: estilos e fontes carregam, decrypt no hover do nome, links de volta funcionam.
- Jogo: carrega sem erros no console, menu de missões abre, botão Sair volta para a home.
- Console sem erros e nenhuma requisição 404.
- Testar em 1280px, ~800px e 375px.
