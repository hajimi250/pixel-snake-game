// 食物类

class Food {
    constructor() {
        this.position = { x: 0, y: 0 };
        this.pulse = 0;
        this.pulseDirection = 1;
    }

    // 生成新食物
    spawn(obstacles, snake) {
        this.position = getRandomPosition(obstacles, snake);
    }

    // 更新动画
    update() {
        this.pulse += 0.1 * this.pulseDirection;
        if (this.pulse >= 1 || this.pulse <= 0) {
            this.pulseDirection *= -1;
        }
    }

    // 绘制食物
    draw(ctx) {
        const x = this.position.x * GRID_SIZE;
        const y = this.position.y * GRID_SIZE;
        const pulseOffset = this.pulse * 2;

        // 食物背景发光效果
        ctx.fillStyle = 'rgba(255, 107, 107, 0.3)';
        ctx.fillRect(
            x - pulseOffset,
            y - pulseOffset,
            GRID_SIZE + pulseOffset * 2,
            GRID_SIZE + pulseOffset * 2
        );

        // 食物主体
        ctx.fillStyle = COLORS.food;
        ctx.fillRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);

        // 像素化细节
        ctx.fillStyle = '#ff8888';
        ctx.fillRect(x + 4, y + 4, 4, 4);

        // 边框
        ctx.strokeStyle = '#cc4444';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);
    }
}
