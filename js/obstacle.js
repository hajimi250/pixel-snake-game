// 障碍物类

class Obstacle {
    constructor() {
        this.obstacles = [];
    }

    // 清空障碍物
    clear() {
        this.obstacles = [];
    }

    // 添加障碍物
    add(x, y) {
        this.obstacles.push({ x, y });
    }

    // 添加一排障碍物
    addRow(startX, y, length) {
        for (let i = 0; i < length; i++) {
            this.add(startX + i, y);
        }
    }

    // 添加一列障碍物
    addColumn(x, startY, length) {
        for (let i = 0; i < length; i++) {
            this.add(x, startY + i);
        }
    }

    // 添加L形障碍物
    addLShape(startX, startY, armLength) {
        this.addRow(startX, startY, armLength);
        this.addColumn(startX, startY, armLength);
    }

    // 添加矩形障碍物
    addRect(startX, startY, width, height) {
        for (let y = startY; y < startY + height; y++) {
            for (let x = startX; x < startX + width; x++) {
                this.add(x, y);
            }
        }
    }

    // 检查位置是否在障碍物上
    isObstacle(x, y) {
        return this.obstacles.some(obs => obs.x === x && obs.y === y);
    }

    // 获取所有障碍物
    getAll() {
        return this.obstacles;
    }

    // 绘制障碍物
    draw(ctx) {
        this.obstacles.forEach(obs => {
            const x = obs.x * GRID_SIZE;
            const y = obs.y * GRID_SIZE;

            // 障碍物主体
            ctx.fillStyle = COLORS.obstacle;
            ctx.fillRect(x, y, GRID_SIZE, GRID_SIZE);

            // 像素化细节 - 砖块效果
            ctx.fillStyle = '#5a5a7a';
            ctx.fillRect(x + 2, y + 2, GRID_SIZE / 2 - 2, GRID_SIZE / 2 - 2);
            ctx.fillRect(x + GRID_SIZE / 2, y + GRID_SIZE / 2, GRID_SIZE / 2 - 2, GRID_SIZE / 2 - 2);

            // 边框
            ctx.strokeStyle = '#3a3a5a';
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, GRID_SIZE, GRID_SIZE);
        });
    }
}
