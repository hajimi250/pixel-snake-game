// 工具函数

const GRID_SIZE = 20; // 网格大小
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;
const COLS = CANVAS_WIDTH / GRID_SIZE;
const ROWS = CANVAS_HEIGHT / GRID_SIZE;

// 颜色配置
const COLORS = {
    background: '#1a1a2e',
    grid: '#16213e',
    snake: {
        head: '#00ff88',
        body: '#00cc6a',
        outline: '#008844'
    },
    food: '#ff6b6b',
    obstacle: '#4a4a6a',
    item: {
        speed_up: '#ff4444',
        speed_down: '#4488ff',
        ghost: '#ffdd44',
        shield: '#44ff88'
    },
    text: '#ffffff',
    ui: {
        primary: '#00ff88',
        secondary: '#ff6b6b',
        accent: '#ffdd44'
    }
};

// 道具类型
const ITEM_TYPES = {
    SPEED_UP: 'speed_up',
    SPEED_DOWN: 'speed_down',
    GHOST: 'ghost',
    SHIELD: 'shield'
};

// 道具持续时间 (毫秒)
const ITEM_DURATION = 5000;

// 游戏状态
const GAME_STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over',
    LEVEL_COMPLETE: 'level_complete',
    WIN: 'win'
};

// 方向
const DIRECTION = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 }
};

// 碰撞检测
function checkCollision(pos1, pos2) {
    return pos1.x === pos2.x && pos1.y === pos2.y;
}

// 检查位置是否在障碍物上
function isOnObstacle(pos, obstacles) {
    return obstacles.some(obs => checkCollision(pos, obs));
}

// 检查位置是否在蛇身上
function isOnSnake(pos, snake) {
    return snake.some(seg => checkCollision(pos, seg));
}

// 随机生成位置 (避开障碍物和蛇)
function getRandomPosition(obstacles, snake) {
    let pos;
    let attempts = 0;
    do {
        pos = {
            x: Math.floor(Math.random() * COLS),
            y: Math.floor(Math.random() * ROWS)
        };
        attempts++;
    } while ((isOnObstacle(pos, obstacles) || isOnSnake(pos, snake)) && attempts < 100);
    return pos;
}

// 限制值在范围内
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}
