# Silabando - Vamos aprender a ler.

# Análise do Sistema "Silabando" - Portal de Alfabetização

## Visão Geral

O **Silabando** é uma plataforma educativa interativa de alfabetização em português, composta por **6 módulos de atividades** integrados por um **sistema centralizado de gerenciamento de estado** (localStorage) e um **banco de palavras pedagógico** estruturado em 3 níveis de complexidade.

---

## Arquitetura do Sistema

### 1. **Ponto de Entrada: `index.html` (Menu Principal)**
- Dashboard central com 6 cards de atividades
- Seletor de avatar (6 opções) e campo de nome do jogador
- Placar da rodada com barras de progresso e "pílulas" de status por módulo
- Metas configuráveis por módulo (salvas no localStorage)
- Persistência de progresso entre sessões

### 2. **Banco de Dados Central: `banco-palavras.js`**
Contém **360 palavras** organizadas em 3 níveis pedagógicos:

| Nível | Critério | Qtd | Exemplos |
|-------|----------|-----|----------|
| **1 - Base Canônica** | Sílabas simples CV (consoante-vogal) | 120 | bola, pato, pipoca, macaco |
| **2 - Sílabas Complexas** | CVC, CCV, dígrafos, acentos, encontros consonantais | 120 | borboleta, robô, cachorro, livro |
| **3 - Irregularidades** | H mudo, S/Z, X/CH, G/J, cedilha | 120 | hipopótamo, girafa, xícara, janeiro |

**Funções exportadas:**
- `obterPalavrasPorNivel(nivel)` - filtra palavras
- `obterDistratoresPorNivel(nivel)` - sílabas/letras distratoras por nível
- `obterDicionarioPalavras(nivel)` - lookup O(1) por palavra
- `adicionarPalavrasAoBanco([...])` - expansão dinâmica validada

---

## Os 6 Módulos de Atividades

### 🧩 **Módulo 1: Montar Palavras** (`silabas.html`)
**Objetivo:** Organizar sílabas embaralhadas para formar a palavra da imagem.

**Mecânica:**
- Exibe emoji da palavra + slots vazios (um por sílaba)
- Banco de sílabas com alvo + 1-2 distratoras do nível ativo
- Drag-and-drop / clique para mover sílabas banco↔slots
- Botão "Conferir" valida palavra formada
- **3 tentativas** (corações); ao errar: shake + som erro; zera slots
- Após 3 erros: mostra palavra correta + áudio
- **Meta:** 5/10/15/20 acertos → foguete sobe → tela vitória

**Recursos:** Web Speech API (fala palavra/sílabas), AudioContext (sons), Canvas Confetti, DragDropTouch (mobile)

---

### 🔤 **Módulo 2: Letra Inicial** (`letra-inicial.html`)
**Objetivo:** Identificar a letra inicial da palavra ilustrada.

**Mecânica:**
- Exibe emoji grande + slot "?" para letra
- 4 opções de letras (1 correta + 3 distratoras do alfabeto)
- Clique ou drag-and-drop na letra → valida imediato
- Acerta: confetti + som sucesso + revela palavra com inicial destacada
- Erra: marca letra errada (vermelha), -1 coração, shake
- 3 tentativas; após esgotar: revela correta
- **Meta:** 10 acertos (padrão)

---

### 🔡 **Módulo 3: Completar Letras** (`completar-letras.html`)
**Objetivo:** Preencher letras omitidas da palavra.

**Mecânica:**
- 3 **modalidades** de omissão (selecionadas no início):
  1. **Vogais** - oculta apenas A,E,I,O,U
  2. **Consoantes** - oculta apenas consoantes
  3. **Misto** - oculta aleatoriamente (2-3 letras)
- Teclado A-Z na tela (letras não permitidas no modo desabilitadas)
- Navegação por teclado físico + clique/touch
- Enter/Backspace para confirmar/apagar
- Botão "Conferir" valida todas as lacunas
- Feedback visual: verde (certo), vermelho (errado), pulsante (ativo)
- 3 tentativas; mostra palavra correta ao final

---

### 🔎 **Módulo 4: Caça-sílabas** (`caca-silabas.html`)
**Objetivo:** Encontrar todas as ocorrências de uma sílaba-alvo num quadro de sílabas embaralhadas.

**Mecânica:**
- 4 níveis de dificuldade configuráveis: Nível 1 (3×3, 3 alvos, sílabas canônicas), Nível 2 (4×3, 4 alvos, sílabas complexas), Nível 3 (4×4, 5 alvos, irregularidades), Revisão Geral (4×3, misto)
- Exibe sílaba-alvo em destaque + palavra de referência com emoji + áudio
- Grade de sílabas (alvos + distratoras); distratoras incluem pares de confusão ortográfica (ex: xa/cha, ge/je, sa/za) e sílabas com mesma inicial/vogal
- Clique/touch nas sílabas alvo → feedback imediato (som + visual); erro: -1 coração (3 vidas), shake, volta ao estado default
- Botão "Dica" destaca uma sílaba alvo restante + áudio
- Ao encontrar todas: confetti + pontua + foguete avança
- **Meta:** 5/10/15/20 quadros completos

**Recursos:** Web Speech API (fala sílaba/palavra), AudioContext (sons), Canvas Confetti, 4 níveis pedagógicos com distratores inteligentes baseados em pares de confusão

---

### 📝 **Módulo 5: Formar Frases** (`frases.html`)
**Objetivo:** Ordenar palavras para formar frase que descreve a cena.

**Mecânica:**
- 18 cenas pré-definidas (emoji + frase alvo + 2 distratoras)
- Ex: `🐱🥛` → ["O", "gato", "bebe", "leite."] + distractors ["come", "bola"]
- Slots numerados (1 por palavra) + banco embaralhado
- Drag-and-drop / clique para montar frase
- Botão "Conferir Frase" fala frase formada + valida
- 3 tentativas; palavras certas travam, erradas voltam ao banco
- **Meta:** 5 frases

---

### 📋 **Módulo 6: Quadro de Palavras** (`quadro-silabas.html`)
**Objetivo:** Completar **5 palavras simultâneas** num quadro.

**Mecânica:**
- Grade 5 linhas × N colunas (1 coluna imagem + 1 por sílaba)
- Cada linha: emoji + botão áudio + slots das sílabas
- Banco inferior com **todas sílabas das 5 palavras + 4 distratoras**
- Seleção de linha ativa (clique ou auto ao preencher)
- Drag-and-drop banco→slot, slot→banco, ou entre slots
- "Conferir Quadro" valida **todas 5 de uma vez**
- Linhas certas: travam (verde); erradas: shake (vermelho)
- 3 tentativas globais; ao zerar: revela todas + próximo quadro
- **Meta:** 3/5/10/15 quadros completos

---

## Sistema Unificado de Progresso (`localStorage`)

**Chave:** `'silabando_state'`

```javascript
{
  name: "João",                    // nome do jogador
  avatar: "🦁",                    // emoji selecionado
  roundCompleted: {                // módulos concluídos na rodada
    silabas: true,
    letraInicial: false,
    completarLetras: false,
    cacaSilabas: false,
    frases: false,
    quadro: false
  },
  // Por módulo: score atual + meta + nível/modo
  silabasScore: 7, silabasTarget: 10, silabasLevel: 2,
  letraInicialScore: 3, letraInicialTarget: 10,
  completarLetrasScore: 5, completarLetrasTarget: 10,
  cacaSilabasScore: 3, cacaSilabasTarget: 5,
  frasesScore: 2, frasesTarget: 5,
  quadroScore: 1, quadroTarget: 5
}
```

**Fluxo:**
1. `index.html` carrega/rendeiza placar ao abrir
2. Cada módulo lê suas configs ao iniciar (`initGame()`)
3. Progresso salvo a cada acerto (`savePlayerProfile()`)
4. Ao atingir meta: `markRoundModuleCompleted('chave')` → atualiza badge no menu
5. Botão "Reiniciar Placar" zera tudo

---

## Padrões Comuns (Design System)

| Elemento | Implementação |
|----------|---------------|
| **Visual** | Tailwind CSS + Nunito font + gradiente radial "papel pontilhado" |
| **Ícones** | Lucide (carregados via CDN) |
| **Animações** | CSS keyframes: shake (erro), bounce-slow (emoji), rocket-launch (vitória) |
| **Audio** | Web Speech API (fala) + AudioContext (tons sucessso/erro) |
| **Confetti** | canvas-confetti CDN nas vitórias |
| **Drag & Drop** | API nativa + DragDropTouch polyfill (mobile) |
| **Acessibilidade** | ARIA live region, labels, roles, tabindex, navegação teclado |
| **Fullscreen** | API Fullscreen + fallback F11 |
| **Responsivo** | Mobile-first: foguete horizontal (mobile) / vertical (desktop) |

---

## Fluxo Pedagógico Integrado

```
┌─────────────────────────────────────────────────────────────┐
│                      INDEX.HTML (MENU)                      │
│  • Escolhe avatar + nome                                    │
│  • Define metas por módulo                                  │
│  • Visualiza progresso da rodada (6 pílulas)                │
└──────────────┬──────────────┬──────────────┬────────────────┘
               │              │              │
     ┌─────────▼──┐   ┌───────▼────┐  ┌─────▼──────┐
     │  SILABAS   │   │LETRA INICIAL│  │COMPLETAR   │
     │ (sílabas)  │   │ (inicial)   │  │ LETRAS     │
     └────────────┘   └────────────┘  └────────────┘
               │              │              │
     ┌─────────▼──┐   ┌───────▼────┐  ┌─────▼──────┐
     │ CAÇA-SÍLABAS│   │  FRASES    │  │  QUADRO    │
     │ (busca síl.)│   │ (sintaxe)  │  │ (sílabas   │
     │            │   │            │  │  simult.)  │
     └────────────┘   └────────────┘  └────────────┘
               │              │              │
               └──────────────┴─────────────┬──────────┘
                                            ▼
                              ┌─────────────────────────┐
                              │   LOCALSTORAGE STATE    │
                              │  (persistência cross-   │
                              │   module + sessões)     │
                              └─────────────────────────┘
```

---

## Destaques Técnicos

1. **Separação de dados/lógica**: `banco-palavras.js` puro (sem DOM), importado por todos
2. **Normalização Unicode**: `normalize('NFD').replace(/[\u0300-\u036f]/g, '')` para comparação de letras acentuadas
3. **Filas embaralhadas sem repetição**: Fisher-Yates + queue que evita repetir palavra atual
4. **Estado reativo simples**: Objeto `state` + `render()` completo a cada mudança
5. **Acessibilidade real**: ARIA live, labels dinâmicos, navegação teclado completa
6. **Funciona offline**: Todos CDNs são recursos estáticos; localStorage persiste tudo

---
