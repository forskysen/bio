document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('bgVideo');
    const overlay = document.getElementById('video-unlock');
    const card = document.getElementById('content-card');
    const links = document.getElementById('links');
    const player = document.getElementById('player');

    const playBtn = document.getElementById('playBtn');
    const muteBtn = document.getElementById('muteBtn');
    const seek = document.getElementById('seek');
    const volume = document.getElementById('volume');
    const timeNow = document.getElementById('timeNow');
    const timeTotal = document.getElementById('timeTotal');
    const typed = document.getElementById('typed');

    video.pause();
    video.volume = 1;

    /* ---------- печатающийся текст ---------- */
    const phrase = 'Danek. Frontend Dev, 17 years';
    let typingStarted = false;

    function startTyping() {
        if (typingStarted) return;
        typingStarted = true;
        let i = 0;
        let erasing = false;

        const tick = () => {
            if (!erasing) {
                i++;
                typed.textContent = phrase.slice(0, i);
                if (i === phrase.length) {
                    erasing = true;
                    return setTimeout(tick, 2200);
                }
                return setTimeout(tick, 70 + Math.random() * 60);
            }
            i--;
            typed.textContent = phrase.slice(0, i);
            if (i === 0) {
                erasing = false;
                return setTimeout(tick, 500);
            }
            setTimeout(tick, 35);
        };
        tick();
    }

    /* ---------- стартовый экран ---------- */
    overlay.addEventListener('click', () => {
        video.muted = false;
        video.play();
        overlay.classList.add('hidden');
        updateVolumeUi();
        updatePlayUi();
        setTimeout(() => {
            card.classList.add('show');
            setTimeout(() => links.classList.add('show'), 150);
            setTimeout(() => player.classList.add('show'), 300);
            setTimeout(startTyping, 700);
        }, 200);
    });

    /* ---------- плеер ---------- */
    const fmt = (s) => {
        if (!isFinite(s)) return '00:00';
        const m = Math.floor(s / 60);
        const sec = Math.floor(s % 60);
        return String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
    };

    const paintRange = (el) => {
        const pct = ((el.value - el.min) / (el.max - el.min)) * 100;
        el.style.setProperty('--fill', pct + '%');
    };

    function updatePlayUi() {
        const icon = playBtn.querySelector('i');
        icon.className = video.paused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
        playBtn.setAttribute('aria-label', video.paused ? 'Играть' : 'Пауза');
    }

    function updateVolumeUi() {
        const icon = muteBtn.querySelector('i');
        const v = video.muted ? 0 : video.volume;
        icon.className = 'fa-solid ' + (v === 0 ? 'fa-volume-xmark' : v < 0.5 ? 'fa-volume-low' : 'fa-volume-high');
        volume.value = v;
        paintRange(volume);
    }

    playBtn.addEventListener('click', () => {
        video.paused ? video.play() : video.pause();
    });
    video.addEventListener('play', updatePlayUi);
    video.addEventListener('pause', updatePlayUi);

    muteBtn.addEventListener('click', () => {
        if (video.muted || video.volume === 0) {
            video.muted = false;
            if (video.volume === 0) video.volume = 0.5;
        } else {
            video.muted = true;
        }
        updateVolumeUi();
    });

    volume.addEventListener('input', () => {
        video.volume = Number(volume.value);
        video.muted = video.volume === 0;
        updateVolumeUi();
    });

    let seeking = false;
    seek.addEventListener('input', () => {
        seeking = true;
        paintRange(seek);
        if (video.duration) timeNow.textContent = fmt((seek.value / 1000) * video.duration);
    });
    seek.addEventListener('change', () => {
        if (video.duration) video.currentTime = (seek.value / 1000) * video.duration;
        seeking = false;
    });

    video.addEventListener('timeupdate', () => {
        if (seeking || !video.duration) return;
        seek.value = (video.currentTime / video.duration) * 1000;
        paintRange(seek);
        timeNow.textContent = fmt(video.currentTime);
    });

    const setDuration = () => { timeTotal.textContent = fmt(video.duration); };
    video.addEventListener('loadedmetadata', setDuration);
    if (video.readyState >= 1) setDuration();

    paintRange(seek);
    updateVolumeUi();
    updatePlayUi();
});
