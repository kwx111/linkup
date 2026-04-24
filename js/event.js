function event(game){
    var startGameBtn = $('#startGame')[0];
    if (startGameBtn) {
        on(startGameBtn, 'click', function (e) {
            showGamePage();
            startGame();
        });
    }

    var difficultySelectBtn = $('#difficultySelect')[0];
    if (difficultySelectBtn) {
        on(difficultySelectBtn, 'click', function (e) {
            showModal();
        });
    }

    var closeModalBtn = $('#closeModal')[0];
    if (closeModalBtn) {
        on(closeModalBtn, 'click', function (e) {
            hideModal();
        });
    }

    var easyModeBtn = $('#easyMode')[0];
    if (easyModeBtn) {
        on(easyModeBtn, 'click', function (e) {
            config.setDifficulty('easy');
            config.setRow(4);
            config.setCol(4);
            updateSizeDisplay();
            hideModal();
            showGamePage();
            startGame();
        });
    }

    var hardModeBtn = $('#hardMode')[0];
    if (hardModeBtn) {
        on(hardModeBtn, 'click', function (e) {
            config.setDifficulty('hard');
            config.setRow(5);
            config.setCol(5);
            updateSizeDisplay();
            hideModal();
            showGamePage();
            startGame();
        });
    }

    if (!game) return;

    var gridContainer = $('.grid-container')[0];
    var before;
    on(gridContainer,'click',function(e){
        var target = e.target;
        if (target.tagName !== 'IMG') return;
        var item = target.parentNode.parentNode;
        game.view.itemAction(item);
        if (!before){
            before = item;
            return;
        }
        if (before === item) return;
        var beforeIndex = parseInt(before.getAttribute('data-index'));
        var afterIndex = parseInt(item.getAttribute('data-index'));
        var same = game.judge(beforeIndex,afterIndex);
        if (same){
            before = null;
        }else{
            game.view.itemCancelAction(before);
            before = item;
        }
    });

    var helpBtn = $('#help')[0];
    on(helpBtn, 'click', function (e) {
        game.help();
    });

    var restartBtn = $('#restart')[0];
    on(restartBtn, 'click', function (e) {
        game.restart();
    });

    var rowUpBtn = $('#rowUp')[0];
    if (rowUpBtn) {
        on(rowUpBtn, 'click', function (e) {
            adjustRow(1);
        });
    }

    var rowDownBtn = $('#rowDown')[0];
    if (rowDownBtn) {
        on(rowDownBtn, 'click', function (e) {
            adjustRow(-1);
        });
    }

    var colUpBtn = $('#colUp')[0];
    if (colUpBtn) {
        on(colUpBtn, 'click', function (e) {
            adjustCol(1);
        });
    }

    var colDownBtn = $('#colDown')[0];
    if (colDownBtn) {
        on(colDownBtn, 'click', function (e) {
            adjustCol(-1);
        });
    }

}