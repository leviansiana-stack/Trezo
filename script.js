// ====== Elements ======
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const themeToggle = document.getElementById('themeToggle');
const modeToggle = document.getElementById('modeToggle');
const boardElement = document.getElementById('board');

// ====== Game state ======
let currentPlayer = 'X';
let gameActive = true;
let board = Array(9).fill("");
let vsComputer = true;
let scores = { X: 0, O: 0, draw: 0 };

const winConditions = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// ====== Event listeners ======
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
modeToggle.addEventListener('click', toggleMode);

// ====== Theme toggle (fixed) ======
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.body.classList.add('dark-mode');
} else {
  document.body.classList.remove('dark-mode');
}
themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// ====== Mode toggle ======
function toggleMode() {
  vsComputer = !vsComputer;
  modeToggle.textContent = vsComputer ? "Switch to Multiplayer" : "Switch to VS Computer";
  resetGame();
}

// ====== Handle click ======
function handleCellClick(e) {
  const index = e.currentTarget.dataset.index;
  if (!gameActive || board[index]) return;

  makeMove(index, currentPlayer);

  if (checkWin(currentPlayer)) return endGame(currentPlayer);
  if (board.every(c => c)) return endGame('draw');

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  statusText.textContent = vsComputer
    ? (currentPlayer === 'O' ? "Computer's Turn 🤖" : "Your Turn (X)")
    : `Player ${currentPlayer}'s Turn`;

  if (vsComputer && currentPlayer === 'O' && gameActive) {
    computerMove();
  }
}

// ====== Make move ======
function makeMove(index, player) {
  board[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add('animate');
}

// ====== Computer move (Minimax AI) ======
function computerMove() {
  statusText.textContent = "Computer is thinking... 🤖";
  setTimeout(() => {
    const bestMove = minimax(board.slice(), 'O').index;
    const cell = cells[bestMove];
    cell.classList.add('ai-move');
    setTimeout(() => cell.classList.remove('ai-move'), 800);
    makeComputerMove(bestMove);
  }, 600);
}

function makeComputerMove(index) {
  makeMove(index, 'O');
  if (checkWin('O')) return endGame('O');
  if (board.every(c => c)) return endGame('draw');
  currentPlayer = 'X';
  statusText.textContent = "Your Turn (X)";
}

// ====== Minimax AI ======
function minimax(newBoard, player) {
  const availSpots = newBoard.map((v,i) => v === "" ? i : null).filter(v => v !== null);

  if (checkWinStatic(newBoard, 'X')) return { score: -10 };
  if (checkWinStatic(newBoard, 'O')) return { score: 10 };
  if (availSpots.length === 0) return { score: 0 };

  const moves = [];
  for (let i=0; i<availSpots.length; i++) {
    const move = {};
    move.index = availSpots[i];
    newBoard[availSpots[i]] = player;

    const result = minimax(newBoard, player === 'O' ? 'X' : 'O');
    move.score = result.score;
    newBoard[availSpots[i]] = "";
    moves.push(move);
  }

  let bestMove;
  if (player === 'O') {
    let bestScore = -Infinity;
    for (let m of moves) if (m.score > bestScore) { bestScore = m.score; bestMove = m; }
  } else {
    let bestScore = Infinity;
    for (let m of moves) if (m.score < bestScore) { bestScore = m.score; bestMove = m; }
  }
  return bestMove;
}

// ====== Static win check (for Minimax) ======
function checkWinStatic(boardState, player) {
  for (let combo of winConditions) {
    const [a,b,c] = combo;
    if (boardState[a] === player && boardState[b] === player && boardState[c] === player) return true;
  }
  return false;
}

// ====== Check win (DOM + winning line) ======
function checkWin(player) {
  removeWinningLine();
  for (let combo of winConditions) {
    const [a,b,c] = combo;
    if (board[a] === player && board[b] === player && board[c] === player) {
      [a,b,c].forEach(i => cells[i].classList.add('winner'));
      drawWinningLine(combo);
      return true;
    }
  }
  return false;
}

// ====== Draw winning line ======
function drawWinningLine(combo) {
  removeWinningLine();
  const line = document.createElement('div');
  line.classList.add('winning-line');
  boardElement.appendChild(line);

  const positions = combo.map(i => {
    const cell = cells[i];
    return { x: cell.offsetLeft + cell.offsetWidth/2, y: cell.offsetTop + cell.offsetHeight/2 };
  });

  const start = positions[0], end = positions[2];
  const dx = end.x - start.x, dy = end.y - start.y;
  const length = Math.sqrt(dx*dx + dy*dy);

  line.style.width = `${length}px`;
  line.style.height = `6px`;
  line.style.position = "absolute";
  line.style.top = `${start.y}px`;
  line.style.left = `${start.x}px`;
  line.style.transform = `rotate(${Math.atan2(dy, dx) * 180 / Math.PI}deg)`;
  line.style.transformOrigin = '0 50%';
  line.style.background = "linear-gradient(90deg,#4cc9f0,#7209b7,#4cc9f0)";
  line.style.borderRadius = "10px";
  line.style.boxShadow = "0 0 10px #4cc9f0,0 0 20px #7209b7,0 0 30px #4cc9f0";
  line.style.animation = "lineGlow 2s linear infinite";
}

// ====== Remove winning line ======
function removeWinningLine() {
  const existing = document.querySelector('.winning-line');
  if (existing) existing.remove();
}

// ====== End game & update scoreboard ======
function endGame(result) {
  gameActive = false;
  if (result === 'X') {
    statusText.textContent = "Player X Wins! 🎉";
    scores.X++;
  } else if (result === 'O') {
    statusText.textContent = vsComputer ? "Computer Wins! 🤖" : "Player O Wins! 🎉";
    scores.O++;
  } else {
    statusText.textContent = "It's a Draw! 🤝";
    scores.draw++;
  }

  document.getElementById('scoreX').textContent = `Player X: ${scores.X}`;
  document.getElementById('scoreO').textContent = `Player O: ${scores.O}`;
  document.getElementById('scoreDraw').textContent = `Draws: ${scores.draw}`;
}

// ====== Reset game ======
function resetGame() {
  board = Array(9).fill("");
  gameActive = true;
  currentPlayer = 'X';
  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove('winner', 'animate');
  });
  removeWinningLine();
  statusText.textContent = vsComputer ? "Your Turn (X)" : "Player X's Turn";
}
// Always set dark mode by default
document.documentElement.setAttribute("data-theme", "dark");
localStorage.setItem("theme", "dark");
