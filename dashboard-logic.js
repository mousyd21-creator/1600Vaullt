window.addEventListener('load',async () => {
    await Clerk.load();
    if (!Clerk.user) {
        window.location.href = "index.html";
        alert('PLEASE LOG IN FIRST')
        return;
    }
    const sessionData = JSON.parse(sessionStorage.getItem('session_stats')) || { correct: 0, incorrect: 0, total: 0 };

    const total = sessionData.total;
    const correct = sessionData.correct;
    const incorrect = sessionData.incorrect;

    document.getElementById('total-attempted').textContent = total;
    document.getElementById('correct-count').textContent = `${correct} Correct`;
    document.getElementById('incorrect-count').textContent = `${incorrect} Wrong`;
    
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    document.getElementById('accuracy-pct').textContent = `${accuracy}%`;

    const slider = document.getElementById('score-slider');
    const sliderVal = document.getElementById('slider-val');
    const finalScore = document.getElementById('final-score');

    slider.addEventListener('input', () => {
        const val = parseInt(slider.value);
        sliderVal.textContent = `${val} Questions Correct`;

        let predicted = 400 + (val * 12.24); 
        predicted = Math.round(predicted / 10) * 10;
        
        if (predicted > 1600) predicted = 1600;
        finalScore.textContent = predicted;
    });
});