/**
 * Silabando - Módulo 2: Letra Inicial (ES Module)
 * 
 * Identifica a letra inicial da palavra ilustrada
 */

import { obterPalavrasPorNivel } from '/Silabando/data/words.mjs';
import { loadState, saveState, incrementScore, markModuleCompleted, onStorageChange } from '/Silabando/core/storage.mjs';
import { playSuccessSound, playErrorSound } from '/Silabando/core/audio.mjs';
import { speakWord, cancelSpeech } from '/Silabando/core/speech.mjs';
import { createRocket } from '/Silabando/components/Rocket.mjs';
import { createHearts } from '/Silabando/components/Hearts.mjs';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const DEFAULT_TARGET = 10;

let state = {
    targetScore: DEFAULT_TARGET,
    currentScore: 0,
    currentItem: null,
    wordQueue: [],
    targetLetter: '',
    options: [],
    attemptsLeft: 3,
    isRoundOver: false,
    shakeError: false
};

let elements = {};
let rocket = null;
let hearts = null;

export async function init(config = {}) {
    const { container } = config;
    if (!container) return;
    
    cacheElements(container);
    loadPersistedState();
    initComponents();
    bindEvents();
    onStorageChange(handleStorageChange);
    
    loadRandomWord();
    
    return { destroy: cleanup };
}

function cacheElements(container) {
    elements = {
        container,
        victoryScreen: container.querySelector('#victory-screen'),
        gameCard: container.querySelector('#game-card'),
        heartsContainer: container.querySelector('#hearts-container'),
        emojiDisplay: container.querySelector('#emoji-display'),
        targetSlot: container.querySelector('#target-slot'),
        revealedWord: container.querySelector('#revealed-word'),
        optionsContainer: container.querySelector('#options-container'),
        rocketDesktop: container.querySelector('#rocket-desktop'),
        rocketMobile: container.querySelector('#rocket-mobile'),
        rocketTargetDesktop: container.querySelector('#rocket-target-desktop'),
        rocketTargetMobile: container.querySelector('#rocket-target-mobile'),
        headerPlayerName: container.querySelector('#header-player-name'),
        playerNameDisplay: container.querySelector('#player-name-display'),
        scoreCounter: container.querySelector('#score-counter-mobile'),
        targetCounter: container.querySelector('#target-counter-mobile'),
        speakBtn: container.querySelector('#speak-btn')
    };
}

function loadPersistedState() {
    const saved = loadState();
    state.targetScore = saved.letraInicialTarget || DEFAULT_TARGET;
    state.currentScore = saved.letraInicialScore || 0;
    
    if (elements.rocketTargetDesktop) elements.rocketTargetDesktop.textContent = state.targetScore;
    if (elements.rocketTargetMobile) elements.rocketTargetMobile.textContent = state.targetScore;
    if (elements.targetCounter) elements.targetCounter.textContent = state.targetScore;
    if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
}

function initComponents() {
    rocket = createRocket({
        container: elements.rocketDesktop?.parentElement || elements.container,
        theme: 'indigo',
        target: state.targetScore,
        current: state.currentScore
    });
    
    hearts = createHearts({
        container: elements.heartsContainer,
        max: 3,
        color: 'red'
    });
}

function bindEvents() {
    elements.speakBtn?.addEventListener('click', speakCurrentWord);
    container.querySelector('[onclick="loadRandomWord"]')?.addEventListener('click', loadRandomWord);
    container.querySelector('[onclick="toggleFullscreen"]')?.addEventListener('click', toggleFullscreen);
    container.querySelector('a[href="index.html"]')?.addEventListener('click', () => savePersistedState());
}

function getPlayerName() {
    return loadState().name || 'Jogador';
}

function getPlayerAvatar() {
    return loadState().avatar || '🦁';
}

function getPlayerDisplayLabel() {
    return `${getPlayerAvatar()} ${getPlayerName()}`;
}

function updateDisplayLabel() {
    const label = getPlayerDisplayLabel();
    if (elements.headerPlayerName) elements.headerPlayerName.textContent = label;
    if (elements.playerNameDisplay) elements.playerNameDisplay.textContent = label;
}

function updateProgressVisual() {
    if (elements.scoreCounter) elements.scoreCounter.textContent = state.currentScore;
    rocket?.update(state.currentScore, state.targetScore);
}

function savePersistedState() {
    saveState({
        letraInicialScore: state.currentScore,
        letraInicialTarget: state.targetScore
    });
}

function loadRandomWord() {
    if (state.wordQueue.length === 0) {
        const words = obterPalavrasPorNivel('todos').map(item => ({ word: item.word, emoji: item.emoji }));
        state.wordQueue = shuffleArray(words);
        if (state.currentItem && state.wordQueue.length > 1) {
            const lastIdx = state.wordQueue.length - 1;
            if (state.wordQueue[lastIdx].word === state.currentItem.word) {
                [state.wordQueue[0], state.wordQueue[lastIdx]] = [state.wordQueue[lastIdx], state.wordQueue[0]];
            }
        }
    }
    
    const nextItem = state.wordQueue.pop();
    state.currentItem = nextItem;
    state.targetLetter = getNormalizedFirstLetter(nextItem.word);
    state.attemptsLeft = 3;
    state.isRoundOver = false;
    state.shakeError = false;
    
    // Gera opções: 1 correta + 3 distratoras
    const distractors = ALPHABET.filter(l => l !== state.targetLetter);
    const selectedDistractors = [];
    while (selectedDistractors.length < 3) {
        const idx = Math.floor(Math.random() * distractors.length);
        selectedDistractors.push(distractors.splice(idx, 1)[0]);
    }
    
    const rawOptions = shuffleArray([state.targetLetter, ...selectedDistractors]);
    state.options = rawOptions.map(letter => ({
        letter,
        disabled: false,
        status: 'default'
    }));
    
    render();
    setTimeout(() => speakCurrentWord(), 300);
    announceAria(`Nova figura exibida. Escolha a letra inicial entre ${rawOptions.join(', ')}.`);
}

function getNormalizedFirstLetter(word) {
    return word.charAt(0)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();
}

function selectLetter(letter) {
    if (state.isRoundOver) return;
    const optionObj = state.options.find(o => o.letter === letter);
    if (!optionObj || optionObj.disabled) return;
    
    if (letter === state.targetLetter) {
        handleWin(optionObj);
    } else {
        handleError(optionObj);
    }
}

function handleWin(optionObj) {
    state.isRoundOver = true;
    optionObj.status = 'correct';
    playSuccessSound();
    triggerConfetti();
    
    state.currentScore++;
    savePersistedState();
    updateProgressVisual();
    
    speakWord(`${state.targetLetter} de ${state.currentItem.word}!`);
    announceAria(`Correto! ${state.targetLetter} de ${state.currentItem.word}.`);
    
    render();
    
    if (state.currentScore >= state.targetScore) {
        markModuleCompleted('letraInicial');
        rocket?.launch();
        setTimeout(() => showVictory(), 1500);
    } else {
        startCooldown(4);
    }
}

function handleError(optionObj) {
    playErrorSound();
    optionObj.disabled = true;
    optionObj.status = 'wrong';
    state.shakeError = true;
    state.attemptsLeft--;
    
    speakWord(`Letra ${optionObj.letter}. Tente outra vez.`);
    announceAria(`Letra ${optionObj.letter} incorreta.`);
    
    render();
    
    setTimeout(() => {
        state.shakeError = false;
        if (elements.gameCard) elements.gameCard.classList.remove('animate-shake');
    }, 450);
    
    if (state.attemptsLeft <= 0) {
        state.isRoundOver = true;
        const correctOpt = state.options.find(o => o.letter === state.targetLetter);
        if (correctOpt) correctOpt.status = 'correct';
        
        setTimeout(() => {
            speakWord(`A letra correta é ${state.targetLetter}, de ${state.currentItem.word}.`);
            render();
            startCooldown(5);
        }, 600);
    }
    
    hearts?.set(state.attemptsLeft, true);
}

function startCooldown(seconds) {
    let left = seconds;
    const updateMsg = () => {
        if (elements.optionsContainer) {
            elements.optionsContainer.innerHTML = `
                <div class="w-full py-3 flex items-center justify-center gap-2 text-indigo-700 font-extrabold text-base sm:text-lg animate-pulse">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    <span>Próxima figura em ${left}s...</span>
                </div>
            `;
        }
    };
    updateMsg();
    
    const interval = setInterval(() => {
        left--;
        if (left > 0) updateMsg();
        else { clearInterval(interval); loadRandomWord(); }
    }, 1000);
}

function showVictory() {
    elements.victoryScreen?.classList.remove('hidden');
    elements.victoryScreen?.classList.add('flex');
    
    const nameEl = elements.victoryScreen?.querySelector('#victory-name');
    const targetEl = elements.victoryScreen?.querySelector('#victory-target');
    if (nameEl) nameEl.textContent = getPlayerDisplayLabel();
    if (targetEl) targetEl.textContent = state.targetScore;
    
    speakWord(`Parabéns ${getPlayerName()}! Você completou o desafio!`);
    triggerConfetti();
}

function render() {
    updateDisplayLabel();
    
    // Corações
    hearts?.set(state.attemptsLeft);
    
    // Shake
    if (elements.gameCard) {
        if (state.shakeError) elements.gameCard.classList.add('animate-shake');
        else elements.gameCard.classList.remove('animate-shake');
    }
    
    // Emoji
    if (elements.emojiDisplay) elements.emojiDisplay.textContent = state.currentItem?.emoji || '🍎';
    
    // Slot / Palavra revelada
    if (state.isRoundOver) {
        elements.targetSlot?.classList.add('hidden');
        elements.revealedWord?.classList.remove('hidden');
        
        const fullWord = state.currentItem.word.toUpperCase();
        const firstChar = fullWord.charAt(0);
        const restOfWord = fullWord.slice(1);
        
        if (elements.revealedWord) {
            elements.revealedWord.innerHTML = `<span class="text-green-600 underline decoration-4 underline-offset-4">${firstChar}</span><span class="text-gray-700">${restOfWord}</span>`;
        }
    } else {
        elements.targetSlot?.classList.remove('hidden');
        elements.revealedWord?.classList.add('hidden');
        if (elements.targetSlot) elements.targetSlot.textContent = '?';
    }
    
    // Opções
    if (!state.isRoundOver && elements.optionsContainer) {
        const html = state.options.map(opt => {
            let btnStyle = 'bg-white border-indigo-200 text-indigo-600 hover:border-indigo-400 hover:shadow-md hover:-translate-y-1 cursor-pointer';
            if (opt.status === 'wrong') btnStyle = 'bg-red-50 border-red-200 text-red-300 opacity-60 cursor-not-allowed scale-95';
            else if (opt.status === 'correct') btnStyle = 'bg-green-500 border-green-600 text-white shadow-lg scale-105';
            
            return `
                <button 
                    onclick="selectLetter('${opt.letter}')"
                    draggable="${!opt.disabled}"
                    data-letter="${opt.letter}"
                    ${opt.disabled ? 'disabled' : ''}
                    aria-label="Letra ${opt.letter}"
                    class="letter-option w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-4 text-3xl sm:text-4xl font-black flex items-center justify-center shadow-sm transition-all select-none ${btnStyle}">
                    ${opt.letter}
                </button>
            `;
        }).join('');
        
        elements.optionsContainer.innerHTML = html;
        
        // Drag events para letras
        elements.optionsContainer.querySelectorAll('.letter-option').forEach(btn => {
            btn.addEventListener('dragstart', () => {
                btn.dataset.dragging = 'true';
            });
            btn.addEventListener('dragend', () => {
                delete btn.dataset.dragging;
            });
        });
    }
    
    // Drop zone no slot
    setupDropZone();
}

function setupDropZone() {
    const slot = elements.targetSlot;
    if (!slot) return;
    
    slot.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (!state.isRoundOver) {
            slot.classList.add('bg-indigo-100', 'scale-105', 'border-indigo-500');
        }
    });
    slot.addEventListener('dragleave', () => {
        slot.classList.remove('bg-indigo-100', 'scale-105', 'border-indigo-500');
    });
    slot.addEventListener('drop', (e) => {
        e.preventDefault();
        slot.classList.remove('bg-indigo-100', 'scale-105', 'border-indigo-500');
        const dragged = document.querySelector('[data-dragging="true"]');
        if (dragged && !state.isRoundOver) {
            selectLetter(dragged.dataset.letter);
        }
        document.querySelectorAll('[data-dragging]').forEach(el => delete el.dataset.dragging);
    });
}

function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function speakCurrentWord() {
    if (state.currentItem) speakWord(state.currentItem.word);
}

function announceAria(text) {
    const announcer = document.getElementById('aria-announcer');
    if (announcer) announcer.textContent = text;
}

function triggerConfetti() {
    if (window.confetti) {
        confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 }, colors: ['#6366f1', '#10b981', '#f59e0b'] });
    }
}

function toggleFullscreen() {
    const doc = document.documentElement;
    const isFull = document.fullscreenElement || document.webkitFullscreenElement;
    if (!isFull) {
        (doc.requestFullscreen || doc.webkitRequestFullscreen)?.call(doc).catch(() => alert("Pressione F11 para tela cheia"));
    } else {
        (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    }
}

function handleStorageChange(newState) {
    if (newState.letraInicialScore !== undefined) {
        state.currentScore = newState.letraInicialScore;
        updateProgressVisual();
    }
}

function cleanup() {
    cancelSpeech();
    rocket?.destroy();
    hearts?.destroy();
}

// Auto-init
if (typeof window !== 'undefined' && document.currentScript?.src?.includes('letra-inicial.js')) {
    document.addEventListener('DOMContentLoaded', () => init({ container: document.body }));
}

// Exporta selectLetter para onclick inline
window.selectLetter = (letter) => {
    // Será chamado pelo módulo ativo
    const event = new CustomEvent('silabando:selectLetter', { detail: { letter } });
    window.dispatchEvent(event);
};