$(document).ready(function(){
  var currentQuestion;
  var interval;
  var timeLeft = 10;
  var score = 0;
  var highScore = 0;
  
  var updateTimeLeft = function (amount) {
    timeLeft += amount;
    $('#time-left').text(timeLeft);
  };
  
  var updateScore = function (amount) {
    score += amount;
    $('#score').text(score);
  };

  var loadHighScore = function () {
    var stored = localStorage.getItem('math-game-highscore');
    if (stored !== null) {
      highScore = Number(stored) || 0;
    } else {
      highScore = 0;
    }
    $('#high-score').text(highScore);
  };

  var saveHighScore = function () {
    localStorage.setItem('math-game-highscore', String(highScore));
  };
  
  var startGame = function () {
    if (!interval) {
      if (timeLeft === 0) {
        updateTimeLeft(10);
        updateScore(-score);
      }
      interval = setInterval(function () {
        updateTimeLeft(-1);
        if (timeLeft === 0) {
          clearInterval(interval);
          interval = undefined;
          // Game over: check and update high score
          if (score > highScore) {
            highScore = score;
            $('#high-score').text(highScore);
            saveHighScore();
          }
        }
      }, 1000);  
    }
  };
  
  var randomNumberGenerator = function (size) {
    return Math.ceil(Math.random() * size);
  };
  
  var getOperation = function () {
    var op = $('#operation-select').val();
    return op || 'add';
  };

  var questionGenerator = function () {
    var op = getOperation();
    if (op === 'mixed') {
      var ops = ['add', 'sub', 'mul', 'div'];
      op = ops[Math.floor(Math.random() * ops.length)];
    }

    var question = {};
    var num1, num2;

    switch (op) {
      case 'add':
        num1 = randomNumberGenerator(10);
        num2 = randomNumberGenerator(10);
        question.answer = num1 + num2;
        question.equation = String(num1) + ' + ' + String(num2);
        break;
      case 'sub':
        num1 = randomNumberGenerator(10);
        num2 = randomNumberGenerator(10);
        // allow negative answers but make a nicer UX by ensuring num1 >= num2
        if (num2 > num1) { var tmp = num1; num1 = num2; num2 = tmp; }
        question.answer = num1 - num2;
        question.equation = String(num1) + ' - ' + String(num2);
        break;
      case 'mul':
        // keep multiplication smaller
        num1 = randomNumberGenerator(10);
        num2 = randomNumberGenerator(10);
        question.answer = num1 * num2;
        question.equation = String(num1) + ' × ' + String(num2);
        break;
      case 'div':
        // produce integer division question: pick answer and divisor, compute dividend
        num2 = randomNumberGenerator(9) + 1; // 1..10
        var ans = randomNumberGenerator(10);
        num1 = num2 * ans; // dividend
        question.answer = ans;
        question.equation = String(num1) + ' ÷ ' + String(num2);
        break;
      default:
        // fallback to add
        num1 = randomNumberGenerator(10);
        num2 = randomNumberGenerator(10);
        question.answer = num1 + num2;
        question.equation = String(num1) + ' + ' + String(num2);
    }

    return question;
  };
  
  var renderNewQuestion = function () {
    currentQuestion = questionGenerator();
    $('#equation').text(currentQuestion.equation);  
  };
  
  var checkAnswer = function (userInput, answer) {
    if (userInput === answer) {
      renderNewQuestion();
      $('#user-input').val('');
      updateTimeLeft(+1);
      updateScore(+1);
    }
  };
  
  $('#user-input').on('keyup', function () {
    startGame();
    checkAnswer(Number($(this).val()), currentQuestion.answer);
  });

  // change operation and render new question when the selector changes
  $('#operation-select').on('change', function () {
    renderNewQuestion();
    $('#user-input').val('');
  });
  
  // initialize displays and load persisted high score
  $('#score').text(score);
  loadHighScore();
  renderNewQuestion();
});