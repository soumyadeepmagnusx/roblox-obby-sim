/**
 * Roblox Audio Synthesizer
 * Uses Web Audio API to procedurally generate authentic retro/Roblox sound effects
 * 100% offline, zero external asset dependencies.
 */
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.masterVolume = 0.5;
        this.sfxProfile = 'default'; // 'default', 'retro8bit', 'arcade'

        try {
            if (typeof localStorage !== 'undefined') {
                const saved = localStorage.getItem('roblox_sfx_profile');
                if (saved) this.sfxProfile = saved;
            }
        } catch (e) {}
    }

    setSfxProfile(profile) {
        this.sfxProfile = profile;
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('roblox_sfx_profile', profile);
            }
        } catch (e) {}
    }

    cycleSfxProfile() {
        const profiles = ['default', 'retro8bit', 'arcade'];
        const nextIdx = (profiles.indexOf(this.sfxProfile) + 1) % profiles.length;
        this.setSfxProfile(profiles[nextIdx]);
        return this.sfxProfile;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Toggle master audio
    toggleSound() {
        this.enabled = !this.enabled;
        if (!this.enabled && this.bgmPlaying) {
            this.stopBgm();
        }
        return this.enabled;
    }

    // Classic Roblox Jump "Boing"
    playJump() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const jitter = 0.94 + Math.random() * 0.12;

        if (this.sfxProfile === 'retro8bit') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(140 * jitter, now);
            osc.frequency.setValueAtTime(280 * jitter, now + 0.06);
            osc.frequency.setValueAtTime(440 * jitter, now + 0.12);
        } else if (this.sfxProfile === 'arcade') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(200 * jitter, now);
            osc.frequency.exponentialRampToValueAtTime(600 * jitter, now + 0.14);
        } else {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(160 * jitter, now);
            osc.frequency.exponentialRampToValueAtTime(420 * jitter, now + 0.15);
        }

        gain.gain.setValueAtTime(0.3 * this.masterVolume, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.18);
    }

    // Ascending double jump whoosh
    playDoubleJump() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.18);

        gain.gain.setValueAtTime(0.20 * this.masterVolume, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.20);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.22);
    }

    // Iconic classic Roblox "OOF!" death sound
    playOof() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;

        // Vocal formant simulation: dual oscillator with downward bend
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc1.type = 'sawtooth';
        osc2.type = 'sine';

        // Downward pitch bend characteristic of the "oof"
        osc1.frequency.setValueAtTime(320, now);
        osc1.frequency.exponentialRampToValueAtTime(110, now + 0.28);

        osc2.frequency.setValueAtTime(240, now);
        osc2.frequency.exponentialRampToValueAtTime(80, now + 0.28);

        // Bandpass to give vocal-like resonant quality
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(650, now);
        filter.frequency.exponentialRampToValueAtTime(380, now + 0.28);
        filter.Q.setValueAtTime(2.5, now);

        gain.gain.setValueAtTime(0.55 * this.masterVolume, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.3);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.3);
        osc2.stop(now + 0.3);
    }

    // Checkpoint sparkle chime (C5 -> E5 -> G5)
    playCheckpoint() {
        if (!this.enabled) return;
        this.init();
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.25 * this.masterVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.35);
        });
    }

    // Coin collect "ding"
    playCoin() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const notes = this.sfxProfile === 'retro8bit' 
            ? [1046.50, 1318.51, 1567.98] // C6 -> E6 -> G6 Mario-style
            : (this.sfxProfile === 'arcade' ? [880.00, 1760.00] : [987.77, 1318.51]);

        notes.forEach((freq, idx) => {
            const t = now + idx * 0.06;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = this.sfxProfile === 'retro8bit' ? 'square' : (this.sfxProfile === 'arcade' ? 'triangle' : 'sine');
            osc.frequency.setValueAtTime(freq, t);

            gain.gain.setValueAtTime(0.3 * this.masterVolume, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(t);
            osc.stop(t + 0.25);
        });
    }

    // Super Trampoline Bounce Pad
    playBounce() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.35);

        gain.gain.setValueAtTime(0.45 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.38);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.4);
    }

    // Speed boost whoosh
    playBoost() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(750, now + 0.2);

        gain.gain.setValueAtTime(0.2 * this.masterVolume, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
    }

    // Victory Fanfare (aliased by playWin for achievement/quest callers)
    playWin() {
        this.playVictory();
    }

    // Crisp UI interaction click tick
    playClick() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(1280, now + 0.04);

        gain.gain.setValueAtTime(0.14 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
    }

    // Classic Roblox Linked Sword swipe & clash
    playSwordSlash() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);

        filter.type = 'highpass';
        filter.frequency.setValueAtTime(300, now);

        gain.gain.setValueAtTime(0.24 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
    }

    // Victory Fanfare
    playVictory() {
        if (!this.enabled) return;
        this.init();
        const fanfare = [
            { f: 523.25, d: 0.12 }, // C5
            { f: 659.25, d: 0.12 }, // E5
            { f: 783.99, d: 0.12 }, // G5
            { f: 1046.50, d: 0.28 }, // C6
            { f: 783.99, d: 0.15 }, // G5
            { f: 1046.50, d: 0.50 }  // C6
        ];

        let cursor = 0;
        fanfare.forEach((n) => {
            const now = this.ctx.currentTime + cursor;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'square';
            osc.frequency.setValueAtTime(n.f, now);

            gain.gain.setValueAtTime(0.25 * this.masterVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + n.d);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + n.d + 0.05);

            cursor += n.d + 0.04;
        });
    }

    // Footstep thud with surface-specific material acoustics
    playStep(surface = 'grass') {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        let startFreq = 90;
        let endFreq = 45;
        let oscType = 'triangle';
        let vol = 0.12;

        if (surface === 'stone' || surface === 'metal') {
            startFreq = 180;
            endFreq = 95;
            oscType = 'triangle';
            vol = 0.15;
        } else if (surface === 'wood') {
            startFreq = 130;
            endFreq = 60;
            oscType = 'sine';
            vol = 0.14;
        } else if (surface === 'ice' || surface === 'glass') {
            startFreq = 480;
            endFreq = 260;
            oscType = 'sine';
            vol = 0.10;
        } else if (surface === 'gold') {
            startFreq = 620;
            endFreq = 340;
            oscType = 'triangle';
            vol = 0.13;
        } else if (surface === 'lava') {
            startFreq = 75;
            endFreq = 38;
            oscType = 'sawtooth';
            vol = 0.13;
        } else if (surface === 'crystal') {
            startFreq = 880;
            endFreq = 440;
            oscType = 'sine';
            vol = 0.11;
        } else if (surface === 'bounce') {
            startFreq = 320;
            endFreq = 160;
            oscType = 'sine';
            vol = 0.14;
        }

        osc.type = oscType;
        const stepJitter = 0.94 + Math.random() * 0.12;
        startFreq *= stepJitter;
        endFreq *= stepJitter;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.05);

        gain.gain.setValueAtTime(vol * this.masterVolume, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.06);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.06);

        // Cavern & Indoor Echo Acoustics
        if (surface === 'stone' || surface === 'crystal' || surface === 'metal') {
            const echoDelays = [0.08, 0.16];
            echoDelays.forEach((delay, dIdx) => {
                const echoOsc = this.ctx.createOscillator();
                const echoGain = this.ctx.createGain();
                echoOsc.type = oscType;
                echoOsc.frequency.setValueAtTime(startFreq * 0.88, now + delay);
                echoOsc.frequency.exponentialRampToValueAtTime(endFreq * 0.88, now + delay + 0.04);
                
                const echoVol = vol * (0.35 / (dIdx + 1)) * this.masterVolume;
                echoGain.gain.setValueAtTime(echoVol, now + delay);
                echoGain.gain.linearRampToValueAtTime(0.001, now + delay + 0.04);

                echoOsc.connect(echoGain);
                echoGain.connect(this.ctx.destination);
                echoOsc.start(now + delay);
                echoOsc.stop(now + delay + 0.05);
            });
        }
    }

    // High-speed air dash sonic whoosh
    playAirDash() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.14);

        gain.gain.setValueAtTime(0.18 * this.masterVolume, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.15);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.16);
    }

    // Ambient high-altitude wind howling gust
    playWindGust() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.linearRampToValueAtTime(180, now + 0.6);
        osc.frequency.linearRampToValueAtTime(90, now + 1.2);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.08 * this.masterVolume, now + 0.5);
        gain.gain.linearRampToValueAtTime(0.001, now + 1.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 1.35);
    }

    // High velocity aerodynamic wind rush sound for free-falling or boosting
    playWindRush(intensity = 1.0) {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.35);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400 * intensity, now);
        filter.frequency.exponentialRampToValueAtTime(120, now + 0.35);

        gain.gain.setValueAtTime(0.08 * intensity * this.masterVolume, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.35);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.35);
    }

    // Magic shimmer sparkle for trails and teleports
    playSparkle() {
        if (!this.enabled) return;
        this.init();
        const freqs = [880, 1108, 1320, 1760];
        freqs.forEach((freq, i) => {
            const now = this.ctx.currentTime + i * 0.04;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.12 * this.masterVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.16);
        });
    }

    // Upbeat 8-bit Background Music loop
    toggleBgm() {
        if (this.bgmPlaying) {
            this.stopBgm();
            return false;
        } else {
            this.startBgm();
            return true;
        }
    }

    startBgm() {
        if (!this.enabled) return;
        this.init();
        this.bgmPlaying = true;
        
        const melody = [
            261.63, 329.63, 392.00, 523.25, 392.00, 329.63,
            293.66, 369.99, 440.00, 587.33, 440.00, 369.99,
            261.63, 329.63, 392.00, 493.88, 392.00, 329.63,
            349.23, 440.00, 523.25, 659.25, 523.25, 440.00
        ];
        
        let step = 0;
        const interval = 160; // ms

        const tick = () => {
            if (!this.bgmPlaying || !this.enabled) return;
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(melody[step % melody.length], now);

            gain.gain.setValueAtTime(0.05 * this.masterVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.15);

            step++;
            this.bgmTimer = setTimeout(tick, interval);
        };

        tick();
    }

    stopBgm() {
        this.bgmPlaying = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }
}

if (typeof window !== 'undefined') {
    window.soundEngine = new SoundEngine();
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SoundEngine;
}
