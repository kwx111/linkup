var game = null;

on(window,'load',function(){
    event(null);
    updateSizeDisplay();
});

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