// 游戏主逻辑

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;

        // 游戏对象
        this.snake = new Snake();
        this.food = new Food();
        this.obstacle = new Obstacle();
        this.item = new Item();
        this.levelManager = new LevelManager();

        // 游戏状态
        this.state = GAME_STATE.MENU;
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;

        // 时间控制
        this.lastTime = 0;
        this.moveTimer = 0;
        this.baseSpeed = 150;

        // UI 元素
        this.ui = {
            score: document.getElementById('score'),
            level: document.getElementById('level'),
            highScore: document.getElementById('highScore'),
            effectStatus: document.getElementById('effectStatus'),
            menu: document.getElementById('menuScreen'),
            gameOver: document.getElementById('gameOverScreen'),
            levelComplete: document.getElementById('levelCompleteScreen'),
            win: document.getElementById('winScreen'),
            pause: document.getElementById('pauseScreen'),
            finalScore: document.getElementById('finalScore'),
            levelScore: document.getElementById('levelScore'),
            winScore: document.getElementById('winScore')
        };

        // 绑定事件
        this.bindEvents();

        // 初始化音效
        audioManager.init();

        // 开始游戏循环
        this.gameLoop = this.gameLoop.bind(this);
        requestAnimationFrame(this.gameLoop);
    }

    // 绑定键盘事件
    bindEvents() {
        document.addEventListener('keydown', (e) => {
            switch (this.state) {
                case GAME_STATE.MENU:
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.startGame();
                    }
                    break;

                case GAME_STATE.PLAYING:
                    this.handleGameInput(e);
                    break;

                case GAME_STATE.PAUSED:
                    if (e.key === ' ' || e.key === 'Escape') {
                        e.preventDefault();
                        this.resumeGame();
                    }
                    break;

                case GAME_STATE.GAME_OVER:
                case GAME_STATE.LEVEL_COMPLETE:
                case GAME_STATE.WIN:
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.returnToMenu();
                    }
                    break;
            }
        });

        // 音效按钮
        document.getElementById('soundToggle').addEventListener('click', () => {
            const enabled = audioManager.toggle();
            document.getElementById('soundToggle').textContent = enabled ? '♪ 音效: 开' : '♪ 音效: 关';
        });
    }

    // 处理游戏输入
    handleGameInput(e) {
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                e.preventDefault();
                this.snake.setDirection(DIRECTION.UP);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                e.preventDefault();
                this.snake.setDirection(DIRECTION.DOWN);
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                e.preventDefault();
                this.snake.setDirection(DIRECTION.LEFT);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                e.preventDefault();
                this.snake.setDirection(DIRECTION.RIGHT);
                break;
            case ' ':
            case 'Escape':
                e.preventDefault();
                this.pauseGame();
                break;
        }
    }

    // 开始游戏
    startGame() {
        this.score = 0;
        this.levelManager.reset();
        this.loadLevel();
        this.state = GAME_STATE.PLAYING;
        this.updateUI();
        this.showScreen('none');
        audioManager.playPause();
    }

    // 加载关卡
    loadLevel() {
        const config = this.levelManager.getLevelConfig();
        this.baseSpeed = config.speed;
        this.obstacle = config.obstacles;
        this.snake.reset();
        this.food.spawn(this.obstacle.getAll(), this.snake.body);
        this.item.reset();
        this.moveTimer = 0;
    }

    // 暂停游戏
    pauseGame() {
        this.state = GAME_STATE.PAUSED;
        this.showScreen('pause');
        audioManager.playPause();
    }

    // 恢复游戏
    resumeGame() {
        this.state = GAME_STATE.PLAYING;
        this.showScreen('none');
        audioManager.playPause();
    }

    // 游戏结束
    gameOver() {
        this.state = GAME_STATE.GAME_OVER;
        this.updateHighScore();
        this.ui.finalScore.textContent = this.score;
        this.showScreen('gameOver');
        audioManager.playDeath();
    }

    // 关卡通关
    levelComplete() {
        this.state = GAME_STATE.LEVEL_COMPLETE;
        this.ui.levelScore.textContent = this.score;
        this.showScreen('levelComplete');
        audioManager.playLevelComplete();
    }

    // 进入下一关
    nextLevel() {
        if (this.levelManager.nextLevel()) {
            this.loadLevel();
            this.state = GAME_STATE.PLAYING;
            this.showScreen('none');
        } else {
            // 游戏胜利
            this.state = GAME_STATE.WIN;
            this.updateHighScore();
            this.ui.winScore.textContent = this.score;
            this.showScreen('win');
            audioManager.playWin();
        }
    }

    // 返回主菜单
    returnToMenu() {
        this.state = GAME_STATE.MENU;
        this.showScreen('menu');
    }

    // 显示指定屏幕
    showScreen(screen) {
        // 隐藏所有屏幕
        this.ui.menu.classList.remove('active');
        this.ui.gameOver.classList.remove('active');
        this.ui.levelComplete.classList.remove('active');
        this.ui.win.classList.remove('active');
        this.ui.pause.classList.remove('active');

        // 显示指定屏幕
        switch (screen) {
            case 'menu':
                this.ui.menu.classList.add('active');
                break;
            case 'gameOver':
                this.ui.gameOver.classList.add('active');
                break;
            case 'levelComplete':
                this.ui.levelComplete.classList.add('active');
                break;
            case 'win':
                this.ui.win.classList.add('active');
                break;
            case 'pause':
                this.ui.pause.classList.add('active');
                break;
        }
    }

    // 更新UI
    updateUI() {
        this.ui.score.textContent = this.score;
        this.ui.level.textContent = this.levelManager.getCurrentLevel();
        this.ui.highScore.textContent = this.highScore;

        // 更新道具状态显示
        let effectText = '';
        if (this.snake.effects.speed_up) effectText += '⚡加速 ';
        if (this.snake.effects.speed_down) effectText += '🐌减速 ';
        if (this.snake.effects.ghost) effectText += '👻穿墙 ';
        if (this.snake.effects.shield) effectText += '🛡️无敌 ';
        this.ui.effectStatus.textContent = effectText;
    }

    // 更新最高分
    updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
    }

    // 游戏主循环
    gameLoop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        if (this.state === GAME_STATE.PLAYING) {
            this.update(deltaTime);
        }

        this.render();
        requestAnimationFrame(this.gameLoop);
    }

    // 更新游戏状态
    update(deltaTime) {
        // 移动计时器
        const speed = this.baseSpeed * this.snake.getSpeedMultiplier() / this.levelManager.getDifficultyMultiplier();
        this.moveTimer += deltaTime;

        if (this.moveTimer >= speed) {
            this.moveTimer = 0;
            this.snake.move();
            audioManager.playMove();

            // 检查碰撞
            if (this.checkCollisions()) {
                return;
            }
        }

        // 更新食物动画
        this.food.update();

        // 更新道具
        this.item.update(deltaTime);

        // 检查是否应该生成道具
        if (this.item.shouldSpawn()) {
            this.item.spawn(this.obstacle.getAll(), this.snake.body, this.food);
            this.item.resetSpawnTimer();
        }

        // 检查道具碰撞
        if (this.item.checkCollision(this.snake.getHead())) {
            this.collectItem();
        }

        // 更新UI
        this.updateUI();
    }

    // 检查碰撞
    checkCollisions() {
        const head = this.snake.getHead();

        // 撞墙
        if (this.snake.checkWallCollision()) {
            this.gameOver();
            return true;
        }

        // 撞自己
        if (this.snake.checkSelfCollision()) {
            this.gameOver();
            return true;
        }

        // 撞障碍物
        if (this.snake.checkObstacleCollision(this.obstacle.getAll())) {
            this.gameOver();
            return true;
        }

        // 吃食物
        if (checkCollision(head, this.food.position)) {
            this.eatFood();
        }

        return false;
    }

    // 吃食物
    eatFood() {
        this.snake.grow();
        this.score += 10 * this.levelManager.getCurrentLevel();
        audioManager.playEat();

        // 检查是否通关
        if (this.levelManager.eatFood()) {
            this.levelComplete();
            return;
        }

        // 生成新食物
        this.food.spawn(this.obstacle.getAll(), this.snake.body);
    }

    // 收集道具
    collectItem() {
        const effectType = this.item.getEffectType();
        this.snake.applyEffect(effectType);
        this.item.collect();
        audioManager.playItem();

        // 加分
        this.score += 5;
    }

    // 渲染游戏
    render() {
        const ctx = this.ctx;

        // 清空画布
        ctx.fillStyle = COLORS.background;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 绘制网格
        ctx.strokeStyle = COLORS.grid;
        ctx.lineWidth = 0.5;
        for (let x = 0; x < CANVAS_WIDTH; x += GRID_SIZE) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, CANVAS_HEIGHT);
            ctx.stroke();
        }
        for (let y = 0; y < CANVAS_HEIGHT; y += GRID_SIZE) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(CANVAS_WIDTH, y);
            ctx.stroke();
        }

        // 绘制障碍物
        this.obstacle.draw(ctx);

        // 绘制食物
        this.food.draw(ctx);

        // 绘制道具
        this.item.draw(ctx);

        // 绘制蛇
        this.snake.draw(ctx);

        // 绘制进度条 (关卡进度)
        this.drawProgressBar(ctx);
    }

    // 绘制进度条
    drawProgressBar(ctx) {
        const barWidth = 200;
        const barHeight = 8;
        const x = CANVAS_WIDTH - barWidth - 10;
        const y = 10;
        const progress = this.levelManager.getFoodEaten() / this.levelManager.getFoodPerLevel();

        // 背景
        ctx.fillStyle = '#333';
        ctx.fillRect(x, y, barWidth, barHeight);

        // 进度
        ctx.fillStyle = COLORS.ui.primary;
        ctx.fillRect(x, y, barWidth * progress, barHeight);

        // 边框
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, barWidth, barHeight);

        // 文字
        ctx.fillStyle = COLORS.text;
        ctx.font = '10px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.levelManager.getFoodEaten()}/${this.levelManager.getFoodPerLevel()}`, x + barWidth / 2, y + barHeight + 12);
    }
}

// 初始化游戏
let game;
window.addEventListener('load', () => {
    game = new Game();
});
