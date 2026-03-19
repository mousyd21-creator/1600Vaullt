let questions = [];
let currentIndex = 0;
let selectedLetter = null;
let questionTimes = []; 
let timerInterval;
if (!sessionStorage.getItem('session_stats')) {
    sessionStorage.setItem('session_stats', JSON.stringify({
        correct: 0,
        incorrect: 0,
        total: 0
    }));
}

document.addEventListener('DOMContentLoaded', () => {
    const storedData = sessionStorage.getItem('filtered_results');
    
    if (storedData) {
        questions = JSON.parse(storedData);
        questionTimes = new Array(questions.length).fill(0); 
        renderSidebar();
        showQuestion(0);
    } else {
        document.querySelector('.question-stage').innerHTML = `
            <div style="text-align:center; padding-top: 50px;">
                <h1>No Questions Found</h1>
                <p>Please return to the dashboard and select your domains.</p>
                <button class="btn-nav btn-next" onclick="window.location.href='questions.html'">Go Back</button>
            </div>
        `;
    }

    document.getElementById('next-btn').onclick = nextQuestion;
    document.getElementById('prev-btn').onclick = prevQuestion;
});

function renderSidebar() {
    const navGrid = document.getElementById('nav-grid');
    navGrid.innerHTML = '';

    questions.forEach((_, index) => {
        const div = document.createElement('div');
        div.className = 'nav-item';
        div.textContent = index + 1;
        div.addEventListener('click', () => showQuestion(index));
        navGrid.appendChild(div);
    });
    if (navGrid.children[0]) {
        navGrid.children[0].classList.add('active');
    }
}

function showQuestion(index) {
    currentIndex = index;
    selectedLetter = null;
    const q = questions[index];

    // Highlight active sidebar item
    document.querySelectorAll('.nav-item').forEach((nav, idx) => {
        nav.classList.toggle('active', idx === index);
    });

    document.getElementById('q-domain').textContent = q.domain;
    
    const explanationArea = document.getElementById('explanation-area');
    if (explanationArea) explanationArea.style.display = 'none';

    const qTextContainer = document.getElementById('q-text');
    let content = "";
    const passageText = q.paragraph || q.question.paragraph;

    if (passageText && passageText !== "null") {
        content += `<div class="stimulus-box" style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 25px; border-left: 5px solid #003366; line-height: 1.6;">${passageText}</div>`;
    }

    content += `<div class="main-question" style="font-weight: bold; font-size: 1.2rem; margin-bottom: 20px;">${q.question.question}</div>`;
    qTextContainer.innerHTML = content;

    const optionsContainer = document.getElementById('q-options');
    optionsContainer.innerHTML = '';

    Object.entries(q.question.choices).forEach(([letter, text]) => {
        const card = document.createElement('div');
        card.className = 'option-card';
        card.innerHTML = `<div class="option-letter">${letter}</div><div class="option-text">${text}</div>`;
        card.addEventListener('click', () => selectOption(card, letter));
        optionsContainer.appendChild(card);
    });

    if (window.MathJax) MathJax.typesetPromise();
    
    startQuestionTimer();
    document.querySelector('.question-stage').scrollTop = 0;
}

function selectOption(element, letter) {
    selectedLetter = letter;
    document.querySelectorAll('.option-card').forEach(card => {
        card.style.borderColor = '#e2e8f0';
        card.style.background = 'white';
        card.querySelector('.option-letter').style.background = 'transparent';
        card.querySelector('.option-letter').style.color = 'inherit';
    });

    element.style.borderColor = '#003366';
    element.style.background = '#f0f4f8';
    const letterCircle = element.querySelector('.option-letter');
    letterCircle.style.background = '#003366';
    letterCircle.style.color = 'white';
}

async function checkAnswer() {
    if (selectedLetter === null) {
        alert("Please select an answer choice!");
        return; 
    }

    const q = questions[currentIndex];
    const isCorrect = selectedLetter === q.question.correct_answer;

    // 1. Visual Sidebar Mark
    const navItems = document.getElementById('nav-grid').children;
    if (navItems[currentIndex]) {
        navItems[currentIndex].classList.add('answered-checked');
    }

    // 2. Update Session Storage
    let sessionData = JSON.parse(sessionStorage.getItem('session_stats'));
    sessionData.total += 1;
    if (isCorrect) {
        sessionData.correct += 1;
    } else {
        sessionData.incorrect += 1;
    }
    sessionStorage.setItem('session_stats', JSON.stringify(sessionData));

    // 3. Show Explanation (UI Logic)
    const explanationArea = document.getElementById('explanation-area');
    explanationArea.style.display = 'block';
    explanationArea.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 15px;">
            <span style="font-size: 1.5rem;">${isCorrect ? '✅' : '❌'}</span>
            <span style="font-weight: bold; color: ${isCorrect ? '#16a34a' : '#dc2626'}">
                ${isCorrect ? 'Correct!' : 'Incorrect. The correct answer is ' + q.question.correct_answer}
            </span>
        </div>
        <div style="line-height: 1.6; color: #334155;">
            <strong>Explanation:</strong><br>
            ${q.explanation || q.question.explanation || "No explanation available."}
        </div>
    `;

    if (window.MathJax) MathJax.typesetPromise();
}

function nextQuestion() {
    if (currentIndex < questions.length - 1) showQuestion(currentIndex + 1);
}

function prevQuestion() {
    if (currentIndex > 0) showQuestion(currentIndex - 1);
}

function startQuestionTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (!questionTimes[currentIndex]) questionTimes[currentIndex] = 0;
        questionTimes[currentIndex]++;
        updateTimerDisplay(questionTimes[currentIndex]);
    }, 1000);
}

function updateTimerDisplay(seconds) {
    const timer = document.getElementById('timer');
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    timer.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

let calculator = null;

function toggleCalculator() {
    injectCalculator(); 
    const modal = document.getElementById('calculator-modal');
    
    if (modal.style.display === 'none' || modal.style.display === '') {
        modal.style.display = 'block';
        
        if (!calculator) {
            var elt = document.getElementById('calculator-container');
            calculator = Desmos.GraphingCalculator(elt, {
                keypad: true,
                expressions: true,
                settingsMenu: false,
                smartGraphs: true
            });

            const resizeObserver = new ResizeObserver(() => {
                if (calculator) {
                    calculator.resize();
                }
            });
            resizeObserver.observe(modal);
        }
    } else {
        modal.style.display = 'none';
    }
}

function injectCalculator() {
    if (document.getElementById('calculator-modal')) return;

    const modalHtml = `
        <div id="calculator-modal" style="display:none; position:fixed; z-index:9999; left:100px; top:100px; width:600px; height:450px; min-width:350px; min-height:300px; background:white; border:2px solid #003366; border-radius:8px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); overflow:hidden; resize:both;">
            <div id="calc-header" style="background:#003366; color:white; padding:12px; display:flex; justify-content:space-between; align-items:center; cursor:move; user-select:none;">
                <span style="font-weight:bold; font-size:14px;">Graphing Calculator</span>
                <button onclick="toggleCalculator()" style="background:none; border:none; color:white; font-size:20px; cursor:pointer; line-height:1;">&times;</button>
            </div>
            <div id="calculator-container" style="width:100%; height:calc(100% - 45px);"></div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    setupDragging(document.getElementById('calculator-modal'));
}

function setupDragging(elmnt) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    const header = document.getElementById("calc-header");

    header.onmousedown = (e) => {
        if (e.target.tagName === 'BUTTON') return;

        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        
        document.onmouseup = () => {
            document.onmouseup = null;
            document.onmousemove = null;
        };

        document.onmousemove = (e) => {
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            
            elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
            elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
        };
    };
}
document.getElementById('finish-btn').addEventListener('click', async () => {
    const finishBtn = document.getElementById('finish-btn');
    finishBtn.textContent = "Saving...";
    finishBtn.style.opacity = "0.7";

    if (window.Clerk && Clerk.user) {
        try {
            await Clerk.user.reload();
            
            const currentSessions = Clerk.user.publicMetadata.sessionsCompleted || 0;
            
            await Clerk.user.update({
                publicMetadata: {
                    sessionsCompleted: currentSessions + 1,
                    lastActive: new Date().toISOString()
                }
            });
            
            console.log("Final session sync complete.");
        } catch (err) {
            console.error("Final sync failed:", err);
        }
    }

    window.location.href = 'dashboard.html'; 
});