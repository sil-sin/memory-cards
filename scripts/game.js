const DIFFICULTY_LEVELS = {
    easy: 6,
    medium: 12,
    hard: 18
};

export function generateCards() {
    const uniqueCards = [
        { name: 'card1', image: '🏠' },
        { name: 'card2', image: '❤️' },
        { name: 'card3', image: '👽' },
        { name: 'card4', image: '👻' },
        { name: 'card5', image: '😍' },
        { name: 'card6', image: '🧙‍♂️' },
        { name: 'card7', image: '🐶' },
        { name: 'card8', image: '🐱' },
        { name: 'card9', image: '🐭' },
        { name: 'card10', image: '🐹' },
        { name: 'card11', image: '🐰' },
        { name: 'card12', image: '🦊' },
        { name: 'card13', image: '🐻' },
        { name: 'card14', image: '🐼' },
        { name: 'card15', image: '🐨' },
        { name: 'card16', image: '🐯' },
        { name: 'card17', image: '🦁' },
        { name: 'card18', image: '🐮' }
    ];
    return uniqueCards;
}

export function shuffleCards(cards) {
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
}

export function createCardElement(card, onClick) {
    const cardElement = document.createElement('div');
    cardElement.classList.add('card');
    cardElement.dataset.name = card.name;

    const createFace = (className, content) => {
        const face = document.createElement('div');
        face.classList.add(className);
        face.textContent = content;
        return face;
    };

    cardElement.appendChild(createFace('front', card.image));
    cardElement.appendChild(createFace('back', 'Click to flip'));

    cardElement.addEventListener('click', () => onClick(cardElement));

    return cardElement;
}

export function checkMatch(selectedCards, onMatch, onMismatch) {
    const [firstCard, secondCard] = selectedCards;
    if (firstCard.name === secondCard.name) {
        onMatch(selectedCards);
    } else {
        onMismatch(selectedCards);
    }
}

export function getCardsByDifficulty(difficulty) {
    const numUniqueCards = DIFFICULTY_LEVELS[difficulty] || DIFFICULTY_LEVELS.easy;
    const uniqueCards = generateCards().slice(0, numUniqueCards);
    const fullDeck = [...uniqueCards, ...uniqueCards];
    return shuffleCards(fullDeck);
}

export function getTopScores(difficulty, sortBy = 'time') {
    const scores = JSON.parse(localStorage.getItem('memoryGameScores')) || [];
    const filtered = scores.filter(s => s.difficulty === difficulty);
    const sorted = filtered.sort((a, b) => {
        if (sortBy === 'moves') return a.moves - b.moves;
        return a.time - b.time;
    });
    return sorted.slice(0, 5);
}

export function saveScore(name, time, moves, difficulty) {
    const scores = JSON.parse(localStorage.getItem('memoryGameScores')) || [];
    scores.push({ name, time, moves, difficulty, date: new Date().toISOString() });
    localStorage.setItem('memoryGameScores', JSON.stringify(scores));
}