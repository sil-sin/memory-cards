import { createCardElement, checkMatch, getCardsByDifficulty, saveScore, getTopScores } from './game.js';

const startSection = document.getElementById('start-section');
const startButton = document.getElementById('start-button');
const welcomeScreen = document.querySelector('.main-screen');
const difficulty = document.querySelectorAll('.difficulty-options input');

let moveCount = 0;
let timerInterval;
let timePassed = 0;
let selectedCards = [];
let isChecking = false;
let totalCardCount = 0;
let currentDifficulty = 'easy';

function updateMoveCount() {
  const moveCounter = document.querySelector('.move-counter');
  moveCounter.textContent = `Moves: ${moveCount}`;
}

function startTimer(timerElement) {
  timerInterval = setInterval(() => {
    timePassed++;
    const minutes = Math.floor(timePassed / 60);
    const seconds = timePassed % 60;
    timerElement.textContent = `Time: ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function showGameScreen() {
  welcomeScreen.style.display = 'none';

  const gameScreen = document.createElement('div');
  gameScreen.classList.add('game-screen');

  const infoContainer = document.createElement('div');
  infoContainer.classList.add('info-container');

  const moveCounter = document.createElement('div');
  moveCounter.classList.add('move-counter');
  moveCounter.textContent = 'Moves: 0';
  infoContainer.appendChild(moveCounter);

  const backButton = document.createElement('button');
  backButton.classList.add('button-secondary');
  backButton.textContent = 'Back';
  backButton.addEventListener('click', () => {
    showConfirmModal('Are you sure you want to go back? Your current progress will be lost.', () => {
      stopTimer();
      const gameScreenEl = document.querySelector('.game-screen');
      if (gameScreenEl) gameScreenEl.remove();
      welcomeScreen.style.display = '';
      startSection.classList.remove('flipped');
      moveCount = 0;
      timePassed = 0;
      selectedCards = [];
      isChecking = false;
    });
  });
  infoContainer.appendChild(backButton);

  const timerElement = document.createElement('div');
  timerElement.classList.add('timer');
  timerElement.textContent = 'Time: 0:00';
  infoContainer.appendChild(timerElement);

  gameScreen.appendChild(infoContainer);

  const cardContainer = document.createElement('div');
  cardContainer.classList.add('card-container');
  gameScreen.appendChild(cardContainer);

  document.body.appendChild(gameScreen);
  startTimer(timerElement);

  const difficulty = getSelectedDifficulty();
  currentDifficulty = difficulty;
  const shuffledCards = getCardsByDifficulty(difficulty);
  totalCardCount = shuffledCards.length;
  shuffledCards.forEach((card) => {
    const cardElement = createCardElement(card, handleCardClick);
    cardContainer.appendChild(cardElement);
  });
}

function handleCardClick(cardElement) {
  if (isChecking || cardElement.classList.contains('flipped') || cardElement.classList.contains('correct')) {
    return;
  }

  cardElement.classList.add('flipped');
  selectedCards.push({ element: cardElement, name: cardElement.dataset.name });
  moveCount++;
  updateMoveCount();

  if (selectedCards.length === 2) {
    isChecking = true;
    checkMatch(
      selectedCards,
      (matchedCards) => {
        matchedCards.forEach((card) => card.element.classList.add('correct'));
        selectedCards = [];
        isChecking = false;
        checkWinCondition();
      },
      (unmatchedCards) => {
        setTimeout(() => {
          unmatchedCards.forEach((card) => card.element.classList.remove('flipped'));
          selectedCards = [];
          isChecking = false;
        }, 1000);
      }
    );
  }
}

function checkWinCondition() {
  const correctCards = document.querySelectorAll('.correct');
  if (correctCards.length === totalCardCount) {
    setTimeout(() => {
      showWinScreen();
    }, 500);
  }
}

function showWinScreen() {
  stopTimer();
  const gameScreen = document.querySelector('.game-screen');
  gameScreen.innerHTML = '';

  const winScreen = document.createElement('div');
  winScreen.classList.add('win-screen');

  const message = document.createElement('h1');
  message.textContent = 'Congratulations! You found all matches!';
  winScreen.appendChild(message);

  const stats = document.createElement('div');
  stats.classList.add('win-stats');
  const minutes = Math.floor(timePassed / 60);
  const seconds = timePassed % 60;
  const timeText = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  stats.innerHTML = `<p><strong>Difficulty:</strong> ${currentDifficulty}</p>
                     <p><strong>Time:</strong> ${timeText}</p>
                     <p><strong>Moves:</strong> ${moveCount}</p>`;
  winScreen.appendChild(stats);

  const playerName = prompt('Enter your name for the leaderboard', 'Player') || 'Player';
  saveScore(playerName, timePassed, moveCount, currentDifficulty);

  const listsContainer = document.createElement('div');
  listsContainer.classList.add('toplists');

  const topByTime = getTopScores(currentDifficulty, 'time');
  const topByMoves = getTopScores(currentDifficulty, 'moves');

  const makeList = (title, items, key) => {
    const sec = document.createElement('section');
    const h = document.createElement('h3');
    h.textContent = title;
    sec.appendChild(h);
    const ul = document.createElement('ul');
    items.forEach(it => {
      const li = document.createElement('li');
      const mins = Math.floor(it.time / 60);
      const secs = it.time % 60;
      li.textContent = `${it.name} — ${mins}:${secs < 10 ? '0' : ''}${secs} — ${it.moves} moves`;
      ul.appendChild(li);
    });
    sec.appendChild(ul);
    return sec;
  };

  listsContainer.appendChild(makeList('Top 5 by Time', topByTime, 'time'));
  listsContainer.appendChild(makeList('Top 5 by Moves', topByMoves, 'moves'));
  winScreen.appendChild(listsContainer);

  const restartButton = document.createElement('button');
  restartButton.textContent = 'Restart Game';
  restartButton.classList.add('button-primary');
  restartButton.addEventListener('click', () => {
    location.reload();
  });
  winScreen.appendChild(restartButton);

  document.body.appendChild(winScreen);
}

startSection.addEventListener('click', () => {
  startSection.classList.add('flipped');
});

startButton.addEventListener('click', (event) => {
  event.stopPropagation();
  welcomeScreen.style.display = 'none';
  showGameScreen();
});


function getSelectedDifficulty() {
  const selected = document.querySelector('.difficulty-options input:checked');
  return selected ? selected.value : 'easy';
}

// Confirmation modal helper
function showConfirmModal(message, onConfirm) {
  const overlay = document.createElement('div');
  overlay.classList.add('confirm-overlay');

  const dialog = document.createElement('div');
  dialog.classList.add('confirm-dialog');

  const msg = document.createElement('p');
  msg.textContent = message;
  dialog.appendChild(msg);

  const controls = document.createElement('div');
  controls.classList.add('confirm-controls');

  const yes = document.createElement('button');
  yes.classList.add('button-primary');
  yes.textContent = 'Yes';
  yes.addEventListener('click', () => {
    overlay.remove();
    onConfirm();
  });

  const no = document.createElement('button');
  no.classList.add('button-secondary');
  no.textContent = 'No';
  no.addEventListener('click', () => {
    overlay.remove();
  });

  controls.appendChild(yes);
  controls.appendChild(no);
  dialog.appendChild(controls);
  overlay.appendChild(dialog);
  document.body.appendChild(overlay);
}