// 蛇类

class Snake {
    constructor() {
        this.reset();
    }

    reset() {
        // 初始位置：屏幕中央
        this.body = [
            { x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) },
            { x: Math.floor(COLS / 2) - 1, y: Math.floor(ROWS / 2) },
            { x: Math.floor(COLS / 2) - 2, y: Math.floor(ROWS / 2) }
        ];
        this.direction = DIRECTION.RIGHT;
        this.nextDirection = DIRECTION.RIGHT;
        this.growing = false;

        // 道具效果
        this.effects = {
            speed_up: false,
            speed_down: false,
            ghost: false,
            shield: false
        };
        this.effectTimers = {};
    }

    // 获取蛇头位置
    getHead() {
        return this.body[0];
    }

    // 设置方向 (防止180度转向)
    setDirection(newDir) {
        const current = this.direction;
        // 检查是否是相反方向
        if (current.x + newDir.x === 0 && current.y + newDir.y === 0) {
            return;
        }
        this.nextDirection = newDir;
    }

    // 移动
    move() {
        this.direction = this.nextDirection;
        const head = this.getHead();
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };

        // 穿墙模式
        if (this.effects.ghost) {
            if (newHead.x < 0) newHead.x = COLS - 1;
            if (newHead.x >= COLS) newHead.x = 0;
            if (newHead.y < 0) newHead.y = ROWS - 1;
            if (newHead.y >= ROWS) newHead.y = 0;
        }

        this.body.unshift(newHead);

        if (this.growing) {
            this.growing = false;
        } else {
            this.body.pop();
        }
    }

    // 增长
    grow() {
        this.growing = true;
    }

    // 检查是否撞墙
    checkWallCollision() {
        if (this.effects.ghost) return false;
        const head = this.getHead();
        return head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
    }

    // 检查是否撞到自己
    checkSelfCollision() {
        const head = this.getHead();
        for (let i = 1; i < this.body.length; i++) {
            if (checkCollision(head, this.body[i])) {
                return true;
            }
        }
        return false;
    }

    // 检查是否撞到障碍物
    checkObstacleCollision(obstacles) {
        if (this.effects.shield || this.effects.ghost) return false;
        const head = this.getHead();
        return isOnObstacle(head, obstacles);
    }

    // 应用道具效果
    applyEffect(effectType) {
        // 清除该类型的现有计时器
        if (this.effectTimers[effectType]) {
            clearTimeout(this.effectTimers[effectType]);
        }

        this.effects[effectType] = true;

        // 设置效果持续时间
        this.effectTimers[effectType] = setTimeout(() => {
            this.effects[effectType] = false;
            delete this.effectTimers[effectType];
        }, ITEM_DURATION);
    }

    // 清除所有效果
    clearEffects() {
        Object.keys(this.effectTimers).forEach(key => {
            clearTimeout(this.effectTimers[key]);
        });
        this.effectTimers = {};
        Object.keys(this.effects).forEach(key => {
            this.effects[key] = false;
        });
    }

    // 获取当前速度倍率
    getSpeedMultiplier() {
        if (this.effects.speed_up) return 0.7;
        if (this.effects.speed_down) return 1.5;
        return 1;
    }

    // 绘制蛇
    draw(ctx) {
        this.body.forEach((seg, i) => {
            const x = seg.x * GRID_SIZE;
            const y = seg.y * GRID_SIZE;

            // 蛇头和蛇身颜色不同
            if (i === 0) {
                ctx.fillStyle = COLORS.snake.head;
            } else {
                ctx.fillStyle = COLORS.snake.body;
            }

            // 绘制像素风格的蛇
            ctx.fillRect(x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2);

            // 边框
            ctx.strokeStyle = COLORS.snake.outline;
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2);

            // 蛇头眼睛
            if (i === 0) {
                ctx.fillStyle = '#000';
                const eyeSize = 3;
                const eyeOffset = 5;

                if (this.direction === DIRECTION.RIGHT) {
                    ctx.fillRect(x + GRID_SIZE - eyeOffset - eyeSize, y + 4, eyeSize, eyeSize);
                    ctx.fillRect(x + GRID_SIZE - eyeOffset - eyeSize, y + GRID_SIZE - 7, eyeSize, eyeSize);
                } else if (this.direction === DIRECTION.LEFT) {
                    ctx.fillRect(x + eyeOffset, y + 4, eyeSize, eyeSize);
                    ctx.fillRect(x + eyeOffset, y + GRID_SIZE - 7, eyeSize, eyeSize);
                } else if (this.direction === DIRECTION.UP) {
                    ctx.fillRect(x + 4, y + eyeOffset, eyeSize, eyeSize);
                    ctx.fillRect(x + GRID_SIZE - 7, y + eyeOffset, eyeSize, eyeSize);
                } else {
                    ctx.fillRect(x + 4, y + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
                    ctx.fillRect(x + GRID_SIZE - 7, y + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
                }
            }
        });

        // 道具效果视觉反馈
        if (this.effects.shield) {
            ctx.strokeStyle = COLORS.item.shield;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 2]);
            const head = this.getHead();
            ctx.strokeRect(head.x * GRID_SIZE - 2, head.y * GRID_SIZE - 2, GRID_SIZE + 4, GRID_SIZE + 4);
            ctx.setLineDash([]);
        }

        if (this.effects.ghost) {
            ctx.globalAlpha = 0.6;
        }
    }

    // 重置绘制状态
    resetDrawState(ctx) {
        ctx.globalAlpha = 1;
    }
}
