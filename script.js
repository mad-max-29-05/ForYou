// Configuration
const START_DATE = new Date('2026-02-14T00:00:00'); // Updated to Feb 14, 2026
const REVEAL_IMAGE_PATH = 'romantic_surprise_photo_1779892818741.png';

// 1. Floating Hearts Background
function createHearts() {
    const container = document.getElementById('heart-container');
    const heartSymbols = ['❤️', '💖', '💗', '💓', '✨'];
    
    setInterval(() => {
        const heart = document.createElement('div');
        heart.classList.add('floating-heart');
        heart.innerHTML = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.fontSize = (Math.random() * 20 + 20) + 'px';
        heart.style.animationDuration = (Math.random() * 5 + 5) + 's';
        
        container.appendChild(heart);
        
        // Remove heart after animation
        setTimeout(() => {
            heart.remove();
        }, 10000);
    }, 450);
}

// 2. Relationship Timer
function updateTimer() {
    const now = new Date();
    let years = now.getFullYear() - START_DATE.getFullYear();
    let months = now.getMonth() - START_DATE.getMonth();
    let days = now.getDate() - START_DATE.getDate();
    let hours = now.getHours() - START_DATE.getHours();
    let minutes = now.getMinutes() - START_DATE.getMinutes();
    let seconds = now.getSeconds() - START_DATE.getSeconds();

    // Adjustment for negative values
    if (seconds < 0) {
        seconds += 60;
        minutes--;
    }
    if (minutes < 0) {
        minutes += 60;
        hours--;
    }
    if (hours < 0) {
        hours += 24;
        days--;
    }
    if (days < 0) {
        const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += lastMonth.getDate();
        months--;
    }
    if (months < 0) {
        months += 12;
        years--;
    }

    // Update the UI
    document.getElementById('years').innerText = String(years).padStart(2, '0');
    document.getElementById('months').innerText = String(months).padStart(2, '0');
    document.getElementById('days').innerText = String(days).padStart(2, '0');
    document.getElementById('hours').innerText = String(hours).padStart(2, '0');
    document.getElementById('minutes').innerText = String(minutes).padStart(2, '0');
    document.getElementById('seconds').innerText = String(seconds).padStart(2, '0');
}

// 3. Scratch Card Logic
function initScratchCard() {
    const canvas = document.getElementById('scratch-canvas');
    const ctx = canvas.getContext('2d');
    const instruction = document.getElementById('instruction');
    const revealImage = document.getElementById('reveal-image');

    // Set reveal image
    revealImage.style.backgroundImage = `url('${REVEAL_IMAGE_PATH}')`;

    // Draw scratchable layer
    ctx.fillStyle = '#ff69b4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add some pattern to the scratch layer
    ctx.strokeStyle = '#ff1493';
    ctx.lineWidth = 1;
    for(let i=0; i<canvas.width; i+=10) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }

    let isDrawing = false;
    let isRevealed = false;

    function checkScratchPercentage() {
        if (isRevealed) return;
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;
        let transparentPixels = 0;

        for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] === 0) transparentPixels++;
        }

        const percentage = (transparentPixels / (pixels.length / 4)) * 100;
        
        if (percentage >= 40) {
            revealFully();
        }
    }

    function revealFully() {
        isRevealed = true;
        canvas.style.transition = 'opacity 1s ease-out';
        canvas.style.opacity = '0';
        setTimeout(() => {
            canvas.style.display = 'none';
        }, 1000);
    }

    function scratch(e) {
        if (!isDrawing || isRevealed) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || e.touches[0].clientX) - rect.left;
        const y = (e.clientY || e.touches[0].clientY) - rect.top;

        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 25, 0, Math.PI * 2); // Slightly larger scratch
        ctx.fill();
        
        instruction.style.opacity = '0';
        
        // Check percentage after some movement
        checkScratchPercentage();
    }

    canvas.addEventListener('mousedown', () => isDrawing = true);
    canvas.addEventListener('touchstart', () => isDrawing = true);
    window.addEventListener('mouseup', () => isDrawing = false);
    window.addEventListener('touchend', () => isDrawing = false);
    
    canvas.addEventListener('mousemove', scratch);
    canvas.addEventListener('touchmove', (e) => {
        scratch(e);
        e.preventDefault();
    }, { passive: false });
}

// 4. Photo Carousel Dots
function initCarousel() {
    const carousel = document.querySelector('.photo-carousel');
    const dots = document.querySelectorAll('.dot');
    
    if(!carousel || dots.length === 0) return;

    carousel.addEventListener('scroll', () => {
        const index = Math.round(carousel.scrollLeft / carousel.clientWidth);
        dots.forEach((dot, i) => {
            if(i === index) dot.classList.add('active');
            else dot.classList.remove('active');
        });
    });
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
    createHearts();
    setInterval(updateTimer, 1000);
    updateTimer();
    initScratchCard();
    initCarousel();
});
