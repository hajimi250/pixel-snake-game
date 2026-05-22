// 音效系统 - Web Audio API

class AudioManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API 不支持');
            this.enabled = false;
        }
    }

    // 播放音符
    playNote(frequency, duration, type = 'square', volume = 0.3) {
        if (!this.enabled || !this.initialized) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    // 吃到食物音效
    playEat() {
        this.playNote(523, 0.1); // C5
        setTimeout(() => this.playNote(659, 0.1), 50); // E5
        setTimeout(() => this.playNote(784, 0.15), 100); // G5
    }

    // 拾取道具音效
    playItem() {
        this.playNote(880, 0.1, 'sine', 0.2); // A5
        setTimeout(() => this.playNote(1108, 0.1, 'sine', 0.2), 80); // C#6
        setTimeout(() => this.playNote(1318, 0.15, 'sine', 0.2), 160); // E6
    }

    // 碰撞死亡音效
    playDeath() {
        this.playNote(440, 0.2, 'sawtooth', 0.4);
        setTimeout(() => this.playNote(349, 0.2, 'sawtooth', 0.3), 100);
        setTimeout(() => this.playNote(261, 0.3, 'sawtooth', 0.2), 200);
    }

    // 关卡通关音效
    playLevelComplete() {
        const notes = [523, 659, 784, 1046]; // C5, E5, G5, C6
        notes.forEach((note, i) => {
            setTimeout(() => this.playNote(note, 0.2, 'sine', 0.3), i * 150);
        });
    }

    // 游戏胜利音效
    playWin() {
        const melody = [523, 659, 784, 1046, 784, 1046, 1318]; // C E G C' G C' E'
        melody.forEach((note, i) => {
            setTimeout(() => this.playNote(note, 0.25, 'sine', 0.3), i * 200);
        });
    }

    // 移动音效 (轻微)
    playMove() {
        this.playNote(200, 0.03, 'sine', 0.05);
    }

    // 暂停/恢复音效
    playPause() {
        this.playNote(440, 0.1, 'triangle', 0.2);
    }

    // 切换音效开关
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

// 创建全局音效管理器
const audioManager = new AudioManager();
