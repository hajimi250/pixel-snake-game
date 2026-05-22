// 关卡管理器

class LevelManager {
    constructor() {
        this.currentLevel = 1;
        this.maxLevel = 3;
        this.foodPerLevel = 10; // 每关需要吃10个食物
        this.foodEaten = 0;
    }

    // 重置
    reset() {
        this.currentLevel = 1;
        this.foodEaten = 0;
    }

    // 获取当前关卡配置
    getLevelConfig() {
        switch (this.currentLevel) {
            case 1:
                return {
                    name: '草原',
                    description: '空旷的草原，适合新手',
                    speed: 150, // 初始速度 (毫秒/帧)
                    obstacles: this.createLevel1(),
                    bgColor: '#1a1a2e'
                };
            case 2:
                return {
                    name: '迷阵',
                    description: '小心 L 形障碍物',
                    speed: 130,
                    obstacles: this.createLevel2(),
                    bgColor: '#1a1a2e'
                };
            case 3:
                return {
                    name: '迷宫',
                    description: '复杂的迷宫，终极挑战',
                    speed: 110,
                    obstacles: this.createLevel3(),
                    bgColor: '#1a1a2e'
                };
            default:
                return this.getLevelConfig(1);
        }
    }

    // 第1关：空旷草原 (无障碍物)
    createLevel1() {
        const obstacle = new Obstacle();
        return obstacle;
    }

    // 第2关：L形障碍
    createLevel2() {
        const obstacle = new Obstacle();

        // 左上角 L 形
        obstacle.addLShape(2, 2, 4);

        // 右下角 L 形 (镜像)
        obstacle.addLShape(COLS - 6, ROWS - 6, 4);

        // 中间小障碍
        obstacle.addRow(Math.floor(COLS / 2) - 2, Math.floor(ROWS / 2), 4);

        return obstacle;
    }

    // 第3关：迷宫风格
    createLevel3() {
        const obstacle = new Obstacle();

        // 四角障碍
        obstacle.addRect(1, 1, 3, 3);
        obstacle.addRect(COLS - 4, 1, 3, 3);
        obstacle.addRect(1, ROWS - 4, 3, 3);
        obstacle.addRect(COLS - 4, ROWS - 4, 3, 3);

        // 中央十字
        obstacle.addRow(Math.floor(COLS / 2) - 3, Math.floor(ROWS / 2), 6);
        obstacle.addColumn(Math.floor(COLS / 2), Math.floor(ROWS / 2) - 2, 5);

        // 两侧障碍
        obstacle.addColumn(5, 5, 6);
        obstacle.addColumn(COLS - 6, 5, 6);

        return obstacle;
    }

    // 吃到食物
    eatFood() {
        this.foodEaten++;
        return this.foodEaten >= this.foodPerLevel;
    }

    // 进入下一关
    nextLevel() {
        if (this.currentLevel < this.maxLevel) {
            this.currentLevel++;
            this.foodEaten = 0;
            return true;
        }
        return false; // 已经是最后一关
    }

    // 获取当前关卡
    getCurrentLevel() {
        return this.currentLevel;
    }

    // 获取已吃食物数
    getFoodEaten() {
        return this.foodEaten;
    }

    // 获取每关食物数
    getFoodPerLevel() {
        return this.foodPerLevel;
    }

    // 是否是最后一关
    isLastLevel() {
        return this.currentLevel >= this.maxLevel;
    }

    // 获取难度系数 (基于关卡和已吃食物)
    getDifficultyMultiplier() {
        const baseMultiplier = 1 + (this.currentLevel - 1) * 0.2;
        const foodMultiplier = 1 + this.foodEaten * 0.02;
        return baseMultiplier * foodMultiplier;
    }
}
