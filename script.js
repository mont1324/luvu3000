// Start Date
const startDate = new Date("December 6, 2025 00:00:00");

// ===========================
//  CONFIGURATION
// ===========================
const CORRECT_CODE = "0612";
const STORAGE_KEY = "anniversary_unlocked";
const LAST_VISIT_KEY = "anniversary_visit";
const WRONG_ATTEMPTS_KEY = "wrong_attempts";
const MAX_WRONG_ATTEMPTS = 5;

// ===========================
//  UTILITY FUNCTIONS
// ===========================
function hapticFeedback(duration = 20) {
    if("vibrate" in navigator) navigator.vibrate(duration);
}

function playSoundEffect(frequency = 800, duration = 100) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch(e) { console.log("Sound effect disabled"); }
}

function debounce(func, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    };
} 

// YOUR IMAGES - Gallery
const galleryImages = [
    "https://img2.pic.in.th/ezgif-5dadcc0530a5ad2c.gif",
    "https://img5.pic.in.th/file/secure-sv1/9a9b8826958e62d69.jpg",
    "https://img5.pic.in.th/file/secure-sv1/8bba9bb7d3128f8cc.jpg",
    "https://img2.pic.in.th/7d2c20d3206cd9a92.jpg",
    "https://img5.pic.in.th/file/secure-sv1/6e9df3dee324594e6.jpg",
    "https://img2.pic.in.th/555.jpg",
    "https://img2.pic.in.th/444.jpg",
    "https://img5.pic.in.th/file/secure-sv1/3526c380d3b08d2db.jpg",
    "https://img2.pic.in.th/2d58feed17217cf30.jpg",
    "https://img5.pic.in.th/file/secure-sv1/149c8b94d5f0a7a96.jpg",
    "https://img2.pic.in.th/IMG_99246cb46a41bda8c503.jpeg",
    "https://img5.pic.in.th/file/secure-sv1/IMG_9923fc5dc0611d5689ab.jpeg",
    "https://img2.pic.in.th/IMG_9922407db2ef37eb47b6.jpeg",
    "https://img5.pic.in.th/file/secure-sv1/IMG_9921f5d805c6b4e0cebf.jpeg",
    "https://img2.pic.in.th/IMG_9920.jpeg",
    "https://img5.pic.in.th/file/secure-sv1/IMG_991954700bd5e6fa3385.jpeg",
    "https://img2.pic.in.th/IMG_9918.jpeg",
    "https://img5.pic.in.th/file/secure-sv1/IMG_9917d1c39bb0dc651be8.jpeg"
];

// ===========================
//  INIT GALLERY
// ===========================
const galleryContainer = document.getElementById('gallery-container');
if(galleryContainer) {
    galleryImages.forEach((src, index) => {
        const item = document.createElement('div');
        item.className = `gallery-item ${index % 2 === 0 ? 'rotate-1' : '-rotate-1'}`;
        
        const frameDiv = document.createElement('div');
        frameDiv.className = 'image-frame image-loading';
        
        const img = document.createElement('img');
        img.src = src;
        img.className = 'image-fit';
        img.loading = 'lazy';
        img.alt = `Us ${index+1}`;
        
        // Handle image load success/error
        img.onload = function() {
            frameDiv.classList.remove('image-loading');
            hapticFeedback(5);
        };
        img.onerror = function() {
            frameDiv.classList.remove('image-loading');
            frameDiv.style.background = '#f0f0f0';
            frameDiv.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;color:#999;font-size:12px;">Image unavailable</div>';
        };
        
        frameDiv.appendChild(img);
        item.appendChild(frameDiv);
        
        const caption = document.createElement('p');
        caption.className = 'text-center font-hand text-gray-500 mt-3';
        caption.textContent = `Memory #${index + 1} ✨`;
        item.appendChild(caption);
        
        galleryContainer.appendChild(item);
    });
}

// ===========================
//  PRESENT BOX LOGIC & MUSIC
// ===========================
let isPlaying = false;

function openGift() {
    const intro = document.getElementById('intro-screen');
    const lock = document.getElementById('lock-screen');
    const envelope = document.querySelector('.envelope-container');
    const musicIcon = document.getElementById('music-icon');
    
    if(!intro || !lock || !envelope || !musicIcon) return;
    
    hapticFeedback([50, 30, 50]);
    envelope.classList.add('open-envelope');
    
    const music = document.getElementById('bg-music');
    if(music) {
        music.volume = 0.4;
        const playPromise = music.play();
        if(playPromise !== undefined) {
            playPromise.then(() => {
                isPlaying = true;
                musicIcon.className = "fas fa-pause text-xl";
                musicIcon.parentElement.classList.add('animate-pulse-soft');
            }).catch(error => {
                console.log("Music play failed:", error);
            });
        }
    }

    setTimeout(() => {
        intro.style.opacity = '0';
        lock.classList.remove('hidden');
        
        setTimeout(() => {
            intro.classList.add('hidden');
            lock.classList.remove('opacity-0');
        }, 500);
    }, 1500);
}

// ===========================
//  PASSCODE LOGIC
// ===========================
let input = "";
let wrongAttempts = parseInt(localStorage.getItem(WRONG_ATTEMPTS_KEY) || '0');
const dots = document.querySelectorAll('.dot');
const lockScreen = document.getElementById('lock-screen');
const mainApp = document.getElementById('main-app');

function pressKey(key) {
    if(isLocked()) return;
    if(input.length < 4) {
        input += key;
        hapticFeedback(15);
        updateDots();
        if(input.length === 4) setTimeout(checkCode, 300);
    }
}

function deleteKey() {
    if(isLocked()) return;
    if(input.length > 0) {
        input = input.slice(0, -1);
        hapticFeedback(10);
        updateDots();
    }
}

function isLocked() {
    return wrongAttempts >= MAX_WRONG_ATTEMPTS;
}

function updateAttemptsDisplay() {
    const attemptsMsg = document.getElementById('attempts-message');
    const remainingAttempts = MAX_WRONG_ATTEMPTS - wrongAttempts;
    
    if(isLocked()) {
        if(attemptsMsg) {
            attemptsMsg.textContent = "🔒 Oops! Too many wrong attempts 💔";
            attemptsMsg.classList.remove('hidden');
            attemptsMsg.style.background = 'linear-gradient(135deg, rgba(255,107,107,0.2) 0%, rgba(255,154,158,0.2) 100%)';
            attemptsMsg.style.border = '2px solid rgba(255,107,107,0.5)';
            attemptsMsg.style.color = '#ff6b6b';
            attemptsMsg.style.fontWeight = 'bold';
        }
        disableKeypad(true);
    } else if(wrongAttempts > 0) {
        if(attemptsMsg) {
            attemptsMsg.textContent = `⚠️ ${remainingAttempts} attempt${remainingAttempts !== 1 ? 's' : ''} remaining 💕`;
            attemptsMsg.classList.remove('hidden');
            attemptsMsg.style.background = 'linear-gradient(135deg, rgba(255,193,7,0.2) 0%, rgba(255,152,0,0.2) 100%)';
            attemptsMsg.style.border = '2px solid rgba(255,193,7,0.5)';
            attemptsMsg.style.color = '#ff9800';
            attemptsMsg.style.fontWeight = 'bold';
        }
    } else {
        if(attemptsMsg) {
            attemptsMsg.classList.add('hidden');
        }
    }
}

function disableKeypad(disabled) {
    const buttons = lockScreen.querySelectorAll('button[onclick*="pressKey"], button[onclick*="deleteKey"]');
    buttons.forEach(btn => {
        btn.disabled = disabled;
        if(disabled) {
            btn.style.opacity = '0.4';
            btn.style.cursor = 'not-allowed';
            btn.style.pointerEvents = 'none';
        } else {
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.style.pointerEvents = 'auto';
        }
    });
}

function updateDots() {
    dots.forEach((dot, i) => {
        if(i < input.length) {
            dot.classList.add('filled');
        } else {
            dot.classList.remove('filled');
        }
    });
}

function checkCode() {
    if(input === CORRECT_CODE) {
        // Reset wrong attempts on correct code
        wrongAttempts = 0;
        localStorage.removeItem(WRONG_ATTEMPTS_KEY);
        updateAttemptsDisplay();
        
        playSoundEffect(1000, 150);
        hapticFeedback([100, 50, 100]);
        localStorage.setItem(STORAGE_KEY, 'true');
        localStorage.setItem(LAST_VISIT_KEY, new Date().toISOString());
        
        launchConfetti();
        lockScreen.style.opacity = '0';
        lockScreen.style.transform = 'translateY(-50px) scale(0.9)';
        
        setTimeout(() => {
            lockScreen.classList.add('hidden');
            mainApp.classList.remove('hidden');
            setTimeout(() => {
                mainApp.classList.remove('opacity-0', 'scale-95');
                updateLoveCounter();
            }, 50);
        }, 500);
    } else {
        wrongAttempts++;
        localStorage.setItem(WRONG_ATTEMPTS_KEY, wrongAttempts.toString());
        updateAttemptsDisplay();
        
        playSoundEffect(300, 200);
        hapticFeedback([50, 100, 50, 100]);
        const panel = lockScreen.querySelector('.cute-lock-panel');
        if(panel) panel.classList.add('shake-error');
        setTimeout(() => {
            panel.classList.remove('shake-error');
            input = "";
            updateDots();
            
            if(isLocked()) {
                hapticFeedback([200, 100, 200, 100, 200]);
            }
        }, 500);
    }
}

// Keyboard support
document.addEventListener('keydown', (e) => {
    if(lockScreen.classList.contains('hidden')) return;
    if(isLocked()) return;
    
    if(e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        pressKey(e.key);
    } else if(e.key === 'Backspace') {
        e.preventDefault();
        deleteKey();
    } else if(e.key === 'Enter') {
        e.preventDefault();
        if(input.length === 4) checkCode();
    }
});

// ===========================
//  CONFETTI
// ===========================
let confettiActive = false;
function launchConfetti() {
    if(confettiActive) return;
    confettiActive = true;
    
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 99 };
    function randomInRange(min, max) { return Math.random() * (max - min) + min; }

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) {
            clearInterval(interval);
            confettiActive = false;
            return;
        }
        const particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: ['#ff9a9e', '#fad0c4', '#a18cd1'] }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: ['#ff9a9e', '#fad0c4', '#a18cd1'] }));
    }, 250);
}

// ===========================
//  TAB SWITCHING
// ===========================
const tabs = ['home', 'gallery', 'letter'];
const indicator = document.getElementById('tab-indicator');

function switchTab(index, tabName) {
    hapticFeedback(10);
    indicator.style.transform = `translateX(${index * 100}%)`;
    document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
        if(idx === index) btn.classList.add('tab-active');
        else btn.classList.remove('tab-active');
    });
    
    // Smooth transition for tab content
    document.querySelectorAll('.tab-content').forEach(el => {
        el.classList.add('hidden');
    });
    
    const activeContent = document.getElementById(`tab-${tabName}`);
    if(activeContent) {
        activeContent.classList.remove('hidden');
    }
}

// ===========================
//  ENVELOPE LOGIC
// ===========================
let isOpen = false;
function toggleLetter() {
    const flap = document.getElementById('envelope-flap');
    const paper = document.getElementById('paper');
    if(!flap || !paper) return;
    
    hapticFeedback(20);
    
    if(!isOpen) {
        flap.style.transform = 'rotateX(180deg)';
        setTimeout(() => {
            paper.style.transform = 'translateY(-150px)';
            paper.style.opacity = '1';
            paper.style.zIndex = '40';
        }, 300);
        isOpen = true;
    } else {
        paper.style.transform = 'translateY(-10px)';
        paper.style.opacity = '0';
        paper.style.zIndex = '10';
        setTimeout(() => {
            flap.style.transform = 'rotateX(0deg)';
        }, 400);
        isOpen = false;
    }
}

// ===========================
//  MUSIC TOGGLE
// ===========================
const music = document.getElementById('bg-music');
function toggleMusic() {
    const icon = document.getElementById('music-icon');
    if(!music || !icon) return;
    
    hapticFeedback(15);
    
    if(isPlaying) {
        music.pause();
        icon.className = "fas fa-music text-xl";
        icon.parentElement.classList.remove('animate-pulse-soft');
    } else {
        const playPromise = music.play();
        if(playPromise !== undefined) {
            playPromise.catch(e => console.log("Music play failed:", e));
        }
        icon.className = "fas fa-pause text-xl";
        icon.parentElement.classList.add('animate-pulse-soft');
    }
    isPlaying = !isPlaying;
}

// ===========================
//  LOVE COUNTER - REAL TIME
// ===========================
let lastMilestone = 0;
function updateLoveCounter(){
    const now = new Date();
    const diff = now - startDate;

    const days = Math.floor(diff/(1000*60*60*24));
    const hours = Math.floor((diff/(1000*60*60))%24);
    const minutes = Math.floor((diff/(1000*60))%60);
    const seconds = Math.floor((diff/1000)%60);

    // Live counter display
    const liveCounterEl = document.getElementById('liveCounter');
    if(liveCounterEl) {
        liveCounterEl.innerHTML = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }

    // Months format
    const months = Math.floor(days/30);
    const remainDays = days % 30;
    const monthFormatEl = document.getElementById('monthFormat');
    if(monthFormatEl) {
        monthFormatEl.innerHTML = `💞 ${months} Months ${remainDays} Days`;
    }

    // Next anniversary
    const nextMonth = new Date(startDate);
    nextMonth.setMonth(startDate.getMonth()+months+1);
    const nextDiff = nextMonth - now;
    const nextDays = Math.floor(nextDiff/(1000*60*60*24));
    const nextAnniversaryEl = document.getElementById('nextAnniversary');
    if(nextAnniversaryEl) {
        nextAnniversaryEl.innerHTML = `🗓 Next Anniversary in ${Math.max(0, nextDays)} days`;
    }

    // Milestone celebrations (debounced)
    if(days > 0) {
        if((days % 30 === 0 || days % 100 === 0 || days % 365 === 0) && days !== lastMilestone) {
            lastMilestone = days;
            launchConfetti();
            playSoundEffect(1200, 300);
            hapticFeedback([100, 50, 100, 50, 100]);
        }
    }
}

setInterval(updateLoveCounter, 1000);

// ===========================
//  VOICE MESSAGE SYSTEM
// ===========================
function playVoiceMessage(){
    const voice = document.getElementById('voice-message');
    const voiceBtn = document.getElementById('voice-btn');
    const bgMusic = document.getElementById('bg-music');
    const waveform = document.getElementById('waveform');
    const secret = document.getElementById('secretReveal');

    if(!voice) {
        console.error("Voice element not found");
        return;
    }

    // Check if voice has a valid source or src attribute
    if(!voice.src && (!voice.querySelector('source') || !voice.querySelector('source').src)) {
        console.warn("Voice message file not configured - showing secret message");
        if(secret) secret.classList.remove('hidden');
        if(voiceBtn) {
            voiceBtn.textContent = "💭 No voice recorded";
            voiceBtn.style.opacity = "0.6";
            voiceBtn.style.cursor = "not-allowed";
            setTimeout(() => {
                voiceBtn.textContent = "🎙 Play My Voice 💕";
                voiceBtn.style.opacity = "1";
                voiceBtn.style.cursor = "pointer";
            }, 2000);
        }
        return;
    }

    // Toggle pause/play - if currently playing, pause it
    if(!voice.paused && !voice.ended) {
        voice.pause();
        voice.currentTime = 0; // Reset to beginning when paused
        if(voiceBtn) {
            voiceBtn.disabled = false;
            voiceBtn.textContent = "🎙 Play My Voice 💕";
            voiceBtn.style.background = "linear-gradient(135deg, rgba(255,200,200,0.6) 0%, rgba(255,230,230,0.5) 100%)";
        }
        if(waveform) waveform.classList.add('hidden');
        if(bgMusic) bgMusic.volume = 0.4;
        hapticFeedback(15);
        console.log("Voice message stopped");
        return;
    }

    // If ended, reset it
    if(voice.ended) {
        voice.currentTime = 0;
    }

    if(voiceBtn) voiceBtn.disabled = false;
    if(bgMusic) bgMusic.volume = 0.2;
    if(waveform) waveform.classList.remove('hidden');
    hapticFeedback(25);

    const playPromise = voice.play();
    if(playPromise !== undefined) {
        playPromise.then(() => {
            playSoundEffect(800, 50);
            console.log("Voice message playing");
            if(voiceBtn) {
                voiceBtn.textContent = "⏸ Stop Voice";
                voiceBtn.style.background = "linear-gradient(135deg, rgba(255,180,180,0.7) 0%, rgba(255,200,200,0.6) 100%)";
            }
            
            // Animated hearts - only when audio successfully plays
            for(let i=0; i<20; i++){
                setTimeout(() => {
                    const heart = document.createElement("div");
                    heart.innerHTML = "💖";
                    heart.style.position = "fixed";
                    heart.style.left = Math.random()*100 + "%";
                    heart.style.bottom = "0px";
                    heart.style.fontSize = (Math.random()*20+10) + "px";
                    heart.style.animation = "floatUp 4s linear forwards";
                    heart.style.zIndex = "100";
                    document.body.appendChild(heart);
                    setTimeout(() => heart.remove(), 4000);
                }, i * 100); // Staggered timing for smoother effect
            }
        }).catch(e => {
            console.error("Voice play error:", e);
            if(waveform) waveform.classList.add('hidden');
            if(bgMusic) bgMusic.volume = 0.4;
            if(secret) secret.classList.remove('hidden');
            if(voiceBtn) {
                voiceBtn.textContent = "❌ Can't play";
                setTimeout(() => {
                    voiceBtn.textContent = "🎙 Play My Voice 💕";
                    voiceBtn.disabled = false;
                }, 2000);
            }
        });
    }

    voice.onended = function(){
        const voiceBtn = document.getElementById('voice-btn');
        const bgMusic = document.getElementById('bg-music');
        const waveform = document.getElementById('waveform');
        const secret = document.getElementById('secretReveal');
        
        if(bgMusic) bgMusic.volume = 0.4;
        if(waveform) waveform.classList.add('hidden');
        if(voiceBtn) {
            voiceBtn.disabled = false;
            voiceBtn.textContent = "🎙 Play My Voice 💕";
            voiceBtn.style.background = "linear-gradient(135deg, rgba(255,200,200,0.6) 0%, rgba(255,230,230,0.5) 100%)";
        }
        hapticFeedback(20);
        if(secret) secret.classList.remove('hidden');
        console.log("Voice message finished");
    }
}

// Heart animation
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        0% {
            opacity: 1;
            transform: translateY(0) rotate(0deg);
        }
        100% {
            opacity: 0;
            transform: translateY(-100vh) rotate(360deg);
        }
    }
`;
document.head.appendChild(style);

// ===========================
//  INITIALIZATION & AUTO-UNLOCK
// ===========================
window.addEventListener('load', () => {
    const isUnlocked = localStorage.getItem(STORAGE_KEY);
    const lastVisit = localStorage.getItem(LAST_VISIT_KEY);
    
    // Initialize attempts display
    updateAttemptsDisplay();
    
    updateLoveCounter();
    
    // Auto-unlock for returning users
    if(isUnlocked === 'true') {
        // Auto-play music on return visit if user already unlocked
        setTimeout(() => {
            const music = document.getElementById('bg-music');
            if(music) {
                music.volume = 0.4;
                const playPromise = music.play();
                if(playPromise !== undefined) {
                    playPromise.then(() => {
                        isPlaying = true;
                        const icon = document.getElementById('music-icon');
                        if(icon) {
                            icon.className = "fas fa-pause text-xl";
                            icon.parentElement.classList.add('animate-pulse-soft');
                        }
                    }).catch(e => console.log("Auto-play failed:", e));
                }
            }
        }, 500);
    }
    
    // Add focus event to show gift if user returns
    window.addEventListener('focus', () => {
        if(isUnlocked === 'true') {
            const intro = document.getElementById('intro-screen');
            const mainApp = document.getElementById('main-app');
            const lockScreen = document.getElementById('lock-screen');
            
            if(intro && !intro.classList.contains('hidden')) {
                setTimeout(() => {
                    openGift();
                }, 300);
            }
        }
    });
});
