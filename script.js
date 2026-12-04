// Función global inmediata para cerrar la pantalla inicial sin demoras
window.entrarAlSantuario = function () {
    const overlay = document.getElementById('welcomeOverlay');
    if (overlay) {
        overlay.classList.add('fade-out');
        overlay.style.opacity = '0';
        overlay.style.visibility = 'hidden';
        overlay.style.pointerEvents = 'none';
        overlay.style.display = 'none';
    }
};

const canvas = document.getElementById('zenCanvas');
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;
let t = 0;

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// ==========================================
// 1. MENSAJES PERSONALIZADOS PARA KATHERINE
// ==========================================
const mensajesParaKatherine = [
    "Como siempre dijo ujum ... (Todo tiene solucion , absolutamente todo!!)",
    "Poco a poco lo bueno tarda asique note desanimes",
    "Me pareciste rara cuando te conoci y muuy interesante no cambies numca jsj",
    "Casi numca suelo saber expresarme pero quiero que sepas que te admiro mucho y me gusta verte feliz",
    "Tus gustos musicales son geniales !! (Tenia que decirlo jsjkj)",
    "Tu puedes con la biologia no dejes que la biologia te gane",
    "Lo antisocial que eres va conmtigo y me gusta que seas asi ",
    "No olvides tomar awuita y comer bien (cuidate ya te dije)",
    "Si tienes un dia pesado recuerda que cuentas conmigo no siempre sabre que decir pero estare ahi",
    "Admiro que apesar de todo sigues siendo igual de autentica y rarita..que cuando te conoci jsj",
    "Relajate y piensa en todo lo que ya as logrado ¡¡Tu puedes cuyi !!"
];

// ==========================================
// 2. CARGA DE TU IMAGEN DE FONDO (ft.jpg)
// ==========================================
const bgStatusHint = document.getElementById('bgStatusHint');
const candidateSources = ['./ft.jpg', 'ft.jpg', './fts/ft.jpg', 'fts/ft.jpg'];
const bgImage = new Image();
let bgLoaded = false;
let candidateIdx = 0;

function tryNextBgSource() {
    if (candidateIdx >= candidateSources.length) {
        if (bgStatusHint) {
            bgStatusHint.textContent = 'No se pudo cargar ft.jpg. Revisa que el archivo exista y no esté dañado.';
            bgStatusHint.classList.remove('hidden');
        }
        return;
    }
    bgImage.src = candidateSources[candidateIdx++];
}

bgImage.onload = () => {
    if (bgImage.naturalWidth > 0) {
        bgLoaded = true;
        if (bgStatusHint) {
            bgStatusHint.classList.add('hidden');
        }
    } else {
        tryNextBgSource();
    }
};

bgImage.onerror = () => {
    tryNextBgSource();
};

tryNextBgSource();

// ==========================================
// 3. LINTERNAS, PÉTALOS DE CEREZO Y LLUVIA CHILL OUT
// ==========================================
const lanterns = [];
const petals = [];
const raindrops = [];
let nightOverlayAlpha = 0;
let chillOverlayAlpha = 0;
let isPlaying = false;
let isRaining = false;

const laneCount = 7;
let nextLaneIndex = 0;

function createOrderedLantern(customX = null, customY = null, label = '') {
    const lane = nextLaneIndex % laneCount;
    nextLaneIndex++;

    const playableLeft = width * 0.16;
    const playableWidth = width * 0.68;
    const laneWidth = playableWidth / laneCount;

    const baseX = customX !== null
        ? customX
        : playableLeft + lane * laneWidth + laneWidth * 0.5 + (Math.random() * 10 - 5);

    const startY = customY !== null
        ? customY
        : height * 0.68 + Math.random() * 20;

    return {
        x: baseX,
        y: startY,
        size: label ? 11.5 : (8.5 + Math.random() * 4),
        vy: 0.34 + Math.random() * 0.12,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.008,
        alpha: 0.95,
        label
    };
}

function spawnLanternBatch() {
    for (let i = 0; i < 5; i++) {
        lanterns.push(createOrderedLantern(null, height * (0.34 + i * 0.08)));
    }
}

setInterval(() => {
    if (isPlaying && lanterns.length < 12) {
        lanterns.push(createOrderedLantern());
    }
}, 2400);

class Petal {
    constructor(initial = false) {
        this.reset(initial);
    }
    reset(initial = false) {
        this.x = Math.random() * (width + 80) - 40;
        this.y = initial ? Math.random() * height : -18 - Math.random() * 45;
        this.r = 3.5 + Math.random() * 4.2;
        this.vy = 0.58 + Math.random() * 0.72;
        this.vx = -0.35 + Math.random() * 0.7;
        this.sway = Math.random() * Math.PI * 2;
        this.spin = Math.random() * Math.PI * 2;
        this.spinSpeed = (Math.random() * 0.025 + 0.01) * (Math.random() < 0.5 ? 1 : -1);
    }
    update() {
        this.y += this.vy;
        this.sway += 0.018;
        this.spin += this.spinSpeed;
        this.x += this.vx + Math.sin(this.sway) * 0.68;

        if (this.y > height + 20) {
            this.reset(false);
        }
    }
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.spin);

        const grad = ctx.createLinearGradient(-this.r, -this.r * 0.5, this.r, this.r * 0.5);
        grad.addColorStop(0, 'rgba(255, 224, 234, 0.92)');
        grad.addColorStop(1, 'rgba(248, 155, 185, 0.84)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.r, this.r * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class Raindrop {
    constructor(initial = false) {
        this.reset(initial);
    }
    reset(initial = false) {
        this.x = Math.random() * (width + 120) - 60;
        this.y = initial ? Math.random() * height : -30 - Math.random() * 90;
        this.len = 10 + Math.random() * 14;
        this.vy = 6.5 + Math.random() * 4.5;
        this.vx = -1.1 - Math.random() * 0.8;
        this.alpha = 0.16 + Math.random() * 0.22;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.y > height + 25 || this.x < -80) {
            this.reset(false);
        }
    }
    draw() {
        ctx.save();
        ctx.strokeStyle = `rgba(215, 232, 255, ${this.alpha})`;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.vx * 1.4, this.y + this.len);
        ctx.stroke();
        ctx.restore();
    }
}

for (let i = 0; i < 60; i++) {
    petals.push(new Petal(true));
}

for (let i = 0; i < 95; i++) {
    raindrops.push(new Raindrop(true));
}

// ==========================================
// 4. DIBUJO DEL FONDO, NOCHE, CHILL OUT, LINTERNAS, PÉTALOS Y LLUVIA
// ==========================================
function drawBackgroundImage() {
    if (bgLoaded && bgImage.naturalWidth > 0) {
        const imgRatio = bgImage.naturalWidth / bgImage.naturalHeight;
        const canvasRatio = width / height;
        let drawW = width;
        let drawH = height;
        let offsetX = 0;
        let offsetY = 0;

        if (canvasRatio > imgRatio) {
            drawH = width / imgRatio;
            offsetY = (height - drawH) * 0.5;
        } else {
            drawW = height * imgRatio;
            offsetX = (width - drawW) * 0.5;
        }

        ctx.drawImage(bgImage, offsetX, offsetY, drawW, drawH);
    } else {
        const fallbackGrad = ctx.createLinearGradient(0, 0, 0, height);
        fallbackGrad.addColorStop(0, '#1e1936');
        fallbackGrad.addColorStop(0.55, '#593959');
        fallbackGrad.addColorStop(1, '#26171d');
        ctx.fillStyle = fallbackGrad;
        ctx.fillRect(0, 0, width, height);
    }

    // Oscurecimiento nocturno al sonar la melodía
    const targetNightAlpha = isPlaying ? 0.36 : 0;
    nightOverlayAlpha += (targetNightAlpha - nightOverlayAlpha) * 0.03;

    if (nightOverlayAlpha > 0.004) {
        ctx.save();
        const nightGrad = ctx.createLinearGradient(0, 0, 0, height);
        nightGrad.addColorStop(0, `rgba(9, 12, 32, ${nightOverlayAlpha * 1.15})`);
        nightGrad.addColorStop(0.6, `rgba(16, 14, 38, ${nightOverlayAlpha})`);
        nightGrad.addColorStop(1, `rgba(8, 7, 18, ${nightOverlayAlpha * 0.9})`);
        ctx.fillStyle = nightGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    // Velo suave tipo chill out cuando está activa la lluvia
    const targetChillAlpha = isRaining ? 0.28 : 0;
    chillOverlayAlpha += (targetChillAlpha - chillOverlayAlpha) * 0.035;

    if (chillOverlayAlpha > 0.004) {
        ctx.save();
        const chillGrad = ctx.createLinearGradient(0, 0, 0, height);
        chillGrad.addColorStop(0, `rgba(14, 18, 34, ${chillOverlayAlpha * 1.1})`);
        chillGrad.addColorStop(0.55, `rgba(22, 18, 36, ${chillOverlayAlpha})`);
        chillGrad.addColorStop(1, `rgba(10, 11, 22, ${chillOverlayAlpha * 1.15})`);
        ctx.fillStyle = chillGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }
}

function drawLantern(l) {
    const x = l.x + Math.sin(l.swayPhase) * 7;
    const y = l.y;

    ctx.save();
    ctx.globalAlpha = Math.max(0, l.alpha);

    const glow = ctx.createRadialGradient(x, y, 1, x, y, l.size * 3.4);
    glow.addColorStop(0, 'rgba(255, 224, 140, 0.92)');
    glow.addColorStop(0.5, 'rgba(255, 160, 75, 0.26)');
    glow.addColorStop(1, 'rgba(255, 130, 50, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, l.size * 3.4, 0, Math.PI * 2);
    ctx.fill();

    const w = l.size;
    const h = l.size * 1.35;
    const bodyGrad = ctx.createLinearGradient(0, y - h * 0.5, 0, y + h * 0.5);
    bodyGrad.addColorStop(0, '#ffe9a8');
    bodyGrad.addColorStop(0.55, '#ffbe55');
    bodyGrad.addColorStop(1, '#e87c3e');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 3);
    ctx.fill();

    if (l.label) {
        ctx.font = '500 12px Quicksand, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff3d1';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 6;
        ctx.fillText(l.label, x, y + h * 0.5 + 16);
    }

    ctx.restore();
}

function animate() {
    t += 0.016;
    ctx.clearRect(0, 0, width, height);

    drawBackgroundImage();

    for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i];
        l.y -= l.vy;
        l.swayPhase += l.swaySpeed;
        if (l.y < height * 0.14) {
            l.alpha -= 0.0055;
        }
        drawLantern(l);
        if (l.alpha <= 0 || l.y < -45) {
            lanterns.splice(i, 1);
        }
    }

    petals.forEach(p => {
        p.update();
        p.draw();
    });

    if (isRaining) {
        raindrops.forEach(drop => {
            drop.update();
            drop.draw();
        });
    }

    requestAnimationFrame(animate);
}
animate();

canvas.addEventListener('click', (e) => {
    lanterns.push(createOrderedLantern(e.clientX, e.clientY));
});

// ==========================================
// 5. REPRODUCTOR CON TODAS TUS CANCIONES + ALEATORIO
// ==========================================
const musicBtn = document.getElementById('musicBtn');
const musicPlayerBox = document.getElementById('musicPlayerBox');
const trackTitleEl = document.getElementById('trackTitle');
const shuffleTrackBtn = document.getElementById('shuffleTrackBtn');
const prevTrackBtn = document.getElementById('prevTrackBtn');
const nextTrackBtn = document.getElementById('nextTrackBtn');
const togglePlayPlayerBtn = document.getElementById('togglePlayPlayerBtn');
const closePlayerBtn = document.getElementById('closePlayerBtn');
const volumeSlider = document.getElementById('volumeSlider');

let currentTrackIndex = 0;
let masterVolume = 0.65;
let isShuffleEnabled = false;

const playlist = [
    { title: 'Buttercup', file: 'Buttercup.mp3' },
    { title: 'Coffe (Good kid)', file: 'Coffe (Good kid).mp3' },
    { title: 'Come And Get Your Love', file: 'Come And Get Your Love.mp3' },
    { title: 'Five More Hours', file: 'Five More Hours.mp3' },
    { title: 'I Want You Back', file: 'I Want You Back.mp3' },
    { title: 'Ice Age - Send Me On My Way', file: 'Ice Age-Send Me On My Way.mp3' },
    { title: 'Kate Bush - Running Up That', file: 'Kate Bush - Running Up That.mp3' },
    { title: 'Maverick Mom', file: 'Maverick Mom.mp3' },
    { title: 'Michael Jackson - You Rock My World', file: 'Michael Jackson–You Rock My World.mp3' },
    { title: 'Michael Jackson - Chicago', file: 'Michael Michael Jackson - Chicago.mp3' },
    { title: 'Napori', file: 'Napori.mp3' },
    { title: 'Natori Propose', file: 'Natori Propose.mp3' },
    { title: 'NIGHT DANCER', file: 'NIGHT DANCER.mp3' },
    { title: 'Peter Schilling', file: 'Peter Schilling.mp3' },
    { title: 'sapientdream - past lives', file: 'sapientdream - past lives.mp3' },
    { title: 'Sparkle - Kimi No Na Wa OST', file: 'Sparkle  Kimi No Na Wa OST.mp3' },
    { title: 'Tian Tian Yue Yuan - Jackie Chan', file: 'Tian Tian Yue Yuan-Jackie Chan.mp3' },
    { title: 'What Do You Mean', file: 'What Do You Mean.mp3' },
    { title: 'What Is Love', file: 'What Is Love.mp3' }
];

const audioPlayer = new Audio();
audioPlayer.loop = false;
audioPlayer.preload = 'auto';
audioPlayer.volume = masterVolume;

function getTrackSrc(fileName) {
    return `./${encodeURIComponent(fileName)}`;
}

function getRandomTrackIndex() {
    if (playlist.length <= 1) return 0;
    let nextIdx = currentTrackIndex;
    while (nextIdx === currentTrackIndex) {
        nextIdx = Math.floor(Math.random() * playlist.length);
    }
    return nextIdx;
}

function loadTrack(index, autoplay = false) {
    if (!playlist.length) return;
    currentTrackIndex = ((index % playlist.length) + playlist.length) % playlist.length;
    const track = playlist[currentTrackIndex];
    audioPlayer.src = getTrackSrc(track.file);
    audioPlayer.load();
    updateTrackUI();

    if (autoplay) {
        audioPlayer.volume = masterVolume;
        const playPromise = audioPlayer.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
        }
    }
}

function updateShuffleUI() {
    if (shuffleTrackBtn) {
        shuffleTrackBtn.classList.toggle('active', isShuffleEnabled);
        shuffleTrackBtn.setAttribute('aria-pressed', String(isShuffleEnabled));
    }
}

function updateTrackUI() {
    const track = playlist[currentTrackIndex];
    if (trackTitleEl && track) {
        trackTitleEl.textContent = track.title;
    }
    if (togglePlayPlayerBtn) {
        togglePlayPlayerBtn.textContent = isPlaying ? '⏸' : '▶';
    }
    if (musicPlayerBox) {
        musicPlayerBox.classList.toggle('playing', isPlaying);
    }
    updateShuffleUI();
}

function showMusicPlayer() {
    if (musicPlayerBox) {
        musicPlayerBox.classList.remove('hidden');
    }
    updateTrackUI();
}

function hideMusicPlayer() {
    if (musicPlayerBox) {
        musicPlayerBox.classList.add('hidden');
    }
}

function startCalmMelody(openPanel = true) {
    const wasPlaying = isPlaying;
    isPlaying = true;

    if (musicBtn) {
        musicBtn.textContent = '🎶 Melodía: On';
        musicBtn.classList.add('active');
    }

    if (!wasPlaying) {
        spawnLanternBatch();
    }

    if (openPanel) {
        showMusicPlayer();
    } else {
        updateTrackUI();
    }

    if (!audioPlayer.src || audioPlayer.src === window.location.href) {
        const startIdx = isShuffleEnabled ? getRandomTrackIndex() : currentTrackIndex;
        loadTrack(startIdx, true);
    } else {
        audioPlayer.volume = masterVolume;
        const playPromise = audioPlayer.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
        }
    }
}

function stopCalmMelody(closePanel = true) {
    isPlaying = false;
    audioPlayer.pause();

    if (musicBtn) {
        musicBtn.textContent = '🎵 Melodía: Off';
        musicBtn.classList.remove('active');
    }

    updateTrackUI();
    if (closePanel) {
        hideMusicPlayer();
    }
}

audioPlayer.addEventListener('ended', () => {
    if (!isPlaying) return;
    const nextIdx = isShuffleEnabled ? getRandomTrackIndex() : currentTrackIndex + 1;
    loadTrack(nextIdx, true);
});

if (shuffleTrackBtn) {
    shuffleTrackBtn.addEventListener('click', () => {
        isShuffleEnabled = !isShuffleEnabled;
        updateShuffleUI();
        if (isShuffleEnabled && isPlaying) {
            loadTrack(getRandomTrackIndex(), true);
        }
    });
}

if (musicBtn) {
    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            stopCalmMelody(true);
        } else {
            startCalmMelody(true);
        }
    });
}

if (togglePlayPlayerBtn) {
    togglePlayPlayerBtn.addEventListener('click', () => {
        if (isPlaying) {
            stopCalmMelody(false);
        } else {
            startCalmMelody(true);
        }
    });
}

if (prevTrackBtn) {
    prevTrackBtn.addEventListener('click', () => {
        const targetIdx = isShuffleEnabled ? getRandomTrackIndex() : currentTrackIndex - 1;
        loadTrack(targetIdx, isPlaying);
    });
}

if (nextTrackBtn) {
    nextTrackBtn.addEventListener('click', () => {
        const targetIdx = isShuffleEnabled ? getRandomTrackIndex() : currentTrackIndex + 1;
        loadTrack(targetIdx, isPlaying);
    });
}

if (closePlayerBtn) {
    closePlayerBtn.addEventListener('click', () => {
        stopCalmMelody(true);
    });
}

if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
        masterVolume = Number(e.target.value) / 100;
        audioPlayer.volume = masterVolume;
    });
}

// ==========================================
// 6. LLUVIA CHILL OUT, RESPIRACIÓN, MENSAJES Y DESEOS
// ==========================================
const rainBtn = document.getElementById('rainBtn');
let rainCtx, rainGain;

function applyChillRainVisuals(active) {
    document.body.classList.toggle('chill-out', active);
    if (active) {
        raindrops.forEach(drop => drop.reset(true));
    }
}

function toggleRain() {
    const nextState = !isRaining;
    isRaining = nextState;
    applyChillRainVisuals(nextState);

    if (rainBtn) {
        rainBtn.textContent = nextState ? '🌧️ Lluvia chill: On' : '🌧️ Lluvia suave: Off';
        rainBtn.classList.toggle('active', nextState);
    }

    try {
        if (!rainCtx) {
            rainCtx = new (window.AudioContext || window.webkitAudioContext)();
            const bufferSize = 2 * rainCtx.sampleRate;
            const noiseBuffer = rainCtx.createBuffer(1, bufferSize, rainCtx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 2.5;
            }

            const rainNode = rainCtx.createBufferSource();
            rainNode.buffer = noiseBuffer;
            rainNode.loop = true;

            rainGain = rainCtx.createGain();
            rainGain.gain.value = 0.08;

            rainNode.connect(rainGain);
            rainGain.connect(rainCtx.destination);
            rainNode.start(0);
        }

        if (nextState) {
            if (rainCtx.state === 'suspended') rainCtx.resume();
            rainGain.gain.setTargetAtTime(0.08, rainCtx.currentTime, 0.5);
        } else {
            rainGain.gain.setTargetAtTime(0, rainCtx.currentTime, 0.3);
        }
    } catch (_) {}
}

if (rainBtn) {
    rainBtn.addEventListener('click', toggleRain);
}

const enterBtn = document.getElementById('enterBtn');
if (enterBtn) {
    enterBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.entrarAlSantuario();
    });
}

const breathBtn = document.getElementById('breathBtn');
const breathingBox = document.getElementById('breathingBox');
const breathText = document.getElementById('breathText');
let breathInterval;

if (breathBtn && breathingBox && breathText) {
    breathBtn.addEventListener('click', () => {
        breathingBox.classList.toggle('hidden');
        breathBtn.classList.toggle('active');
        if (!breathingBox.classList.contains('hidden')) {
            let inhale = true;
            breathText.textContent = 'Inhala suavemente...';
            breathInterval = setInterval(() => {
                inhale = !inhale;
                breathText.textContent = inhale ? 'Inhala suavemente...' : 'Exhala y suelta...';
            }, 4000);
        } else {
            clearInterval(breathInterval);
        }
    });
}

const msgBtn = document.getElementById('msgBtn');
const messageModal = document.getElementById('messageModal');
const secretMessage = document.getElementById('secretMessage');
const closeMessageModal = document.getElementById('closeMessageModal');
const nextMessageBtn = document.getElementById('nextMessageBtn');
let msgIndex = 0;

function showMessage() {
    if (!messageModal || !secretMessage) return;
    if (wishModal) wishModal.classList.add('hidden');
    secretMessage.textContent = `"${mensajesParaKatherine[msgIndex]}"`;
    msgIndex = (msgIndex + 1) % mensajesParaKatherine.length;
    messageModal.classList.remove('hidden');
}

if (msgBtn) msgBtn.addEventListener('click', showMessage);
if (nextMessageBtn) nextMessageBtn.addEventListener('click', showMessage);
if (closeMessageModal && messageModal) {
    closeMessageModal.addEventListener('click', () => messageModal.classList.add('hidden'));
}

const wishBtn = document.getElementById('wishBtn');
const wishModal = document.getElementById('wishModal');
const closeWishModal = document.getElementById('closeWishModal');
const wishInput = document.getElementById('wishInput');
const wishPreview = document.getElementById('wishPreview');
const sendWishBtn = document.getElementById('sendWishBtn');

if (wishBtn && wishModal) {
    wishBtn.addEventListener('click', () => {
        if (messageModal) messageModal.classList.add('hidden');
        if (wishPreview) wishPreview.classList.add('hidden');
        wishModal.classList.toggle('hidden');
        if (!wishModal.classList.contains('hidden') && wishInput) {
            wishInput.focus();
        }
    });
}

if (closeWishModal && wishModal) {
    closeWishModal.addEventListener('click', () => wishModal.classList.add('hidden'));
}

if (sendWishBtn && wishInput && wishModal) {
    sendWishBtn.addEventListener('click', () => {
        const text = wishInput.value.trim();
        const shortLabel = text.length > 26 ? `${text.slice(0, 24)}…` : (text || 'Un deseo de paz');
        lanterns.push(createOrderedLantern(null, height * 0.66, shortLabel));

        wishInput.value = '';
        if (wishPreview) {
            wishPreview.textContent = '✨ Tu linterna ya está subiendo hacia el cielo.';
            wishPreview.classList.remove('hidden');
        }

        setTimeout(() => {
            wishModal.classList.add('hidden');
            if (wishPreview) wishPreview.classList.add('hidden');
        }, 1100);
    });
}