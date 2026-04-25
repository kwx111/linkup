var game = null;
var memoryGame = null;

on(window,'load',function(){
    event(null);
    memoryEvent(null);
    updateSizeDisplay();
});

function showModePage() {
    var mainPage = $('#mainPage')[0];
    var modePage = $('#modePage')[0];
    var gamePage = $('#gamePage')[0];
    var memoryGamePage = $('#memoryGamePage')[0];
    
    if (mainPage) mainPage.classList.add('hidden');
    if (modePage) modePage.classList.remove('hidden');
    if (gamePage) gamePage.classList.add('hidden');
    if (memoryGamePage) memoryGamePage.classList.add('hidden');
    
    if (game) {
        game.destroy();
        game = null;
    }
    if (memoryGame) {
        memoryGame.destroy();
        memoryGame = null;
    }
}

function showMemoryGamePage() {
    var mainPage = $('#mainPage')[0];
    var modePage = $('#modePage')[0];
    var gamePage = $('#gamePage')[0];
    var memoryGamePage = $('#memoryGamePage')[0];
    
    if (mainPage) mainPage.classList.add('hidden');
    if (modePage) modePage.classList.add('hidden');
    if (gamePage) gamePage.classList.add('hidden');
    if (memoryGamePage) memoryGamePage.classList.remove('hidden');
}

function showMainPageFromAll() {
    var mainPage = $('#mainPage')[0];
    var modePage = $('#modePage')[0];
    var gamePage = $('#gamePage')[0];
    var memoryGamePage = $('#memoryGamePage')[0];
    
    if (mainPage) mainPage.classList.remove('hidden');
    if (modePage) modePage.classList.add('hidden');
    if (gamePage) gamePage.classList.add('hidden');
    if (memoryGamePage) memoryGamePage.classList.add('hidden');
    
    if (game) {
        game.destroy();
        game = null;
    }
    if (memoryGame) {
        memoryGame.destroy();
        memoryGame = null;
    }
}

function startMemoryGame(difficulty) {
    if (memoryGame) {
        memoryGame = null;
    }
    memoryGame = new MemoryGame(difficulty);
    memoryGame.setup();
    memoryEvent(memoryGame);
}

function restartMemoryGame() {
    if (memoryGame) {
        memoryGame.destroy();
    }
    startMemoryGame(memoryGame.difficulty);
}

var MemoryGame = (function () {
    var ROW = null;
    var COL = null;
    var itemCount = null;
    var animationFrameId = null;
    var matchCount = 0;

    var data = {
        time: null,
        cell: []
    };

    var lastTime = null;
    var firstCard = null;
    var secondCard = null;
    var canClick = true;

    var MemoryGame = function (difficulty) {
        this.difficulty = difficulty;
        if (difficulty === 'easy') {
            ROW = 4;
            COL = 4;
            data.time = 60;
        } else {
            ROW = 8;
            COL = 8;
            data.time = 120;
        }
        itemCount = ROW * COL;
    };

    MemoryGame.prototype = {
        setup: function () {
            data.time = this.difficulty === 'easy' ? 60 : 120;
            data.cell = [];
            matchCount = 0;
            firstCard = null;
            secondCard = null;
            canClick = true;
            
            this.view = new MemoryView();
            this.init();
        },

        init: function () {
            this.start();
            this.view.init(this, data, ROW, COL);
        },

        start: function () {
            lastTime = Date.now();
            this.initCell();
            this.fillCell();
            this.update();
        },

        restart: function () {
            restartMemoryGame();
        },

        help: function () {
            for (var i = 0; i < data.cell.length; i++) {
                for (var j = 0; j < data.cell[i].length; j++) {
                    var cell1 = data.cell[i][j];
                    if (cell1.val === null || cell1.matched) continue;
                    
                    for (var k = 0; k < data.cell.length; k++) {
                        for (var l = 0; l < data.cell[k].length; l++) {
                            var cell2 = data.cell[k][l];
                            if (cell2.val === null || cell2.matched) continue;
                            if (i === k && j === l) continue;
                            
                            if (cell1.val === cell2.val) {
                                this.view.flipCard(cell1.index);
                                this.view.flipCard(cell2.index);
                                return;
                            }
                        }
                    }
                }
            }
        },

        update: function () {
            this.updateTime();
            animationFrameId = window.requestAnimationFrame(this.update.bind(this));
        },

        destroy: function () {
            if (animationFrameId) {
                window.cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
        },

        updateTime: function () {
            var currentTime = Date.now();
            var elapsed = currentTime - lastTime;
            
            if (elapsed >= 1000) {
                data.time -= Math.floor(elapsed / 1000);
                lastTime = currentTime - (elapsed % 1000);
                
                if (data.time < 0) data.time = 0;
                this.view.updateTime(data.time);
                
                if (data.time === 0) {
                    this.over();
                }
            }
        },

        initCell: function () {
            var index = -1;
            for (var i = 0; i < ROW; i++) {
                data.cell[i] = [];
                for (var j = 0; j < COL; j++) {
                    index++;
                    data.cell[i][j] = {
                        val: null,
                        index: index,
                        matched: false
                    };
                }
            }
        },

        fillCell: function () {
            var totalPairs = (ROW * COL) / 2;
            var pairs = [];
            
            for (var i = 0; i < totalPairs; i++) {
                var val = i % config.objectCount;
                pairs.push(val);
                pairs.push(val);
            }
            
            for (var i = pairs.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var temp = pairs[i];
                pairs[i] = pairs[j];
                pairs[j] = temp;
            }
            
            var pairIndex = 0;
            for (var i = 0; i < ROW; i++) {
                for (var j = 0; j < COL; j++) {
                    data.cell[i][j].val = pairs[pairIndex++];
                }
            }
        },

        indexToPos: function (index) {
            return {
                x: index % COL,
                y: Math.floor(index / COL)
            };
        },

        getItem: function (index) {
            var pos = this.indexToPos(index);
            return data.cell[pos.y][pos.x];
        },

        flipCard: function (index) {
            if (!canClick) return;
            
            var card = this.getItem(index);
            if (card.matched) return;
            
            if (firstCard && firstCard.index === index) return;
            
            this.view.flipCard(index);
            
            if (!firstCard) {
                firstCard = card;
            } else if (!secondCard) {
                secondCard = card;
                canClick = false;
                
                if (firstCard.val === secondCard.val) {
                    var _this = this;
                    setTimeout(function () {
                        _this.view.matchCard(firstCard.index);
                        _this.view.matchCard(secondCard.index);
                        firstCard.matched = true;
                        secondCard.matched = true;
                        matchCount += 2;
                        firstCard = null;
                        secondCard = null;
                        canClick = true;
                        _this.checkWinning();
                    }, 500);
                } else {
                    var _this = this;
                    setTimeout(function () {
                        _this.view.unflipCard(firstCard.index);
                        _this.view.unflipCard(secondCard.index);
                        firstCard = null;
                        secondCard = null;
                        canClick = true;
                    }, 1000);
                }
            }
        },

        checkWinning: function () {
            if (matchCount === itemCount) {
                this.winning();
            }
        },

        winning: function () {
            setTimeout(function () {
                var str = '已完成，确定再来一局吗？';
                if (confirm(str)) {
                    restartMemoryGame();
                } else {
                    showMainPageFromAll();
                }
            }, 50);
        },

        over: function () {
            setTimeout(() => {
                var str = '失败！确定再来一局吗？';
                if (confirm(str)) {
                    restartMemoryGame();
                } else {
                    showMainPageFromAll();
                }
            }, 50);
        }
    };

    return MemoryGame;
})();

var MemoryView = (function () {
    var MemoryView = function () {};

    MemoryView.prototype = {
        init: function (game, data, row, col) {
            this.game = game;
            this.data = data;
            this.row = row;
            this.col = col;
            this.createGrid();
            this.updateTime(data.time);
            this.updateSizeDisplay();
        },

        createGrid: function () {
            var container = $('.memory-grid-container')[0];
            if (!container) return;
            
            container.innerHTML = '';
            
            var gridCell = document.createElement('div');
            gridCell.className = 'grid-cell';
            gridCell.style.width = '100%';
            gridCell.style.height = '100%';
            
            for (var i = 0; i < this.row; i++) {
                for (var j = 0; j < this.col; j++) {
                    var cell = this.data.cell[i][j];
                    var item = this.createCard(cell);
                    gridCell.appendChild(item);
                }
            }
            
            container.appendChild(gridCell);
            this.adjustCardSize();
        },

        createCard: function (cell) {
            var item = document.createElement('div');
            item.className = 'memory-grid-item';
            item.setAttribute('data-index', cell.index);
            
            var card = document.createElement('div');
            card.className = 'memory-card';
            
            var cardBack = document.createElement('div');
            cardBack.className = 'memory-card-back';
            cardBack.textContent = '?';
            
            var cardFront = document.createElement('div');
            cardFront.className = 'memory-card-front';
            cardFront.innerHTML = config.imgByName(cell.val);
            
            card.appendChild(cardBack);
            card.appendChild(cardFront);
            item.appendChild(card);
            
            return item;
        },

        adjustCardSize: function () {
            var container = $('.memory-grid-container')[0];
            if (!container) return;
            
            var gridCell = container.querySelector('.grid-cell');
            if (!gridCell) return;
            
            var items = gridCell.querySelectorAll('.memory-grid-item');
            if (items.length === 0) return;
            
            var width = gridCell.offsetWidth;
            var height = gridCell.offsetHeight;
            
            var itemWidth = width / this.col;
            var itemHeight = height / this.row;
            
            for (var i = 0; i < items.length; i++) {
                items[i].style.width = itemWidth + 'px';
                items[i].style.height = itemHeight + 'px';
            }
        },

        updateTime: function (time) {
            var timeElement = $('.memory-game-page .time')[0];
            if (timeElement) {
                timeElement.textContent = time;
            }
        },

        updateSizeDisplay: function () {
            var sizeDisplay = $('#memorySizeDisplay')[0];
            if (sizeDisplay) {
                sizeDisplay.textContent = this.row + 'X' + this.col;
            }
        },

        flipCard: function (index) {
            var item = document.querySelector('.memory-grid-item[data-index="' + index + '"]');
            if (item) {
                var card = item.querySelector('.memory-card');
                if (card) {
                    card.classList.add('flipped');
                }
            }
        },

        unflipCard: function (index) {
            var item = document.querySelector('.memory-grid-item[data-index="' + index + '"]');
            if (item) {
                var card = item.querySelector('.memory-card');
                if (card) {
                    card.classList.remove('flipped');
                }
            }
        },

        matchCard: function (index) {
            var item = document.querySelector('.memory-grid-item[data-index="' + index + '"]');
            if (item) {
                var card = item.querySelector('.memory-card');
                if (card) {
                    card.classList.add('matched');
                }
            }
        }
    };

    return MemoryView;
})();

function memoryEvent(game) {
    var newModeBtn = $('#newMode')[0];
    if (newModeBtn) {
        on(newModeBtn, 'click', function (e) {
            showModePage();
        });
    }

    var easyMemoryBtn = $('#easyMemoryGame')[0];
    if (easyMemoryBtn) {
        on(easyMemoryBtn, 'click', function (e) {
            showMemoryGamePage();
            startMemoryGame('easy');
        });
    }

    var hardMemoryBtn = $('#hardMemoryGame')[0];
    if (hardMemoryBtn) {
        on(hardMemoryBtn, 'click', function (e) {
            showMemoryGamePage();
            startMemoryGame('hard');
        });
    }

    var backToMainBtn = $('#backToMain')[0];
    if (backToMainBtn) {
        on(backToMainBtn, 'click', function (e) {
            showMainPageFromAll();
        });
    }

    var backToMainFromMemoryBtn = $('#backToMainFromMemory')[0];
    if (backToMainFromMemoryBtn) {
        on(backToMainFromMemoryBtn, 'click', function (e) {
            showMainPageFromAll();
        });
    }

    if (!game) return;

    var gridContainer = $('.memory-grid-container')[0];
    if (gridContainer) {
        on(gridContainer, 'click', function (e) {
            var target = e.target;
            while (target && !target.classList.contains('memory-grid-item')) {
                target = target.parentNode;
            }
            
            if (target && target.classList.contains('memory-grid-item')) {
                var index = parseInt(target.getAttribute('data-index'));
                game.flipCard(index);
            }
        });
    }

    var memoryHelpBtn = $('#memoryHelp')[0];
    if (memoryHelpBtn) {
        on(memoryHelpBtn, 'click', function (e) {
            game.help();
        });
    }

    var memoryRestartBtn = $('#memoryRestart')[0];
    if (memoryRestartBtn) {
        on(memoryRestartBtn, 'click', function (e) {
            game.restart();
        });
    }
}

function startGame() {
    if (game) {
        game = null;
    }
    game = new Game();
    game.setup();
    event(game);
}

function restartGame() {
    if (game) {
        game.destroy();
    }
    startGame();
}

function showMainPage() {
    var mainPage = $('#mainPage')[0];
    var gamePage = $('#gamePage')[0];
    
    if (mainPage) mainPage.classList.remove('hidden');
    if (gamePage) gamePage.classList.add('hidden');
    
    if (game) {
        game.destroy();
        game = null;
    }
}

function showGamePage() {
    var mainPage = $('#mainPage')[0];
    var gamePage = $('#gamePage')[0];
    
    if (mainPage) mainPage.classList.add('hidden');
    if (gamePage) gamePage.classList.remove('hidden');
}

function updateSizeDisplay() {
    var sizeDisplay = $('#sizeDisplay')[0];
    if (sizeDisplay) {
        sizeDisplay.textContent = config.row + 'X' + config.col;
    }
}

function showModal() {
    var modal = $('#difficultyModal')[0];
    if (modal) modal.classList.remove('hidden');
}

function hideModal() {
    var modal = $('#difficultyModal')[0];
    if (modal) modal.classList.add('hidden');
}

function adjustRow(delta) {
    var newRow = config.row + delta;
    var newCol = config.col;
    
    if (config.isEasyMode()) {
        if (newRow > config.easyThreshold || newCol > config.easyThreshold) {
            alert('简单模式下，行数和列数都不能超过 ' + config.easyThreshold);
            return;
        }
    } else if (config.isHardMode()) {
        if (newRow <= config.easyThreshold && newCol <= config.easyThreshold) {
            alert('困难模式下，行数和列数不能同时小于等于 ' + config.easyThreshold);
            return;
        }
    }
    
    if (newRow >= config.minRow && newRow <= config.maxRow) {
        config.setRow(newRow);
        updateSizeDisplay();
        if (game) {
            restartGame();
        }
    }
}

function adjustCol(delta) {
    var newRow = config.row;
    var newCol = config.col + delta;
    
    if (config.isEasyMode()) {
        if (newRow > config.easyThreshold || newCol > config.easyThreshold) {
            alert('简单模式下，行数和列数都不能超过 ' + config.easyThreshold);
            return;
        }
    } else if (config.isHardMode()) {
        if (newRow <= config.easyThreshold && newCol <= config.easyThreshold) {
            alert('困难模式下，行数和列数不能同时小于等于 ' + config.easyThreshold);
            return;
        }
    }
    
    if (newCol >= config.minCol && newCol <= config.maxCol) {
        config.setCol(newCol);
        updateSizeDisplay();
        if (game) {
            restartGame();
        }
    }
}