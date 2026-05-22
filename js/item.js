// 道具类

class Item {
    constructor() {
        this.position = { x: 0, y: 0 };
        this.type = null;
        this.active = false;
        this.timer = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 10000; // 每10秒尝试生成一个道具
        this.blink = 0;
    }

    // 重置
    reset() {
        this.active = false;
        this.timer = 0;
        this.spawnTimer = 0;
        this.type = null;
    }

    // 随机选择道具类型
    getRandomType() {
        const types = Object.values(ITEM_TYPES);
        return types[Math.floor(Math.random() * types.length)];
    }

    // 生成道具
    spawn(obstacles, snake, food) {
        if (this.active) return;

        this.type = this.getRandomType();
        this.position = getRandomPosition(obstacles, snake);

        // 确保不在食物位置
        if (checkCollision(this.position, food.position)) {
            this.spawn(obstacles, snake, food);
            return;
        }

        this.active = true;
        this.timer = 8000; // 道具存在8秒
    }

    // 更新
    update(deltaTime) {
        if (!this.active) {
            this.spawnTimer += deltaTime;
            return;
        }

        this.timer -= deltaTime;
        this.blink += 0.15;

        if (this.timer <= 0) {
            this.active = false;
        }
    }

    // 检查是否应该生成
    shouldSpawn() {
        return !this.active && this.spawnTimer >= this.spawnInterval;
    }

    // 重置生成计时器
    resetSpawnTimer() {
        this.spawnTimer = 0;
    }

    // 检查蛇是否碰到道具
    checkCollision(snakeHead) {
        if (!this.active) return false;
        return checkCollision(snakeHead, this.position);
    }

    // 获取道具效果类型
    getEffectType() {
        return this.type;
    }

    // 收集道具
    collect() {
        this.active = false;
        this.timer = 0;
        this.spawnTimer = 0;
    }

    // 绘制道具
    draw(ctx) {
        if (!this.active) return;

        const x = this.position.x * GRID_SIZE;
        const y = this.position.y * GRID_SIZE;
        const color = COLORS.item[this.type];

        // 闪烁效果 (道具快消失时)
        if (this.timer < 2000) {
            if (Math.floor(this.blink) % 2 === 0) return;
        }

        // 发光背景
        ctx.fillStyle = color + '40';
        ctx.fillRect(x - 2, y - 2, GRID_SIZE + 4, GRID_SIZE + 4);

        // 道具主体
        ctx.fillStyle = color;
        ctx.fillRect(x + 3, y + 3, GRID_SIZE - 6, GRID_SIZE - 6);

        // 道具图标 (像素化)
        ctx.fillStyle = '#fff';
        switch (this.type) {
            case ITEM_TYPES.SPEED_UP:
                // 向上箭头
                ctx.fillRect(x + 9, y + 5, 2, 10);
                ctx.fillRect(x + 7, y + 7, 6, 2);
                break;
            case ITEM_TYPES.SPEED_DOWN:
                // 向下箭头
                ctx.fillRect(x + 9, y + 5, 2, 10);
                ctx.fillRect(x + 7, y + 11, 6, 2);
                break;
            case ITEM_TYPES.GHOST:
                // 幽灵形状
                ctx.fillRect(x + 7, y + 5, 6, 8);
                ctx.fillRect(x + 5, y + 7, 2, 6);
                ctx.fillRect(x + 13, y + 7, 2, 6);
                break;
            case ITEM_TYPES.SHIELD:
                // 盾牌形状
                ctx.fillRect(x + 6, y + 5, 8, 6);
                ctx.fillRect(x + 8, y + 11, 4, 2);
                break;
        }

        // 边框
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 3, y + 3, GRID_SIZE - 6, GRID_SIZE - 6);
    }
}
