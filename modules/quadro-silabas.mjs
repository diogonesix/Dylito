/**
 * Silabando - Módulo 5: Quadro de Palavras (ES Module)
 * 
 * Completa 5 palavras simultâneas num quadro de sílabas
 */

import { obterPalavrasPorNivel, obterDistratoresPorNivel } from '/Silabando/data/words.mjs';
import { loadState, saveState, incrementScore, markModuleCompleted, onStorageChange } from '/Silabando/core/storage.mjs';
import { playSuccessSound, playErrorSound } from '/Silabando/core/audio.mjs';
import { speakWord, cancelSpeech } from '/Silabando/core/speech.mjs';
import { createRocket } from '/Silabando/components/Rocket.mjs';
import { createHearts } from '/Silabando/components/Hearts.mjs';
import { createWordBank } from '/Silabando/components/WordBank.mjs';
import { createSlotGrid } from '/Silabando/components/SlotGrid.mjs';

const ROWS_COUNT = 5;
const DEFAULT_TARGET = 5;

let state = {
    targetScore: DEFAULT_TARGET,
    currentScore: 0,
    rows: [],
    wordQueue: [],
    selectedRowIndex: 0,
    bankSyllables: [],
    attemptsLeft: 3,
    isCooldown: false,
    isAllSuccess: false,
    showAllCorrect: false,
    lastMoveTime: 0
};

let elements = {};
let rocket = null;
let hearts = null;
let wordBank = null;
let rowSlotGrids = [];

const WORDS_POOL = obterPalavrasPorNivel('todos')
    .filter(item => item.syllables.length <= 4)
    .map(item => ({ word: item.word, syllables: [...item.syllables], emoji: item.emoji }));

const DISTRACTOR_POOL = obterDistratoresPorNivel('todos');

export async function init(config = {}) {
    const { container } = config;
    if (!container) return;
    
    cacheElements(container);
    loadPersistedState();
    initComponents();
    bindEvents();
    onStorageChange(handleStorageChange);
    
    loadNewGrid();
    
    return { destroy: cleanup };
}

function cacheElements(container) {
    elements = {
        container,
        victoryScreen: container.querySelector('#victory-screen'),
        gameCard: container.querySelector('#game-card'),
        gridContainer: container.querySelector('#grid-container'),
        checkBtn: container.querySelector('#check-btn'),
        bankContainer: container.querySelector('#bank-container'),
        rocketDesktop: container.querySelector('#rocket-desktop'),
        rocketMobile: container.querySelector('#rocket-mobile'),
        rocketTargetDesktop: container.querySelector('#rocket-target-desktop'),
        rocketTargetMobile: container.querySelector('#rocket-target-mobile'),
        headerPlayerName: container.querySelector('#header-player-name'),
        playerNameDisplay: container.querySelector('#player-name-display'),
        scoreCounter: container.querySelector('#score-counter-mobile'),
        targetCounter: container.querySelector('#target-counter-mobile'),
        heartsContainer: container.querySelector('#hearts-container')
    };
}

function loadPersistedState() {
    const saved = loadState();
    state.targetScore = saved.quadroTarget || DEFAULT_TARGET;
    state.currentScore = saved.quadroScore || 0;
    
    if (elements.rocketTargetDesktop) elements.rocketTargetDesktop.textContent = state.targetScore;
    if (elements.rocketTargetMobile) elements.rocketTargetMobile.textContent = state.targetScore;
    if (elements.targetCounter) elements.targetCounter.textContent = state.targetScore;
    if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
}

function initComponents() {
    rocket = createRocket({
        container: elements.rocketDesktop?.parentElement || elements.container,
        theme: 'sky',
        target: state.targetScore,
        current: state.currentScore,
        size: 'small'
    });
    
    hearts = createHearts({
        container: elements.heartsContainer,
        max: 3,
        color: 'red',
        size: 'small'
    });
    
    wordBank = createWordBank({
        container: elements.bankContainer,
        theme: 'sky',
        pieces: [],
        onPieceClick: handlePieceClick,
        onPieceDragStart: handlePieceDragStart,
        onPieceInteract: handlePieceInteract,
        emptyMessage: 'Arraste as sílabas para completar as palavras!',
        fullMessage: 'Quadro completo! Clique em Conferir Quadro.'
    });
}

function bindEvents() {
    elements.checkBtn?.addEventListener('click', checkGrid);
    container.querySelector('[onclick="loadNewGrid"]')?.addEventListener('click', loadNewGrid);
    container.querySelector('[onclick="toggleFullscreen"]')?.addEventListener('click', toggleFullscreen);
    container.querySelector('a[href="index.html"]')?.addEventListener('click', () => savePersistedState());
}

function getPlayerName() { return loadState().name || 'Jogador'; }
function getPlayerAvatar() { return loadState().avatar || '🦁'; }
function getPlayerDisplayLabel() { return `${getPlayerAvatar()} ${getPlayerName()}`; }

function savePersistedState() {
    saveState({ quadroScore: state.currentScore, quadroTarget: state.targetScore });
}

function loadNewGrid() {
    clearCooldown();
    
    const selectedItems = getNextWordsForGrid(ROWS_COUNT);
    const baseTime = Date.now();
    
    state.rows = selectedItems.map((item) => ({
        word: item.word,
        emoji: item.emoji,
        targetSyllables: [...item.syllables],
        slots: new Array(item.syllables.length).fill(null),
        isLocked: false,
        isError: false
    }));
    
    let allPieces = [];
    selectedItems.forEach((item, rIdx) => {
        item.syllables.forEach((syl, sIdx) => {
            allPieces.push({
                id: `syl-${rIdx}-${sIdx}-${baseTime}-${Math.random().toString(36).substring(2, 6)}`,
                text: syl,
                playCount: 0
            });
        });
    });
    
    const usedTexts = new Set(allPieces.map(p => p.text));
    const availableDistractors = shuffleArray(DISTRACTOR_POOL.filter(d => !usedTexts.has(d)));
    for (let i = 0; i < 4 && i < availableDistractors.length; i++) {
        allPieces.push({
            id: `dist-${i}-${baseTime}-${Math.random().toString(36).substring(2, 6)}`,
            text: availableDistractors[i],
            playCount: 0
        });
    }
    
    state.bankSyllables = shuffleArray(allPieces);
    state.selectedRowIndex = 0;
    state.attemptsLeft = 3;
    state.isCooldown = false;
    state.isAllSuccess = false;
    state.showAllCorrect = false;
    rowSlotGrids = [];
    
    render();
    announceAria("Novo quadro carregado com 5 imagens. Selecione uma linha ou arraste as sílabas para formar as palavras.");
}

function getNextWordsForGrid(count) {
    const selected = [];
    const selectedWords = new Set();
    const previousWords = new Set(state.rows.map(r => r.word));
    
    while (selected.length < count) {
        if (state.wordQueue.length === 0) {
            const fresh = shuffleArray(WORDS_POOL);
            const nonPrev = fresh.filter(item => !previousWords.has(item.word));
            const prev = fresh.filter(item => previousWords.has(item.word));
            state.wordQueue = [...prev, ...nonPrev];
        }
        const candidate = state.wordQueue.pop();
        if (!selectedWords.has(candidate.word)) {
            selected.push(candidate);
            selectedWords.add(candidate.word);
        }
    }
    return selected;
}

function render() {
    hearts?.set(state.attemptsLeft);
    
    // Grid das 5 linhas
    if (elements.gridContainer) {
        elements.gridContainer.innerHTML = '';
        rowSlotGrids = [];
        
        state.rows.forEach((row, rIdx) => {
            const isSelected = rIdx === state.selectedRowIndex && !row.isLocked && !state.isAllSuccess && !state.showAllCorrect;
            let rowBorder = 'border-gray-100 bg-gray-50/40';
            if (row.isLocked) rowBorder = 'border-emerald-200 bg-emerald-50/50';
            else if (row.isError) rowBorder = 'border-red-300 bg-red-50/60 animate-shake';
            else if (isSelected) rowBorder = 'border-sky-300 bg-sky-50/50 shadow-sm';
            
            const rowEl = document.createElement('div');
            rowEl.className = `grid-row w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl border-2 transition-all ${rowBorder}`;
            rowEl.dataset.row = rIdx;
            rowEl.style.cursor = isSelected ? 'pointer' : 'default';
            
            // Coluna 1: Imagem + Áudio
            const imgCol = document.createElement('div');
            imgCol.className = 'flex items-center gap-2 shrink-0 pr-2 border-r border-gray-200/80';
            imgCol.innerHTML = `
                <span class="text-2xl sm:text-3xl" aria-hidden="true">${row.emoji}</span>
                <button onclick="speakRowWord(${rIdx})" class="p-1.5 rounded-lg bg-white hover:bg-sky-100 text-sky-600 border border-gray-200 shadow-xs transition-colors active:scale-90" title="Ouvir Palavra" aria-label="Ouvir palavra da linha ${rIdx + 1}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                </button>
            `;
            
            // Coluna 2: Slots
            const slotsCol = document.createElement('div');
            slotsCol.className = 'flex-grow flex flex-wrap items-center justify-start sm:justify-center gap-1.5 sm:gap-2 pl-2';
            
            // Cria SlotGrid para esta linha
            const rowSlotGrid = createSlotGrid({
                container: slotsCol,
                theme: 'sky',
                count: row.targetSyllables.length,
                pieces: row.slots,
                onSlotClick: (idx) => handleSlotClick(rIdx, idx),
                onSlotDrop: (idx) => handleSlotDrop(rIdx, idx),
                onPieceDragStart: (piece) => handleSlotPieceDragStart(piece),
                orientation: 'wrap'
            });
            rowSlotGrids[rIdx] = rowSlotGrid;
            
            // Indicador de status
            const statusCol = document.createElement('div');
            statusCol.className = 'w-6 flex justify-center shrink-0';
            if (row.isLocked) {
                statusCol.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-emerald-500"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="23 4 12 15.01 9 12"/></svg>';
            } else if (isSelected) {
                statusCol.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-sky-500 animate-pulse"><path d="M19 12H5"/></svg>';
            }
            
            rowEl.append(imgCol, slotsCol, statusCol);
            
            // Click na linha seleciona
            if (isSelected) {
                rowEl.addEventListener('click', () => selectRow(rIdx));
            }
            
            elements.gridContainer.appendChild(rowEl);
        });
    }
    
    // Botão conferir
    updateCheckButton();
    
    // Banco
    wordBank?.setPieces(state.bankSyllables);
}

function updateCheckButton() {
    const isGridFull = state.rows.every(r => r.slots.every(s => s !== null));
    if (elements.checkBtn) {
        if (isGridFull && !state.isCooldown && !state.isAllSuccess && !state.showAllCorrect) {
            elements.checkBtn.disabled = false;
            elements.checkBtn.className = "px-6 sm:px-8 py-2 rounded-xl font-bold text-sm sm:text-base text-white shadow-md transition-all flex items-center gap-2 bg-sky-600 hover:bg-sky-700 active:scale-95 shadow-sky-200";
        } else {
            elements.checkBtn.disabled = true;
            elements.checkBtn.className = "px-6 sm:px-8 py-2 rounded-xl font-bold text-sm sm:text-base text-white shadow-md transition-all flex items-center gap-2 bg-gray-300 cursor-not-allowed shadow-none text-gray-100";
        }
    }
}

function selectRow(rowIndex) {
    if (state.isCooldown || state.isAllSuccess || state.showAllCorrect) return;
    if (state.rows[rowIndex] && !state.rows[rowIndex].isLocked) {
        state.selectedRowIndex = rowIndex;
        render();
    }
}

function handlePieceClick(piece) { if (!state.isCooldown && !state.isAllSuccess && !state.showAllCorrect) moveBankToSlot(piece); }
function handlePieceDragStart(piece) { /* ghost criado pelo WordBank */ }
function handlePieceInteract(piece, el) {
    if (state.isCooldown || state.isAllSuccess || state.showAllCorrect) return;
    if (piece.playCount === undefined) piece.playCount = 0;
    if (piece.playCount < 3) {
        piece.playCount++;
        speakWord(piece.text); // speakWord usa adjustSyllablePhonetics internamente
        wordBank?.updatePieceDots(piece.id, piece.playCount);
    }
}

function findTargetSlotForClick() {
    const currentRow = state.rows[state.selectedRowIndex];
    if (currentRow && !currentRow.isLocked) {
        const emptyIdx = currentRow.slots.findIndex(s => s === null);
        if (emptyIdx !== -1) return { rowIndex: state.selectedRowIndex, slotIndex: emptyIdx };
    }
    for (let r = 0; r < state.rows.length; r++) {
        if (!state.rows[r].isLocked) {
            const emptyIdx = state.rows[r].slots.findIndex(s => s === null);
            if (emptyIdx !== -1) { state.selectedRowIndex = r; return { rowIndex: r, slotIndex: emptyIdx }; }
        }
    }
    return null;
}

function moveBankToSlot(piece, targetRowIndex = null, targetSlotIndex = null) {
    if (!piece || state.isAllSuccess || state.isCooldown || state.showAllCorrect) return;
    
    const now = Date.now();
    if (now - state.lastMoveTime < 220) return;
    state.lastMoveTime = now;
    
    const bankIdx = state.bankSyllables.findIndex(p => p.id === piece.id);
    if (bankIdx === -1) return;
    
    let destRow = targetRowIndex, destSlot = targetSlotIndex;
    if (destRow === null || destSlot === null) {
        const found = findTargetSlotForClick();
        if (!found) return;
        destRow = found.rowIndex; destSlot = found.slotIndex;
    }
    
    const row = state.rows[destRow];
    if (!row || row.isLocked || row.slots[destSlot] !== null) return;
    
    handlePieceInteract(piece);
    state.bankSyllables.splice(bankIdx, 1);
    row.slots[destSlot] = piece;
    state.selectedRowIndex = destRow;
    
    // Auto-seleciona próxima linha incompleta
    if (row.slots.every(s => s !== null)) {
        const nextIncomplete = state.rows.findIndex((r, idx) => idx > destRow && !r.isLocked && r.slots.includes(null));
        if (nextIncomplete !== -1) state.selectedRowIndex = nextIncomplete;
        else {
            const firstIncomplete = state.rows.findIndex(r => !r.isLocked && r.slots.includes(null));
            if (firstIncomplete !== -1) state.selectedRowIndex = firstIncomplete;
        }
    }
    
    render();
}

function moveSlotToBank(rowIndex, slotIndex) {
    if (state.isAllSuccess || state.isCooldown || state.showAllCorrect) return;
    
    const now = Date.now();
    if (now - state.lastMoveTime < 220) return;
    state.lastMoveTime = now;
    
    const row = state.rows[rowIndex];
    if (!row || row.isLocked) return;
    
    const piece = row.slots[slotIndex];
    if (!piece) return;
    
    handlePieceInteract(piece);
    row.slots[slotIndex] = null;
    state.selectedRowIndex = rowIndex;
    if (!state.bankSyllables.some(p => p.id === piece.id)) state.bankSyllables.push(piece);
    render();
}

function handleSlotClick(rowIdx, slotIdx) {
    if (state.isCooldown || state.isAllSuccess || state.showAllCorrect) return;
    const row = state.rows[rowIdx];
    if (row && row.slots[slotIdx]) moveSlotToBank(rowIdx, slotIdx);
    else selectRow(rowIdx);
}

function handleSlotDrop(rowIdx, slotIdx) {
    if (state.isCooldown || state.isAllSuccess || state.showAllCorrect) return;
    // Tratado por moveBankToSlot via drag
}

function handleSlotPieceDragStart(piece) {
    if (state.isCooldown || state.isAllSuccess || state.showAllCorrect) return;
}

function checkGrid() {
    if (state.isCooldown || state.isAllSuccess || state.showAllCorrect) return;
    if (!state.rows.every(r => r.slots.every(s => s !== null))) return;
    
    state.isCooldown = true;
    let allCorrect = true;
    
    state.rows.forEach(row => {
        const formed = row.slots.map(s => s.text).join('');
        if (formed.toLowerCase() === row.word.toLowerCase()) {
            row.isLocked = true; row.isError = false;
        } else { row.isError = true; allCorrect = false; }
    });
    
    render();
    
    if (allCorrect) handleGridWin(); else handleGridError();
}

function handleGridWin() {
    state.isCooldown = false; state.isAllSuccess = true;
    playSuccessSound(); triggerConfetti();
    
    state.currentScore++; savePersistedState(); updateRocketVisual();
    speakWord("Excelente! Todas as cinco palavras estão corretas!");
    announceAria("Parabéns! Todas as cinco palavras do quadro estão corretas.");
    
    if (state.currentScore >= state.targetScore) {
        markModuleCompleted('quadro'); rocket?.launch();
        setTimeout(() => showVictory(), 1500);
    } else { startCooldown(5); }
    render();
}

function handleGridError() {
    playErrorSound(); state.attemptsLeft--;
    speakWord("Algumas palavras precisam de ajuste. Observe as peças marcadas.");
    announceAria("Algumas palavras estão incorretas. As palavras certas foram fixadas.");
    
    if (state.attemptsLeft <= 0) {
        setTimeout(() => {
            state.rows.forEach(row => {
                row.isError = false; row.isLocked = true;
                row.slots = row.targetSyllables.map((text, i) => ({ id: `correct-${row.word}-${i}`, text, playCount: 3 }));
            });
            state.bankSyllables = []; state.showAllCorrect = true;
            speakWord("Veja a escrita correta de todas as palavras."); render(); startCooldown(6);
        }, 1200);
    } else {
        setTimeout(() => {
            state.rows.forEach(row => {
                if (!row.isLocked) {
                    row.isError = false;
                    const returned = row.slots.filter(s => s !== null);
                    state.bankSyllables = [...state.bankSyllables, ...returned];
                    row.slots.fill(null);
                }
            });
            const firstUnlocked = state.rows.findIndex(r => !r.isLocked);
            if (firstUnlocked !== -1) state.selectedRowIndex = firstUnlocked;
            state.isCooldown = false; render();
        }, 2000);
    }
    hearts?.set(state.attemptsLeft, true);
}

function startCooldown(seconds) {
    let left = seconds;
    renderBankMessage(`Próximo quadro em ${left}s...`, state.isAllSuccess);
    const interval = setInterval(() => {
        left--;
        if (left > 0) renderBankMessage(`Próximo quadro em ${left}s...`, state.isAllSuccess);
        else { clearInterval(interval); loadNewGrid(); }
    }, 1000);
}

function clearCooldown() { /* managed */ }

function showVictory() {
    elements.victoryScreen?.classList.remove('hidden'); elements.victoryScreen?.classList.add('flex');
    const nameEl = elements.victoryScreen?.querySelector('#victory-name');
    const targetEl = elements.victoryScreen?.querySelector('#victory-target');
    if (nameEl) nameEl.textContent = getPlayerDisplayLabel();
    if (targetEl) targetEl.textContent = state.targetScore;
    speakWord(`Parabéns ${getPlayerName()}! Você concluiu a meta!`); triggerConfetti();
}

function getPlayerName() { return loadState().name || 'Jogador'; }
function getPlayerAvatar() { return loadState().avatar || '🦁'; }
function getPlayerDisplayLabel() { return `${getPlayerAvatar()} ${getPlayerName()}`; }

function updateRocketVisual() {
    if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
    rocket?.update(state.currentScore, state.targetScore);
}

function renderBankMessage(msg, isWin) {
    if (elements.bankContainer) {
        elements.bankContainer.innerHTML = `
            <div class="w-full flex flex-col items-center justify-center animate-pulse py-2 ${isWin ? 'text-emerald-700' : 'text-sky-700'}">
                <div class="flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${isWin ? 'text-emerald-500' : 'text-sky-500'}"><path d="${isWin ? 'M22 11.08V12a10 10 0 1 1-5.93-9.14' : 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 0 1-8-8 8 8 0 0 1 8-8z'}"/></svg>
                    <p class="font-bold text-sm sm:text-base">${isWin ? 'Quadro completo!' : 'Observe a correção:'} ${msg}</p>
                </div>
            </div>
        `;
    }
}

function speakRowWord(rowIndex) { if (state.rows[rowIndex]) speakWord(state.rows[rowIndex].word); }
function announceAria(text) { const a = document.getElementById('aria-announcer'); if (a) a.textContent = text; }
function triggerConfetti() { if (window.confetti) confetti({ particleCount: 160, spread: 75, origin: { y: 0.6 }, colors: ['#38bdf8', '#10b981', '#f59e0b', '#6366f1'] }); }

function toggleFullscreen() {
    const doc = document.documentElement;
    const isFull = document.fullscreenElement || document.webkitFullscreenElement;
    if (!isFull) (doc.requestFullscreen || doc.webkitRequestFullscreen)?.call(doc).catch(() => alert("Pressione F11"));
    else (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
}

function handleStorageChange(newState) {
    if (newState.quadroScore !== undefined) {
        state.currentScore = newState.quadroScore;
        if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
        rocket?.update(state.currentScore, state.targetScore);
    }
}

function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function cleanup() { cancelSpeech(); rocket?.destroy(); hearts?.destroy(); wordBank?.destroy(); rowSlotGrids.forEach(g => g?.destroy()); }

// Auto-init
if (typeof window !== 'undefined' && document.currentScript?.src?.includes('quadro-silabas.js')) {
    document.addEventListener('DOMContentLoaded', () => init({ container: document.body }));
}