// Hello! Web Application Core Logic

// Language Data
const GREETINGS = [
    { id: 'en', lang: 'English', text: 'Hello!', sub: 'Connecting minds around the world with elegance and positivity.', flag: '🌐' },
    { id: 'ko', lang: '한국어', text: '안녕하세요!', sub: '반갑습니다! 세상을 밝히는 아름다운 인사입니다.', flag: '🇰🇷' },
    { id: 'es', lang: 'Español', text: '¡Hola!', sub: 'Un saludo cálido y lleno de energía positiva.', flag: '🇪🇸' },
    { id: 'fr', lang: 'Français', text: 'Bonjour!', sub: 'Une salutation élégante pour illuminer votre journée.', flag: '🇫🇷' },
    { id: 'de', lang: 'Deutsch', text: 'Hallo!', sub: 'Ein herzliches Willkommen aus aller Welt.', flag: '🇩🇪' },
    { id: 'ja', lang: '日本語', text: 'こんにちは！', sub: '心から温かいご挨拶をお届けします。', flag: '🇯🇵' },
    { id: 'zh', lang: '中文', text: '你好！', sub: '来自远方的热情问候与美好祝愿。', flag: '🇨🇳' },
    { id: 'it', lang: 'Italiano', text: 'Ciao!', sub: 'Un caloroso e gioioso saluto da tutti noi.', flag: '🇮🇹' },
    { id: 'pt', lang: 'Português', text: 'Olá!', sub: 'Uma saudação vibrante e cheia de boas energias.', flag: '🇧🇷' },
    { id: 'ru', lang: 'Русский', text: 'Привет!', sub: 'Тёплое приветствие со всех уголков мира.', flag: '🇷🇺' },
    { id: 'hi', lang: 'हिन्दी', text: 'नमस्ते!', sub: 'आपको हार्दिक शुभकामनाएं और नमस्कार।', flag: '🇮🇳' },
    { id: 'ar', lang: 'العربية', text: 'مرحبا!', sub: 'تحية طيبة ومليئة بالود والسلام.', flag: '🇦🇪' }
];

// Code Snippets Data
const CODE_SNIPPETS = {
    js: `// JavaScript\nconsole.log("Hello, World! 👋");\n\nfunction greet(name = "World") {\n    return \`Hello, \${name}!\`;\n}\nconsole.log(greet("Explorer"));`,
    python: `# Python\nprint("Hello, World! 👋")\n\ndef greet(name="World"):\n    return f"Hello, {name}!"\n\nprint(greet("Explorer"))`,
    rust: `// Rust\nfn main() {\n    println!("Hello, World! 👋");\n    let name = "Explorer";\n    println!("Hello, {}!", name);\n}`,
    html: `<!-- HTML5 -->\n<!DOCTYPE html>\n<html lang="en">\n<head>\n    <title>Hello!</title>\n</head>\n<body>\n    <h1>Hello, World! 👋</h1>\n</body>\n</html>`,
    cpp: `// C++\n#include <iostream>\n#include <string>\n\nint main() {\n    std::cout << "Hello, World! 👋" << std::endl;\n    return 0;\n}`
};

// State Variables
let currentLangIndex = 0;
let soundEnabled = false;
let audioCtx = null;

// DOM Elements
const mainGreeting = document.getElementById('main-greeting');
const subGreeting = document.getElementById('sub-greeting');
const langTag = document.getElementById('greeting-lang-tag');
const langPillsContainer = document.getElementById('lang-pills');
const speakBtn = document.getElementById('speak-btn');
const copyBtn = document.getElementById('copy-btn');
const burstBtn = document.getElementById('burst-btn');
const soundBtn = document.getElementById('sound-btn');
const themeBtn = document.getElementById('theme-btn');
const themeDropdown = document.getElementById('theme-dropdown');
const timeText = document.getElementById('time-text');
const codeDisplay = document.getElementById('code-display');
const codeTabs = document.getElementById('code-tabs');
const copyCodeBtn = document.getElementById('copy-code-btn');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// Sound Synth (Web Audio API)
function initAudio() {
    if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
            audioCtx = new AudioContext();
        }
    }
}

function playUiSound(freq = 440, type = 'sine', duration = 0.1) {
    if (!soundEnabled) return;
    try {
        initAudio();
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
        console.warn('Audio play error:', e);
    }
}

// Particle Canvas Implementation
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: null, y: null, radius: 150 };

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

class Particle {
    constructor(x, y, isBurst = false) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || Math.random() * canvas.height;
        this.size = Math.random() * (isBurst ? 4 : 2.5) + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.vx = isBurst ? (Math.random() - 0.5) * 8 : (Math.random() - 0.5) * 0.8;
        this.vy = isBurst ? (Math.random() - 0.5) * 8 : (Math.random() - 0.5) * 0.8;
        this.life = isBurst ? 100 : Infinity;
        this.maxLife = this.life;
        this.isBurst = isBurst;
    }

    draw() {
        const themeRgb = getComputedStyle(document.body).getPropertyValue('--particle-color').trim() || '139, 92, 246';
        let alpha = this.isBurst ? (this.life / this.maxLife) * 0.8 : 0.4;
        ctx.fillStyle = `rgba(${themeRgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
    }

    update() {
        if (this.isBurst) {
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.96;
            this.vy *= 0.96;
            this.life--;
            return;
        }

        // Ambient movement
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        // Mouse interaction
        if (mouse.x && mouse.y) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < mouse.radius) {
                let force = (mouse.radius - distance) / mouse.radius;
                let angle = Math.atan2(dy, dx);
                this.x -= Math.cos(angle) * force * 3;
                this.y -= Math.sin(angle) * force * 3;
            }
        }
    }
}

function initParticles() {
    particles = [];
    const particleCount = Math.floor((canvas.width * canvas.height) / 14000);
    for (let i = 0; i < Math.min(particleCount, 80); i++) {
        particles.push(new Particle());
    }
}
initParticles();

function triggerBurst(originX, originY) {
    const x = originX || canvas.width / 2;
    const y = originY || canvas.height / 2;
    for (let i = 0; i < 40; i++) {
        particles.push(new Particle(x, y, true));
    }
    playUiSound(880, 'triangle', 0.2);
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Connect close particles with subtle lines
    const themeRgb = getComputedStyle(document.body).getPropertyValue('--particle-color').trim() || '139, 92, 246';
    for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
            if (particles[a].isBurst || particles[b].isBurst) continue;
            let dx = particles[a].x - particles[b].x;
            let dy = particles[a].y - particles[b].y;
            let dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 110) {
                let opacity = 0.15 * (1 - dist / 110);
                ctx.strokeStyle = `rgba(${themeRgb}, ${opacity})`;
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(particles[b].x, particles[b].y);
                ctx.stroke();
            }
        }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].isBurst && particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }
    requestAnimationFrame(animateParticles);
}
animateParticles();

// Render Language Pills
function renderLangPills() {
    langPillsContainer.innerHTML = '';
    GREETINGS.forEach((item, index) => {
        const btn = document.createElement('button');
        btn.className = `lang-pill ${index === currentLangIndex ? 'active' : ''}`;
        btn.innerHTML = `${item.flag} ${item.lang}`;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', index === currentLangIndex);
        btn.addEventListener('click', () => setGreeting(index));
        langPillsContainer.appendChild(btn);
    });
}

function setGreeting(index) {
    currentLangIndex = index;
    const item = GREETINGS[index];
    
    // Animation transition
    mainGreeting.style.transform = 'scale(0.92)';
    mainGreeting.style.opacity = '0.5';

    setTimeout(() => {
        mainGreeting.textContent = item.text;
        subGreeting.textContent = item.sub;
        langTag.textContent = `${item.lang} • Greeting`;
        mainGreeting.style.transform = 'scale(1)';
        mainGreeting.style.opacity = '1';
    }, 150);

    renderLangPills();
    playUiSound(520, 'sine', 0.12);
}

// Text-to-Speech Vocal Greeting
function speakGreeting() {
    const item = GREETINGS[currentLangIndex];
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // Stop ongoing speech
        const utterance = new SpeechSynthesisUtterance(item.text);
        utterance.lang = item.id;
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
        playUiSound(600, 'sine', 0.15);
    } else {
        showToast('Speech synthesis not supported in this browser.');
    }
}

// Clipboard Helper
function copyToClipboard(text, successMsg) {
    navigator.clipboard.writeText(text).then(() => {
        showToast(successMsg);
        playUiSound(750, 'triangle', 0.15);
    }).catch(() => {
        showToast('Failed to copy to clipboard');
    });
}

// Toast Display
let toastTimeout = null;
function showToast(message) {
    toastMessage.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.hidden = true;
    }, 2500);
}

// Live UTC & Local Clock
function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour12: false });
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
    timeText.textContent = `${timeStr} (${timeZone})`;
}
setInterval(updateClock, 1000);
updateClock();

// Theme Dropdown & Handler
themeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    themeDropdown.hidden = !themeDropdown.hidden;
    playUiSound(400, 'sine', 0.08);
});

document.addEventListener('click', () => {
    themeDropdown.hidden = true;
});

document.querySelectorAll('.theme-option').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const theme = btn.getAttribute('data-set-theme');
        document.body.setAttribute('data-theme', theme);
        
        document.querySelectorAll('.theme-option').forEach(opt => opt.classList.remove('active'));
        btn.classList.add('active');

        const themeLabels = {
            cyber: 'Cyber Neon',
            aurora: 'Aurora Emerald',
            sunset: 'Sunset Glow',
            solar: 'Solar Gold',
            cosmic: 'Deep Cosmic'
        };
        document.querySelector('.theme-name').textContent = themeLabels[theme] || 'Theme';
        
        playUiSound(650, 'sine', 0.15);
        triggerBurst();
    });
});

// Sound Toggle
soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundBtn.querySelector('.sound-icon').textContent = soundEnabled ? '🔊' : '🔇';
    soundBtn.style.borderColor = soundEnabled ? 'var(--primary-glow)' : 'rgba(255, 255, 255, 0.1)';
    if (soundEnabled) {
        initAudio();
        playUiSound(800, 'sine', 0.2);
        showToast('Sound feedback enabled');
    } else {
        showToast('Sound muted');
    }
});

// Action Buttons Event Listeners
speakBtn.addEventListener('click', speakGreeting);

copyBtn.addEventListener('click', () => {
    const item = GREETINGS[currentLangIndex];
    copyToClipboard(item.text, `Copied "${item.text}" to clipboard!`);
});

burstBtn.addEventListener('click', (e) => {
    const rect = burstBtn.getBoundingClientRect();
    triggerBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
});

// Screen click burst effect
document.getElementById('hero-card').addEventListener('click', (e) => {
    if (e.target.closest('button') || e.target.closest('.lang-pill')) return;
    triggerBurst(e.clientX, e.clientY);
});

// Code Showcase Handler
codeTabs.addEventListener('click', (e) => {
    if (e.target.classList.contains('tab-btn')) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        const lang = e.target.getAttribute('data-lang');
        codeDisplay.textContent = CODE_SNIPPETS[lang] || '';
        playUiSound(480, 'sine', 0.08);
    }
});

copyCodeBtn.addEventListener('click', () => {
    copyToClipboard(codeDisplay.textContent, 'Code snippet copied!');
});

// Initialization
renderLangPills();
