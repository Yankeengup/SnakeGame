// 获取画布和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏配置
const gridSize = 20; // 网格大小
const tileCount = canvas.width / gridSize; // 网格数量
let speed = 5; // 游戏速度（默认中等）

// 蛇的初始位置和速度
let snake = [
    { x: 10, y: 10 } // 蛇头位置
];
let velocityX = 0;
let velocityY = 0;

// 食物位置
let foodX = 5;
let foodY = 5;

// 游戏状态
let gameRunning = false;
let gamePaused = false;
let gameOver = false;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;

// 更新分数显示
document.getElementById('score').textContent = score;
document.getElementById('highScore').textContent = highScore;

// 按钮控制
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

// 速度控制
speedSlider.addEventListener('input', changeSpeed);

// 更新初始速度显示
updateSpeedText(speedSlider.value);

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', restartGame);

// 键盘控制
document.addEventListener('keydown', changeDirection);

// 游戏主循环
function gameLoop() {
    if (gameOver) return;
    if (gamePaused) return;
    
    setTimeout(function() {
        clearCanvas();
        drawFood();
        moveSnake();
        drawSnake();
        checkCollision();
        
        if (!gameOver) {
            requestAnimationFrame(gameLoop);
        }
    }, 1000 / speed);
}

// 清除画布
function clearCanvas() {
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// 绘制蛇
function drawSnake() {
    ctx.fillStyle = '#4CAF50';
    
    // 绘制蛇身
    for (let i = 0; i < snake.length; i++) {
        ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize - 2, gridSize - 2);
        
        // 蛇头绘制不同颜色
        if (i === 0) {
            ctx.fillStyle = '#45a049';
            ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize - 2, gridSize - 2);
            
            // 绘制蛇眼睛
            ctx.fillStyle = 'white';
            if (velocityX === 1) { // 向右
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 4, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 12, 4, 4);
            } else if (velocityX === -1) { // 向左
                ctx.fillRect((snake[i].x * gridSize) + 4, (snake[i].y * gridSize) + 4, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 4, (snake[i].y * gridSize) + 12, 4, 4);
            } else if (velocityY === -1) { // 向上
                ctx.fillRect((snake[i].x * gridSize) + 4, (snake[i].y * gridSize) + 4, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 4, 4, 4);
            } else if (velocityY === 1) { // 向下
                ctx.fillRect((snake[i].x * gridSize) + 4, (snake[i].y * gridSize) + 12, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 12, 4, 4);
            }
        }
    }
}

// 绘制食物
function drawFood() {
    ctx.fillStyle = '#FF5722';
    ctx.beginPath();
    const centerX = foodX * gridSize + gridSize / 2;
    const centerY = foodY * gridSize + gridSize / 2;
    const radius = gridSize / 2 - 2;
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
}

// 移动蛇
function moveSnake() {
    // 创建新的蛇头
    const head = { 
        x: snake[0].x + velocityX, 
        y: snake[0].y + velocityY 
    };
    
    // 将新蛇头添加到蛇身前面
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === foodX && head.y === foodY) {
        // 增加分数
        score++;
        document.getElementById('score').textContent = score;
        
        // 更新最高分
        if (score > highScore) {
            highScore = score;
            document.getElementById('highScore').textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // 生成新的食物
        generateFood();
        
        // 每5分增加速度
        if (score % 5 === 0) {
            speed += 1;
        }
    } else {
        // 如果没吃到食物，移除蛇尾
        snake.pop();
    }
}

// 改变方向
function changeDirection(event) {
    // 防止反向移动
    if (event.key === 'ArrowUp' && velocityY !== 1) {
        velocityX = 0;
        velocityY = -1;
    } else if (event.key === 'ArrowDown' && velocityY !== -1) {
        velocityX = 0;
        velocityY = 1;
    } else if (event.key === 'ArrowLeft' && velocityX !== 1) {
        velocityX = -1;
        velocityY = 0;
    } else if (event.key === 'ArrowRight' && velocityX !== -1) {
        velocityX = 1;
        velocityY = 0;
    }
}

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver = true;
        showGameOver();
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver = true;
            showGameOver();
        }
    }
}

// 生成食物
function generateFood() {
    let validPosition = false;
    
    while (!validPosition) {
        foodX = Math.floor(Math.random() * tileCount);
        foodY = Math.floor(Math.random() * tileCount);
        
        // 确保食物不会生成在蛇身上
        validPosition = true;
        for (let i = 0; i < snake.length; i++) {
            if (foodX === snake[i].x && foodY === snake[i].y) {
                validPosition = false;
                break;
            }
        }
    }
}

// 开始游戏
function startGame() {
    if (!gameRunning && !gameOver) {
        gameRunning = true;
        velocityX = 1; // 初始向右移动
        velocityY = 0;
        gameLoop();
        startBtn.disabled = true;
    }
}

// 暂停/继续游戏
function togglePause() {
    if (gameRunning && !gameOver) {
        gamePaused = !gamePaused;
        pauseBtn.textContent = gamePaused ? '继续' : '暂停';
        
        if (!gamePaused) {
            gameLoop();
        }
    }
}

// 重新开始游戏
function restartGame() {
    // 重置游戏状态
    snake = [{ x: 10, y: 10 }];
    velocityX = 0;
    velocityY = 0;
    // 使用当前滑块的速度值
    speed = parseInt(speedSlider.value);
    score = 0;
    document.getElementById('score').textContent = score;
    
    gameRunning = false;
    gamePaused = false;
    gameOver = false;
    
    generateFood();
    clearCanvas();
    drawSnake();
    drawFood();
    
    startBtn.disabled = false;
    pauseBtn.textContent = '暂停';
}

// 改变游戏速度
function changeSpeed() {
    speed = parseInt(speedSlider.value);
    updateSpeedText(speedSlider.value);
}

// 更新速度文本显示
function updateSpeedText(value) {
    let speedText = '';
    if (value <= 2) {
        speedText = '非常慢';
    } else if (value <= 4) {
        speedText = '慢';
    } else if (value <= 6) {
        speedText = '中等';
    } else if (value <= 8) {
        speedText = '快';
    } else {
        speedText = '非常快';
    }
    speedValue.textContent = speedText;
}

// 显示游戏结束
function showGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = '30px Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.font = '20px Arial';
    ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText('点击"重新开始"按钮再玩一次', canvas.width / 2, canvas.height / 2 + 60);
}

// 初始化游戏
function initGame() {
    clearCanvas();
    drawSnake();
    generateFood();
    drawFood();
}

// 初始化游戏
initGame();