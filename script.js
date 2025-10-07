// Global variables
let score = 0;
let currentAngle = 0;
let isDrawing = false;
let startPoint = null;
let endPoint = null;
let currentGameAngle = 0;
let currentGameType = '';
let quizQuestions = [];
let currentQuestionIndex = 0;
let selectedAnswer = null;
let quizScore = 0;
let drawLocked = false;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    initializeAnglePreviews();
    initializeDrawCanvas();
    initializeGuessGame();
    initializeQuiz();
    updateScore();
});

// Tab functionality
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            button.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

// Initialize angle preview canvases
function initializeAnglePreviews() {
    const angleCards = document.querySelectorAll('.angle-card');
    
    angleCards.forEach(card => {
        const canvas = card.querySelector('.angle-preview');
        const ctx = canvas.getContext('2d');
        const type = card.getAttribute('data-type');
        
        drawAnglePreview(ctx, type, canvas.width, canvas.height);
    });
}

// Draw angle previews
function drawAnglePreview(ctx, type, width, height) {
    ctx.clearRect(0, 0, width, height);
    
    const centerX = width / 2;
    const centerY = height - 20;
    const radius = 40;
    
    let angle;
    let color;
    
    switch(type) {
        case 'acute':
            angle = 45;
            color = '#e74c3c';
            break;
        case 'right':
            angle = 90;
            color = '#27ae60';
            break;
        case 'obtuse':
            angle = 120;
            color = '#f39c12';
            break;
        case 'straight':
            angle = 180;
            color = '#8e44ad';
            break;
    }
    
    // Draw the angle
    ctx.strokeStyle = '#4c63d2';
    ctx.lineWidth = 3;
    
    // Draw first line (horizontal)
    ctx.beginPath();
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.stroke();
    
    // Draw second line
    const angleRad = (angle * Math.PI) / 180;
    const endX = centerX + radius * Math.cos(angleRad);
    const endY = centerY - radius * Math.sin(angleRad);
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    
    // Draw arc
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 25, 0, -angleRad, true);
    ctx.stroke();
    
    // Draw angle text
    ctx.fillStyle = color;
    ctx.font = 'bold 14px Comic Neue';
    ctx.textAlign = 'center';
    
    // Position text at the middle of the angle arc
    const textAngle = angleRad / 2; // Middle of the angle
    const textRadius = 35; // Distance from vertex
    const textX = centerX + textRadius * Math.cos(textAngle);
    const textY = centerY - textRadius * Math.sin(textAngle);
    
    ctx.fillText(angle + '°', textX, textY);
}

// Initialize drawing canvas
function initializeDrawCanvas() {
    const canvas = document.getElementById('drawCanvas');
    const ctx = canvas.getContext('2d');
    
    // Ensure overlay hidden initially
    const overlay = document.getElementById('drawLockOverlay');
    if (overlay) overlay.style.display = 'none';
    
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);
    
    // Touch events for mobile
    canvas.addEventListener('touchstart', handleTouch);
    canvas.addEventListener('touchmove', handleTouch);
    canvas.addEventListener('touchend', handleTouch);
    
    document.getElementById('clearCanvas').addEventListener('click', clearCanvas);
    document.getElementById('helpBtn').addEventListener('click', showHelp);
    
    // Initial instructions
    drawInstructions(ctx, canvas.width, canvas.height);
}

function startDrawing(e) {
    if (drawLocked) return;
    isDrawing = true;
    const rect = e.target.getBoundingClientRect();
    startPoint = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
    endPoint = startPoint;
}

function draw(e) {
    if (!isDrawing || drawLocked) return;
    
    const rect = e.target.getBoundingClientRect();
    endPoint = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
    
    redrawCanvas();
}

function stopDrawing() {
    if (!isDrawing || drawLocked) return;
    isDrawing = false;
    
    if (startPoint && endPoint) {
        calculateAngle();
    }
}

function redrawCanvas() {
    const canvas = document.getElementById('drawCanvas');
    const ctx = canvas.getContext('2d');
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (startPoint && endPoint) {
        drawAngleLines(ctx);
        drawAngleArc(ctx);
    }
}

function drawAngleLines(ctx) {
    ctx.strokeStyle = '#4c63d2';
    ctx.lineWidth = 4;
    
    // Draw horizontal reference line
    ctx.beginPath();
    ctx.moveTo(startPoint.x - 100, startPoint.y);
    ctx.lineTo(startPoint.x + 100, startPoint.y);
    ctx.stroke();
    
    // Draw angle line
    ctx.beginPath();
    ctx.moveTo(startPoint.x, startPoint.y);
    ctx.lineTo(endPoint.x, endPoint.y);
    ctx.stroke();
    
    // Draw vertex point
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(startPoint.x, startPoint.y, 6, 0, 2 * Math.PI);
    ctx.fill();
}

function drawAngleArc(ctx) {
    const dx = endPoint.x - startPoint.x;
    const dy = endPoint.y - startPoint.y;
    const angle = Math.atan2(-dy, dx) * (180 / Math.PI);
    const normalizedAngle = angle < 0 ? angle + 360 : angle;
    
    currentAngle = Math.round(normalizedAngle);
    
    // Draw arc
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(startPoint.x, startPoint.y, 30, 0, -normalizedAngle * Math.PI / 180, true);
    ctx.stroke();
    
    updateAngleDisplay();
}

function calculateAngle() {
    updateAngleDisplay();
    
    // Add points for drawing angles
    if (currentAngle > 0) {
        score += 5;
        updateScore();
        showAngleSuccess();
        // Lock further drawing until cleared
        drawLocked = true;
        const overlay = document.getElementById('drawLockOverlay');
        if (overlay) overlay.style.display = 'flex';
    }
}

function updateAngleDisplay() {
    document.getElementById('currentAngle').textContent = currentAngle + '°';
    
    let type = '';
    if (currentAngle === 0) {
        type = 'Click and drag to draw an angle!';
    } else if (currentAngle < 90) {
        type = 'Acute Angle - Less than 90°';
    } else if (currentAngle === 90) {
        type = 'Right Angle - Exactly 90°';
    } else if (currentAngle < 180) {
        type = 'Obtuse Angle - Between 90° and 180°';
    } else if (currentAngle === 180) {
        type = 'Straight Angle - Exactly 180°';
    } else {
        type = 'Reflex Angle - More than 180°';
    }
    
    document.getElementById('angleType').textContent = type;
}

function clearCanvas() {
    const canvas = document.getElementById('drawCanvas');
    const ctx = canvas.getContext('2d');
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    startPoint = null;
    endPoint = null;
    currentAngle = 0;
    drawLocked = false;
    const overlay = document.getElementById('drawLockOverlay');
    if (overlay) overlay.style.display = 'none';
    
    drawInstructions(ctx, canvas.width, canvas.height);
    document.getElementById('currentAngle').textContent = '0°';
    document.getElementById('angleType').textContent = 'Click and drag to draw an angle!';
}

function drawInstructions(ctx, width, height) {
    ctx.fillStyle = '#95a5a6';
    ctx.font = '18px Comic Neue';
    ctx.textAlign = 'center';
    ctx.fillText('Click and drag to create an angle!', width / 2, height / 2);
    ctx.fillText('The angle will be measured from the horizontal line.', width / 2, height / 2 + 30);
}

function showHelp() {
    alert('How to draw angles:\n\n1. Click anywhere on the canvas to set the vertex (corner) of your angle\n2. Drag your mouse to create the second line\n3. The angle will be measured from the horizontal reference line\n4. Try drawing different types of angles!\n\n• Acute: less than 90°\n• Right: exactly 90°\n• Obtuse: between 90° and 180°\n• Straight: exactly 180°');
}

function showAngleSuccess() {
    const feedback = document.createElement('div');
    feedback.className = 'angle-success';
    feedback.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #27ae60;
        color: white;
        padding: 20px;
        border-radius: 10px;
        font-size: 1.2em;
        font-weight: bold;
        z-index: 1000;
        animation: fadeInOut 2s ease;
    `;
    feedback.textContent = `Great job! You drew a ${currentAngle}° angle! +5 points`;
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        document.body.removeChild(feedback);
    }, 2000);
}

// Touch event handling
function handleTouch(e) {
    e.preventDefault();
    if (drawLocked) return;
    const touch = e.touches[0] || e.changedTouches[0];
    const mouseEvent = new MouseEvent(e.type === 'touchstart' ? 'mousedown' : 
                                     e.type === 'touchmove' ? 'mousemove' : 'mouseup', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    e.target.dispatchEvent(mouseEvent);
}

// Guess game functionality
function initializeGuessGame() {
    const guessButtons = document.querySelectorAll('.guess-btn');
    const nextButton = document.getElementById('nextAngle');
    
    guessButtons.forEach(button => {
        button.addEventListener('click', makeGuess);
    });
    
    nextButton.addEventListener('click', generateNewAngle);
    
    generateNewAngle();
}

function generateNewAngle() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    
    // Clear previous feedback and reset buttons
    document.getElementById('gameFeedback').textContent = '';
    document.getElementById('gameFeedback').className = 'feedback';
    
    const guessButtons = document.querySelectorAll('.guess-btn');
    guessButtons.forEach(btn => {
        btn.className = 'guess-btn';
        btn.disabled = false;
    });
    
    // Generate random angle based on type
    const types = ['acute', 'right', 'obtuse', 'straight'];
    currentGameType = types[Math.floor(Math.random() * types.length)];
    
    switch(currentGameType) {
        case 'acute':
            currentGameAngle = Math.floor(Math.random() * 89) + 1;
            break;
        case 'right':
            currentGameAngle = 90;
            break;
        case 'obtuse':
            currentGameAngle = Math.floor(Math.random() * 89) + 91;
            break;
        case 'straight':
            currentGameAngle = 180;
            break;
    }
    
    drawGameAngle(ctx, canvas.width, canvas.height);
}

function drawGameAngle(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);
    
    const centerX = width / 2;
    const centerY = height - 50;
    const radius = 80;
    
    // Draw horizontal line
    ctx.strokeStyle = '#4c63d2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.stroke();
    
    // Draw angle line
    const angleRad = (currentGameAngle * Math.PI) / 180;
    const endX = centerX + radius * Math.cos(angleRad);
    const endY = centerY - radius * Math.sin(angleRad);
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    
    // Draw arc
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 40, 0, -angleRad, true);
    ctx.stroke();
    
    // Draw vertex
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);
    ctx.fill();
}

function makeGuess(e) {
    const answer = e.target.getAttribute('data-answer');
    const feedback = document.getElementById('gameFeedback');
    const guessButtons = document.querySelectorAll('.guess-btn');
    
    // Disable all buttons
    guessButtons.forEach(btn => btn.disabled = true);
    
    if (answer === currentGameType) {
        e.target.classList.add('correct');
        feedback.textContent = `Correct! 🎉 This is a ${currentGameType} angle (${currentGameAngle}°). +10 points!`;
        feedback.className = 'feedback correct';
        score += 10;
        updateScore();
    } else {
        e.target.classList.add('wrong');
        feedback.textContent = `Not quite! This is actually a ${currentGameType} angle (${currentGameAngle}°). Try again!`;
        feedback.className = 'feedback wrong';
    }
}

// Quiz functionality
function initializeQuiz() {
    generateQuizQuestions();
    
    document.getElementById('submitAnswer').addEventListener('click', submitQuizAnswer);
    document.getElementById('nextQuestion').addEventListener('click', nextQuestion);
    document.getElementById('restartQuiz').addEventListener('click', restartQuiz);
    document.getElementById('restartQuizAnytime').addEventListener('click', restartQuizAnytime);
    
    loadQuestion();
}

function generateQuizQuestions() {
    quizQuestions = [];
    const totalQuestions = 5;
    
    for (let i = 0; i < totalQuestions; i++) {
        quizQuestions.push(generateRandomQuestion());
    }
    
    document.getElementById('totalQuestions').textContent = quizQuestions.length;
}

function generateRandomQuestion() {
    const questionTypes = [
        'identify_angle_type',
        'specific_angle_measurement',
        'angle_range_question',
        'angle_comparison',
        'angle_properties'
    ];
    
    const randomType = questionTypes[Math.floor(Math.random() * questionTypes.length)];
    
    switch (randomType) {
        case 'identify_angle_type':
            return generateAngleIdentificationQuestion();
        case 'specific_angle_measurement':
            return generateAngleMeasurementQuestion();
        case 'angle_range_question':
            return generateAngleRangeQuestion();
        case 'angle_comparison':
            return generateAngleComparisonQuestion();
        case 'angle_properties':
            return generateAnglePropertiesQuestion();
        default:
            return generateAngleIdentificationQuestion();
    }
}

function generateAngleIdentificationQuestion() {
    const angleTypes = [
        { name: 'acute', min: 1, max: 89 },
        { name: 'right', min: 90, max: 90 },
        { name: 'obtuse', min: 91, max: 179 },
        { name: 'straight', min: 180, max: 180 }
    ];
    
    const selectedType = angleTypes[Math.floor(Math.random() * angleTypes.length)];
    const angle = Math.floor(Math.random() * (selectedType.max - selectedType.min + 1)) + selectedType.min;
    
    const options = ['Acute', 'Right', 'Obtuse', 'Straight'];
    const correctIndex = options.findIndex(opt => opt.toLowerCase() === selectedType.name);
    
    // Shuffle options
    const shuffledOptions = shuffleArray([...options]);
    const newCorrectIndex = shuffledOptions.findIndex(opt => opt.toLowerCase() === selectedType.name);
    
    return {
        question: "What type of angle is shown below?",
        angle: angle,
        type: selectedType.name,
        options: shuffledOptions,
        correct: newCorrectIndex,
        hasVisual: true
    };
}

function generateAngleMeasurementQuestion() {
    const measurements = [30, 45, 60, 90, 120, 135, 150, 180];
    const correctAngle = measurements[Math.floor(Math.random() * measurements.length)];
    
    // Generate 3 wrong answers
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
        const wrong = measurements[Math.floor(Math.random() * measurements.length)];
        if (wrong !== correctAngle && !wrongAnswers.includes(wrong)) {
            wrongAnswers.push(wrong);
        }
    }
    
    const options = [correctAngle + '°', ...wrongAnswers.map(a => a + '°')];
    const shuffledOptions = shuffleArray(options);
    const correctIndex = shuffledOptions.findIndex(opt => opt === correctAngle + '°');
    
    return {
        question: "How many degrees are in the angle shown below?",
        angle: correctAngle,
        type: getAngleType(correctAngle),
        options: shuffledOptions,
        correct: correctIndex,
        hasVisual: true
    };
}

function generateAngleRangeQuestion() {
    const questions = [
        {
            question: "Which type of angle is less than 90°?",
            correct: "Acute",
            wrong: ["Right", "Obtuse", "Straight"]
        },
        {
            question: "Which type of angle is between 90° and 180°?",
            correct: "Obtuse", 
            wrong: ["Acute", "Right", "Straight"]
        },
        {
            question: "Which type of angle is exactly 90°?",
            correct: "Right",
            wrong: ["Acute", "Obtuse", "Straight"]
        },
        {
            question: "Which type of angle is exactly 180°?",
            correct: "Straight",
            wrong: ["Acute", "Right", "Obtuse"]
        }
    ];
    
    const selectedQ = questions[Math.floor(Math.random() * questions.length)];
    const options = [selectedQ.correct, ...selectedQ.wrong];
    const shuffledOptions = shuffleArray(options);
    const correctIndex = shuffledOptions.findIndex(opt => opt === selectedQ.correct);
    
    return {
        question: selectedQ.question,
        angle: null,
        type: null,
        options: shuffledOptions,
        correct: correctIndex,
        hasVisual: false
    };
}

function generateAngleComparisonQuestion() {
    const angle1 = Math.floor(Math.random() * 170) + 10;
    const angle2 = Math.floor(Math.random() * 170) + 10;
    
    let correctAnswer, wrongAnswers;
    
    if (angle1 > angle2) {
        correctAnswer = angle1 + '°';
        wrongAnswers = [angle2 + '°'];
    } else {
        correctAnswer = angle2 + '°';
        wrongAnswers = [angle1 + '°'];
    }
    
    // Add two more random wrong answers
    while (wrongAnswers.length < 3) {
        const wrong = Math.floor(Math.random() * 170) + 10;
        const wrongStr = wrong + '°';
        if (wrongStr !== correctAnswer && !wrongAnswers.includes(wrongStr)) {
            wrongAnswers.push(wrongStr);
        }
    }
    
    const options = [correctAnswer, ...wrongAnswers];
    const shuffledOptions = shuffleArray(options);
    const correctIndex = shuffledOptions.findIndex(opt => opt === correctAnswer);
    
    return {
        question: `Which angle is larger: ${angle1}° or ${angle2}°?`,
        angle: null,
        type: null,
        options: shuffledOptions,
        correct: correctIndex,
        hasVisual: false
    };
}

function generateAnglePropertiesQuestion() {
    const properties = [
        {
            question: "How many degrees are in a complete rotation?",
            correct: "360°",
            wrong: ["180°", "270°", "90°"]
        },
        {
            question: "What do we call the point where two lines meet to form an angle?",
            correct: "Vertex",
            wrong: ["Arc", "Ray", "Diameter"]
        },
        {
            question: "How many right angles make a straight line?",
            correct: "2",
            wrong: ["1", "3", "4"]
        },
        {
            question: "What tool is commonly used to measure angles?",
            correct: "Protractor",
            wrong: ["Ruler", "Compass", "Calculator"]
        }
    ];
    
    const selectedQ = properties[Math.floor(Math.random() * properties.length)];
    const options = [selectedQ.correct, ...selectedQ.wrong];
    const shuffledOptions = shuffleArray(options);
    const correctIndex = shuffledOptions.findIndex(opt => opt === selectedQ.correct);
    
    return {
        question: selectedQ.question,
        angle: null,
        type: null,
        options: shuffledOptions,
        correct: correctIndex,
        hasVisual: false
    };
}

function getAngleType(angle) {
    if (angle < 90) return 'acute';
    if (angle === 90) return 'right';
    if (angle < 180) return 'obtuse';
    if (angle === 180) return 'straight';
    return 'reflex';
}

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function loadQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        showQuizResults();
        return;
    }
    
    const question = quizQuestions[currentQuestionIndex];
    
    document.getElementById('questionNum').textContent = currentQuestionIndex + 1;
    document.getElementById('quizQuestion').textContent = question.question;
    
    // Show or hide canvas based on whether question has visual component
    const canvasContainer = document.querySelector('.quiz-canvas-container');
    if (question.hasVisual && question.angle !== null) {
        canvasContainer.style.display = 'block';
        const canvas = document.getElementById('quizCanvas');
        const ctx = canvas.getContext('2d');
        drawQuizAngle(ctx, question.angle, canvas.width, canvas.height);
    } else {
        canvasContainer.style.display = 'none';
    }
    
    // Create options
    const optionsContainer = document.getElementById('quizOptions');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'quiz-option';
        optionDiv.textContent = option;
        optionDiv.setAttribute('data-index', index);
        optionDiv.addEventListener('click', selectOption);
        optionsContainer.appendChild(optionDiv);
    });
    
    // Reset UI
    document.getElementById('quizFeedback').textContent = '';
    document.getElementById('quizFeedback').className = 'quiz-feedback';
    document.getElementById('submitAnswer').style.display = 'inline-block';
    document.getElementById('nextQuestion').style.display = 'none';
    selectedAnswer = null;
}

function drawQuizAngle(ctx, angle, width, height) {
    ctx.clearRect(0, 0, width, height);
    
    const centerX = width / 2;
    const centerY = height - 30;
    const radius = 60;
    
    // Draw horizontal line
    ctx.strokeStyle = '#4c63d2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.stroke();
    
    // Draw angle line
    const angleRad = (angle * Math.PI) / 180;
    const endX = centerX + radius * Math.cos(angleRad);
    const endY = centerY - radius * Math.sin(angleRad);
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    
    // Draw arc
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, -angleRad, true);
    ctx.stroke();
}

function selectOption(e) {
    // Check if options are disabled (after answer submission)
    if (e.target.classList.contains('disabled')) {
        return;
    }
    
    // Remove previous selection
    document.querySelectorAll('.quiz-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    // Select current option
    e.target.classList.add('selected');
    selectedAnswer = parseInt(e.target.getAttribute('data-index'));
}

function submitQuizAnswer() {
    if (selectedAnswer === null) {
        alert('Please select an answer!');
        return;
    }
    
    const question = quizQuestions[currentQuestionIndex];
    const feedback = document.getElementById('quizFeedback');
    
    // Disable all quiz options to prevent further selection
    document.querySelectorAll('.quiz-option').forEach(opt => {
        opt.classList.add('disabled');
        opt.style.pointerEvents = 'none';
        opt.style.opacity = '0.6';
    });
    
    if (selectedAnswer === question.correct) {
        feedback.textContent = '🎉 Correct! Well done!';
        feedback.className = 'quiz-feedback correct';
        quizScore++;
        score += 15;
        updateScore();
    } else {
        feedback.textContent = `❌ Wrong! The correct answer is: ${question.options[question.correct]}`;
        feedback.className = 'quiz-feedback wrong';
    }
    
    document.getElementById('submitAnswer').style.display = 'none';
    document.getElementById('nextQuestion').style.display = 'inline-block';
}

function nextQuestion() {
    currentQuestionIndex++;
    loadQuestion();
}

function showQuizResults() {
    document.querySelector('.quiz-question').style.display = 'none';
    document.querySelector('.quiz-controls').style.display = 'none';
    
    const results = document.getElementById('quizResults');
    document.getElementById('finalScore').textContent = quizScore;
    results.style.display = 'block';
    
    document.getElementById('restartQuiz').style.display = 'inline-block';
    
    // Award 1000 points for perfect score, otherwise 25
    let totalQuestions = quizQuestions.length;
    if (quizScore === totalQuestions) {
        score += 1000;
        updateScore();
        // Show special message
        const congrats = document.createElement('div');
        congrats.style.cssText = `
            margin-top: 20px;
            background: linear-gradient(135deg, #f6d365 0%, #fda085 100%);
            color: #4c63d2;
            padding: 20px;
            border-radius: 15px;
            font-size: 1.3em;
            font-weight: bold;
            box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        `;
        congrats.innerHTML = '🏅 <b>Perfect Score!</b> You answered all questions correctly and earned <span style="color:#e67e22">1000 points!</span>';
        results.appendChild(congrats);
    } else {
        score += 25;
        updateScore();
    }
}

function restartQuiz() {
    currentQuestionIndex = 0;
    quizScore = 0;
    selectedAnswer = null;
    
    // Generate new random questions
    generateQuizQuestions();
    
    document.querySelector('.quiz-question').style.display = 'block';
    document.querySelector('.quiz-controls').style.display = 'block';
    document.getElementById('quizResults').style.display = 'none';
    document.getElementById('restartQuiz').style.display = 'none';
    
    loadQuestion();
}

function restartQuizAnytime() {
    currentQuestionIndex = 0;
    quizScore = 0;
    selectedAnswer = null;
    
    // Generate new random questions
    generateQuizQuestions();
    
    // Reset UI to initial state
    document.querySelector('.quiz-question').style.display = 'block';
    document.querySelector('.quiz-controls').style.display = 'block';
    document.getElementById('quizResults').style.display = 'none';
    document.getElementById('restartQuiz').style.display = 'none';
    document.getElementById('submitAnswer').style.display = 'inline-block';
    document.getElementById('nextQuestion').style.display = 'none';
    
    // Clear any feedback
    document.getElementById('quizFeedback').textContent = '';
    document.getElementById('quizFeedback').className = 'quiz-feedback';
    
    loadQuestion();
}

// Score management
function updateScore() {
    document.getElementById('score').textContent = score;
    
    // Save score to localStorage
    localStorage.setItem('angleAdventuresScore', score);
    
    // Check for achievements
    checkAchievements();
}

function checkAchievements() {
    if (score >= 100 && !localStorage.getItem('achievement100')) {
        showAchievement('Angle Explorer! 🏆', 'You scored 100 points!');
        localStorage.setItem('achievement100', 'true');
    }
    
    if (score >= 250 && !localStorage.getItem('achievement250')) {
        showAchievement('Angle Master! 🌟', 'You scored 250 points!');
        localStorage.setItem('achievement250', 'true');
    }
}

function showAchievement(title, message) {
    const achievement = document.createElement('div');
    achievement.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        color: white;
        padding: 20px;
        border-radius: 15px;
        font-size: 1.1em;
        font-weight: bold;
        z-index: 1000;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.5s ease;
        max-width: 300px;
    `;
    
    achievement.innerHTML = `
        <div style="font-size: 1.3em; margin-bottom: 5px;">${title}</div>
        <div>${message}</div>
    `;
    
    document.body.appendChild(achievement);
    
    setTimeout(() => {
        achievement.style.animation = 'slideOut 0.5s ease';
        setTimeout(() => {
            if (document.body.contains(achievement)) {
                document.body.removeChild(achievement);
            }
        }, 500);
    }, 3000);
}

// Load saved score on startup
document.addEventListener('DOMContentLoaded', function() {
    const savedScore = localStorage.getItem('angleAdventuresScore');
    if (savedScore) {
        score = parseInt(savedScore);
        updateScore();
    }
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    @keyframes fadeInOut {
        0%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        10%, 90% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    }
`;
document.head.appendChild(style);