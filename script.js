const string = document.getElementById("pullString");
const shade = document.querySelector(".shade");
const lampWrapper = document.getElementById("lampWrapper");
const contentBox = document.getElementById("contentBox");
const loginBtn = document.querySelector(".login-btn");
const passwordInput = document.getElementById('passwordInput');
const eyes = document.querySelectorAll(".eye");
const face = document.querySelector(".face");
const lightBeam = document.querySelector(".light-beam");

let lampOn = false;
let isShy = false;

// Sound Effect
function playClickSound() {
    // Check if AudioContext is supported
    if (!window.AudioContext && !window.webkitAudioContext) return;
    
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.15);
}

// Handle Toggle
function toggleLamp(e) {
    if(e) e.preventDefault(); // Prevent double firing on touch devices if mixing events
    playClickSound();
    
    lampOn = !lampOn;

    // String Animation
    string.classList.remove("bounce");
    void string.offsetWidth; // Trigger reflow to restart animation
    string.classList.add("bounce");

    // Visual States
    shade.classList.toggle("glow", lampOn);
    lightBeam.classList.toggle("on", lampOn);
    eyes.forEach(eye => eye.classList.toggle("light", lampOn));
    
    // Layout Movement
    // Center removes, Left adds. 
    // CSS Media Queries handle the actual position (Left vs Top)
    lampWrapper.classList.toggle("center", !lampOn);
    lampWrapper.classList.toggle("left", lampOn);
    
    contentBox.classList.toggle("show", lampOn);
}

// Event Listeners
string.addEventListener("click", toggleLamp);
string.addEventListener("touchstart", toggleLamp, {passive: false});

// Privacy Mode (Shy Eyes)
passwordInput.addEventListener('focus', () => {
    isShy = true;
    eyes.forEach(eye => {
        eye.classList.add('shy');
        eye.style.transform = 'translate(0,0)'; // Reset position
    });
    face.classList.add('shy-face');
});

passwordInput.addEventListener('blur', () => {
    isShy = false;
    eyes.forEach(eye => eye.classList.remove('shy'));
    face.classList.remove('shy-face');
});

// Login Button Logic
loginBtn.addEventListener("click", (e) => {
    e.preventDefault(); // Prevent form submit refresh
    loginBtn.innerHTML = ""; 
    loginBtn.classList.add("loading");
    
    // Create spinner manually since innerHTML was cleared
    const spinner = document.createElement("div");
    spinner.style.width = "15px";
    spinner.style.height = "15px";
    spinner.style.border = "3px solid #fff";
    spinner.style.borderTop = "3px solid transparent";
    spinner.style.borderRadius = "50%";
    spinner.style.animation = "spin 1s linear infinite";
    spinner.style.margin = "0 auto";
    
    // Define keyframes for spinner in JS or rely on CSS
    const styleSheet = document.styleSheets[0];
    try {
        styleSheet.insertRule(`@keyframes spin {0% {transform: rotate(0deg);} 100% {transform: rotate(360deg);}}`, styleSheet.cssRules.length);
    } catch(e){} // Ignore if already exists

    loginBtn.appendChild(spinner);

    setTimeout(() => {
        loginBtn.classList.remove("loading");
        loginBtn.innerHTML = "Login";
        
        if (passwordInput.value !== "1234") {
            contentBox.classList.add("shake");
            setTimeout(() => contentBox.classList.remove("shake"), 500);
            passwordInput.value = "";
            passwordInput.focus();
        } else {
            alert("Welcome back!");
        }
    }, 1500);
});

// Eye Tracking
document.addEventListener("mousemove", (e) => {
    if (isShy) return; 

    eyes.forEach(eye => {
        const rect = eye.getBoundingClientRect();
        const eyeX = rect.left + rect.width / 2;
        const eyeY = rect.top + rect.height / 2;

        const angle = Math.atan2(e.clientY - eyeY, e.clientX - eyeX);
        const dist = 3; 
        
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist;
        
        eye.style.transform = `translate(${x}px, ${y}px)`;
    });
});