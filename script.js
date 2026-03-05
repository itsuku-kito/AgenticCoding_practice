class HanoiGame {
    constructor() {
        this.towers = [[], [], []];
        this.draggedDiskData = null;
        this.moves = 0;
        this.diskCount = 3;
        this.gameStarted = false;
        this.autoSolving = false;
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
        document.getElementById('hintBtn').addEventListener('click', () => this.showHint());
        document.getElementById('diskCount').addEventListener('change', (e) => {
            this.diskCount = parseInt(e.target.value);
            this.reset();
        });

        // タワーのドラッグ&ドロップイベント
        for (let i = 0; i < 3; i++) {
            const tower = document.getElementById(`tower${i + 1}`);
            tower.addEventListener('dragover', (e) => this.dragOver(e));
            tower.addEventListener('drop', (e) => this.drop(e, i));
            tower.addEventListener('dragleave', (e) => this.dragLeave(e));
        }
    }

    startGame() {
        this.diskCount = parseInt(document.getElementById('diskCount').value);
        this.reset();
        this.gameStarted = true;
        this.initializeTowers();
        this.render();
        document.getElementById('minMoves').textContent = Math.pow(2, this.diskCount) - 1;
    }

    reset() {
        this.towers = [[], [], []];
        this.moves = 0;
        this.draggedDiskData = null;
        this.gameStarted = false;
        this.autoSolving = false;
        document.getElementById('moves').textContent = '0';
        document.getElementById('minMoves').textContent = '-';
        document.getElementById('message').textContent = '';
        this.render();
    }

    initializeTowers() {
        this.towers[0] = [];
        for (let i = this.diskCount; i >= 1; i--) {
            this.towers[0].push(i);
        }
        this.towers[1] = [];
        this.towers[2] = [];
    }

    dragStart(e, towerIndex) {
        if (!this.gameStarted || this.autoSolving) {
            e.preventDefault();
            return;
        }

        if (this.towers[towerIndex].length > 0) {
            const disk = this.towers[towerIndex][this.towers[towerIndex].length - 1];
            this.draggedDiskData = {
                disk: disk,
                fromTower: towerIndex
            };
            e.dataTransfer.effectAllowed = 'move';
        }
    }

    dragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        e.currentTarget.style.backgroundColor = '#e8f0ff';
    }

    dragLeave(e) {
        e.currentTarget.style.backgroundColor = '';
    }

    drop(e, toTowerIndex) {
        e.preventDefault();
        e.currentTarget.style.backgroundColor = '';

        if (!this.draggedDiskData) return;

        const fromTowerIndex = this.draggedDiskData.fromTower;
        
        // 同じタワーにドロップした場合はキャンセル
        if (fromTowerIndex === toTowerIndex) {
            this.draggedDiskData = null;
            return;
        }

        this.moveDisk(fromTowerIndex, toTowerIndex);
        this.draggedDiskData = null;
    }

    selectTower(towerIndex) {
        if (!this.gameStarted || this.autoSolving) return;

        if (this.selectedTower === null) {
            // 最初のタワー選択
            if (this.towers[towerIndex].length > 0) {
                this.selectedTower = towerIndex;
                this.selectedDisk = this.towers[towerIndex][this.towers[towerIndex].length - 1];
                this.render();
            }
        } else {
            // 2番目のタワー選択（移動先）
            if (towerIndex === this.selectedTower && this.towers[towerIndex].length > 0) {
                // 同じタワーをもう一度選んだ場合はキャンセル
                this.selectedTower = null;
                this.selectedDisk = null;
                this.render();
                return;
            }

            // ディスクを移動
            this.moveDisk(this.selectedTower, towerIndex);
            this.selectedTower = null;
            this.selectedDisk = null;
        }
    }

    moveDisk(fromTower, toTower) {
        const disk = this.towers[fromTower][this.towers[fromTower].length - 1];

        // ルールチェック：大きいディスクの上に小さいディスクしか置けない
        if (this.towers[toTower].length > 0) {
            const topDisk = this.towers[toTower][this.towers[toTower].length - 1];
            if (disk > topDisk) {
                document.getElementById('message').textContent = '❌ 大きいわっかの上に小さいわっかしか置けません！';
                document.getElementById('message').className = 'message error';
                return;
            }
        }

        // ディスクを移動
        this.towers[fromTower].pop();
        this.towers[toTower].push(disk);
        this.moves++;
        document.getElementById('moves').textContent = this.moves;
        document.getElementById('message').textContent = '';

        this.render();

        // ゴール判定
        if (this.towers[2].length === this.diskCount) {
            this.gameWon();
        }
    }

    gameWon() {
        const minMoves = Math.pow(2, this.diskCount) - 1;
        let message = `🎉 成功！ ${this.moves}回で完成しました！`;
        
        if (this.moves === minMoves) {
            message += ' パーフェクト！🏆';
        } else if (this.moves <= minMoves + 2) {
            message += ' すごい！⭐';
        }

        document.getElementById('message').textContent = message;
        document.getElementById('message').className = 'message success';
        this.gameStarted = false;
    }

    showHint() {
        if (!this.gameStarted) {
            document.getElementById('message').textContent = '先に「ゲーム開始」ボタンを押してください！';
            document.getElementById('message').className = 'message error';
            return;
        }

        document.getElementById('message').textContent = '💡 答えを自動で動かします...';
        this.autoSolving = true;
        this.gameStarted = false;

        // 状態を保存
        const savedState = this.towers.map(t => [...t]);
        const savedMoves = this.moves;

        // すべてのディスクをリセット
        this.towers = [[], [], []];
        this.initializeTowers();

        // 自動解法
        setTimeout(() => this.solveHanoi(this.diskCount, 0, 2, 1), 500);
    }

    solveHanoi(n, source, destination, auxiliary) {
        if (n === 0) {
            // 完了
            this.autoSolving = false;
            document.getElementById('message').textContent = '✅ 完成！これが正しい移し方です。';
            this.gameStarted = true;
            return;
        }

        if (n === 1) {
            // 1個のディスクを移動
            setTimeout(() => {
                const disk = this.towers[source].pop();
                this.towers[destination].push(disk);
                this.render();
                
                // 次の処理へ
                this.solveHanoi(0, source, destination, auxiliary);
            }, 600);
            return;
        }

        // n-1個を補助塔へ移動
        setTimeout(() => {
            this.solveHanoi(n - 1, source, auxiliary, destination);
        }, 600);

        // 一番大きいディスクを目的地へ移動
        setTimeout(() => {
            const disk = this.towers[source].pop();
            this.towers[destination].push(disk);
            this.render();
            
            // n-1個を目的地へ移動
            setTimeout(() => {
                this.solveHanoi(n - 1, auxiliary, destination, source);
            }, 600);
        }, 600 * (Math.pow(2, n - 1) + 1));
    }

    render() {
        // タワーをクリア
        for (let i = 0; i < 3; i++) {
            const Tower = document.getElementById(`tower${i + 1}`);
            const disks = Tower.querySelectorAll('.disk');
            disks.forEach(disk => disk.remove());
        }

        // ディスクを描画
        for (let i = 0; i < 3; i++) {
            const Tower = document.getElementById(`tower${i + 1}`);
            for (let j = 0; j < this.towers[i].length; j++) {
                const diskSize = this.towers[i][j];
                const disk = document.createElement('div');
                disk.className = `disk disk-${diskSize}`;
                disk.textContent = diskSize;
                disk.style.bottom = `${25 + j * 40}px`;
                disk.draggable = true;
                
                // ドラッグイベント
                disk.addEventListener('dragstart', (e) => this.dragStart(e, i));
                disk.addEventListener('dragend', (e) => e.dataTransfer.dropEffect = 'none');

                Tower.appendChild(disk);
            }
        }
    }
}

// ゲーム開始
const game = new HanoiGame();
