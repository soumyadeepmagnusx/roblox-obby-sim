/**
 * Roblox Obby Simulator - Master Game Orchestrator
 * Integrates:
 * - Particle & FX Engine (sparks, smoke, floating damage numbers, confetti)
 * - Vehicles & Mounts (Hoverboard & Jetpack)
 * - 3D Pets & Mystery Egg Hatching Pedestal
 * - Collectible 3D Gold Coins & Economy
 * - PvP Combat, Health System & Rocket Launcher
 * - Multi-Room WebSocket Multiplayer & Real-Time Sync
 * - Speedrun Timer & Personal Bests
 */
class RobloxGame {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.clock = new THREE.Clock();

        this.initThree();
        this.initLighting();
        this.initClouds();
        this.initStars();

        // Core Components
        this.sound = window.soundEngine;
        this.particles = new RobloxParticleEngine(this.scene);
        this.world = new RobloxWorld(this.scene, this.sound);
        this.player = new RobloxPlayer(this.scene, this.sound);
        this.security = new RobloxSecurity(this.player, this.world);
        this.shop = new AvatarShop(this.player, this.scene);
        this.cameraController = new RobloxCamera(this.camera, this.renderer.domElement);
        this.gears = new RobloxGears(this.player, this.scene, this.sound, this.camera);
        this.emotes = new RobloxEmotes(this.player, this.sound);
        this.builder = new RobloxBuilder(this.scene, this.world, this.camera, this.renderer.domElement);
        this.ui = new RobloxUI(this.player, this.cameraController, this.builder, this.sound);
        this.bots = new RobloxBots(this.scene, this.sound, this.ui);
        this.network = new RobloxNetwork(this.player, this.scene, this.ui, this.sound);
        this.music = new RobloxMusicPlayer(this.sound);
        this.physics = new RobloxPhysicsEngine(this.scene, this.world, this.sound);

        // Advanced Systems
        this.speechBubbles = new RobloxSpeechBubbles(this.scene);
        this.vehicles = new RobloxVehicleManager(this.player, this.scene, this.particles, this.sound, this.ui);
        this.pets = new RobloxPetManager(this.player, this.scene, this.particles, this.sound, this.ui);
        this.collectibles = new RobloxCollectibles(this.scene, this.player, this.particles, this.sound, this.ui);
        this.combat = new RobloxCombatSystem(this.player, this.scene, this.particles, this.sound, this.ui, this.network);
        this.voice = new RobloxVoiceChat(this.player, this.scene, this.network, this.ui, this.sound);
        this.streak = new RobloxDailyStreakManager(this.collectibles, this.particles, this.sound, this.ui);
        this.achievements = new RobloxAchievements(this.collectibles, this.particles, this.sound, this.ui);
        this.photoMode = new RobloxPhotoMode(this.camera, this.renderer, this.scene, this.player, this.ui, this.sound);
        this.touchControls = new RobloxTouchAndGamepadControls(this.player, this.cameraController, this.ui, this.sound);
        this.trails = new RobloxTrails(this.scene, this.player, this.sound, this.ui);
        this.weather = new RobloxWeather(this.scene, this.player, this.sound, this.ui);
        this.teleport = new RobloxStageNavigator(this.player, this.scene, this.sound, this.ui, this.particles);
        this.minimap = new RobloxMiniMap(this.player, this.world, this.network);
        this.titles = new RobloxTitleSystem(this.player, this.sound, this.ui);
        this.skyIslands = new RobloxSkyIslands(this.scene, this.world, this.player, this.sound, this.ui, this.particles);
        this.potions = new RobloxPotionShop(this.player, this.world, this.scene, this.sound, this.ui, this.particles);
        this.accessories = new RobloxAccessoryManager(this.scene, this.player, this.sound, this.ui);
        this.lighting = new RobloxLightingEngine(this.scene, this.sun, this.ambientLight, this.ui);
        this.quests = new RobloxQuestManager(this.player, this.sound, this.ui, this.particles);
        this.leaderboard = new RobloxLeaderboardStats(this.player, this.network, this.sound, this.ui);
        this.spinWheel = new RobloxSpinWheel(this.player, this.sound, this.ui, this.particles);
        this.drone = new RobloxHelperDrone(this.scene, this.player, this.world, this.sound, this.ui);
        this.ghost = new RobloxGhostRunner(this.scene, this.player, this.ui, this.sound);
        this.grapple = new RobloxGrappleHook(this.scene, this.player, this.world, this.sound, this.particles, this.ui);
        this.checkpointFX = new RobloxCheckpointFX(this.scene, this.world, this.player, this.sound, this.particles, this.ui);
        this.vfxOverlay = new RobloxVFXOverlay(this.player);
        this.jumpCombos = new RobloxJumpComboSystem(this.player, this.sound, this.particles, this.ui, this.collectibles);
        this.launchers = new RobloxLaunchers(this.scene, this.world, this.player, this.sound, this.particles);
        this.auras = new RobloxAvatarAuras(this.scene, this.player, this.sound, this.ui);
        this.soundMixer = new RobloxSoundMixer(this.sound, this.music);
        this.hats = new RobloxHeadwearManager(this.scene, this.player, this.sound, this.ui);
        this.spectator = new RobloxSpectatorCam(this.camera, this.scene, this.player, this.network, this.ui, this.sound);
        this.skinCustomizer = new RobloxSkinCustomizer(this.player, this.sound, this.ui);
        this.levelSystem = new RobloxLevelSystem(this.player, this.particles, this.sound, this.ui, this.collectibles);
        this.wind = new RobloxWindSystem(this.scene, this.player, this.sound, this.ui);
        this.telemetry = new RobloxTelemetry(this.renderer, this.scene, this.network, this.ui);
        this.clanSystem = new RobloxClanSystem(this.player, this.ui, this.sound);
        this.trading = new RobloxTradingSystem(this, this.sound, this.particles);
        this.keybinds = new RobloxKeybindManager(this);
        this.profileCard = new RobloxProfileCard(this);

        // Speedrun Timer State & Personal Best Persistence
        this.speedrunTime = 0;
        this.speedrunActive = false;
        this.speedrunCompleted = false;
        this.personalBest = parseFloat(localStorage.getItem('roblox_obby_pb')) || null;
        this.stageSplits = {};
        this.lastTrackedStage = 0;
        this._splitTimeout = null;
        this.initSpeedrunUI();

        // Interaction Key 'E': Physics Grab or Egg Hatching; Key 'T': Reset Speedrun
        window.addEventListener('keydown', (e) => {
            if (this.ui && this.ui.isChatFocused()) return;

            // Reset Speedrun run
            if (e.key === 't' || e.key === 'T') {
                this.restartSpeedrun();
                return;
            }

            // Cycle Atmosphere Key 'L'
            if (e.key === 'l' || e.key === 'L') {
                this.cycleAtmosphere();
                return;
            }

            if (e.key === 'e' || e.key === 'E') {
                // Check if near Mystery Egg Pedestal
                if (this.pets && this.pets.pedestalGroup) {
                    const distToEgg = this.player.position.distanceTo(this.pets.pedestalGroup.position);
                    if (distToEgg < 6.0) {
                        this.pets.hatchEgg(this.collectibles);
                        return;
                    }
                }

                // Otherwise, physics crate grab / throw
                const action = this.physics.interactGrab(this.camera, this.player);
                if (action === 'grabbed') {
                    this.ui.addChatMessage('Physics', '📦 Grabbed physics crate! Press E or Click to THROW!', '#00FF88');
                } else if (action === 'thrown') {
                    this.ui.addChatMessage('Physics', '🚀 Launched crate with high momentum!', '#FFD700');
                }
            }
        });

        // Day / Night Atmosphere state: 'day', 'sunset', 'night'
        this.timeOfDay = 'day';

        // Load any saved custom creations
        this.builder.loadCustomBlocks();

        // Events
        window.addEventListener('resize', () => this.onResize());

        // Start render loop
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x7EC0EE); // Classic Roblox sky blue
        this.scene.fog = new THREE.FogExp2(0x7EC0EE, 0.0035);

        this.camera = new THREE.PerspectiveCamera(
            65,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.container.appendChild(this.renderer.domElement);
    }

    initLighting() {
        const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.65);
        this.scene.add(ambientLight);
        this.ambientLight = ambientLight;

        this.sun = new THREE.DirectionalLight(0xFFF6D5, 0.85);
        this.sun.position.set(40, 90, 40);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.width = 2048;
        this.sun.shadow.mapSize.height = 2048;
        this.sun.shadow.camera.near = 0.5;
        this.sun.shadow.camera.far = 400;

        const d = 120;
        this.sun.shadow.camera.left = -d;
        this.sun.shadow.camera.right = d;
        this.sun.shadow.camera.top = d;
        this.sun.shadow.camera.bottom = -d;

        this.scene.add(this.sun);
    }

    initClouds() {
        const cloudGroup = new THREE.Group();
        const cloudMat = new THREE.MeshLambertMaterial({
            color: 0xFFFFFF,
            transparent: true,
            opacity: 0.85
        });

        for (let i = 0; i < 20; i++) {
            const x = (Math.random() - 0.5) * 500;
            const y = 80 + Math.random() * 40;
            const z = Math.random() * 450 - 50;

            const w = 20 + Math.random() * 30;
            const h = 4 + Math.random() * 4;
            const d = 15 + Math.random() * 20;

            const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cloudMat);
            mesh.position.set(x, y, z);
            cloudGroup.add(mesh);
        }

        this.clouds = cloudGroup;
        this.scene.add(cloudGroup);
    }

    initStars() {
        const starGeom = new THREE.BufferGeometry();
        const starCount = 450;
        const positions = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount * 3; i += 3) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            const radius = 260 + Math.random() * 40;

            positions[i] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i + 1] = Math.abs(radius * Math.cos(phi)) + 15;
            positions[i + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }

        starGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const starMat = new THREE.PointsMaterial({
            color: 0xFFFFFF,
            size: 2.0,
            transparent: true,
            opacity: 0.0
        });

        this.stars = new THREE.Points(starGeom, starMat);
        this.scene.add(this.stars);
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(this.animate);

        let dt = this.clock.getDelta();
        if (dt > 0.1) dt = 0.1; // clamp lag spikes

        // Slowly drift clouds & rotate starfield
        if (this.clouds) {
            this.clouds.children.forEach(c => {
                c.position.x += dt * 1.5;
                if (c.position.x > 250) c.position.x = -250;
            });
        }
        if (this.stars) {
            this.stars.rotation.y += dt * 0.015;
        }

        // Keep sun shadow following player
        this.sun.position.x = this.player.position.x + 40;
        this.sun.position.z = this.player.position.z + 40;
        this.sun.target.position.copy(this.player.position);
        this.sun.target.updateMatrixWorld();

        // Speedrun Timer & Stage Split Logic
        if (this.player.currentStage > 0 && !this.speedrunCompleted) {
            this.speedrunActive = true;
            this.speedrunTime += dt;
            const timerEl = document.getElementById('stat-timer');
            if (timerEl) {
                timerEl.textContent = this.formatTime(this.speedrunTime);
            }

            // Check if player progressed to a new checkpoint stage
            if (this.player.currentStage > this.lastTrackedStage) {
                this.lastTrackedStage = this.player.currentStage;
                const currentSplit = this.speedrunTime;
                this.stageSplits[this.player.currentStage] = currentSplit;

                // Milestone Badge Unlocks
                if (this.achievements) {
                    if (this.player.currentStage >= 1) this.achievements.unlock('first_steps');
                    if (this.player.currentStage >= 3) this.achievements.unlock('checkpoint_chaser');
                    if (this.player.currentStage >= 14) this.achievements.unlock('clockwork_breaker');
                    if (this.player.currentStage >= 15) this.achievements.unlock('frost_conqueror');
                    if (this.player.currentStage >= 16) this.achievements.unlock('shadow_walker');
                    if (this.player.currentStage >= 17) this.achievements.unlock('astral_zenith');
                }

                if (this.teleport) {
                    this.teleport.recordStageUnlock(this.player.currentStage);
                }
                if (this.levelSystem) {
                    this.levelSystem.addXP(50, `Stage ${this.player.currentStage}`);
                }

                // Calculate Segment duration
                const prevSplit = this.stageSplits[this.player.currentStage - 1] || 0;
                const segmentTime = Math.max(0.1, currentSplit - prevSplit);

                let isGoldSplit = false;
                try {
                    const bestSegments = JSON.parse(localStorage.getItem('roblox_best_segments') || '{}');
                    const recordSegment = bestSegments[this.player.currentStage];
                    if (!recordSegment || segmentTime < recordSegment) {
                        bestSegments[this.player.currentStage] = parseFloat(segmentTime.toFixed(2));
                        localStorage.setItem('roblox_best_segments', JSON.stringify(bestSegments));
                        isGoldSplit = true;
                    }
                } catch (e) {}

                // Split delta comparison against best saved splits
                const splitEl = document.getElementById('stat-split');
                if (splitEl) {
                    try {
                        const storedSplits = JSON.parse(localStorage.getItem('roblox_obby_splits') || '{}');
                        const pbSplit = storedSplits[this.player.currentStage];
                        if (pbSplit !== undefined) {
                            const diff = currentSplit - pbSplit;
                            const sign = diff > 0 ? '+' : '';
                            if (isGoldSplit) {
                                splitEl.textContent = `${sign}${diff.toFixed(2)}s ⚡ GOLD`;
                                splitEl.style.color = '#FFD700';
                            } else {
                                splitEl.textContent = `${sign}${diff.toFixed(2)}s`;
                                splitEl.style.color = diff <= 0 ? '#00FF88' : '#FF4444';
                            }
                            splitEl.style.display = 'inline';
                            clearTimeout(this._splitTimeout);
                            this._splitTimeout = setTimeout(() => {
                                if (splitEl) splitEl.style.display = 'none';
                            }, 3500);
                        }
                    } catch (e) {}
                }

                if (isGoldSplit && this.ui) {
                    this.ui.showToastBanner(`⚡ GOLD SPLIT! Stage ${this.player.currentStage} Segment PB: ${segmentTime.toFixed(2)}s!`);
                }
            }

            // Check if player completed final stage (Stage 6)
            if (this.player.currentStage >= 6 && !this.speedrunCompleted) {
                this.speedrunCompleted = true;
                this.particles.spawnConfetti(this.player.position);
                this.sound.playWin();

                if (this.achievements) {
                    this.achievements.unlock('obby_master');
                    if (this.speedrunTime <= 120) {
                        this.achievements.unlock('speed_demon');
                    }
                }
                if (this.levelSystem) {
                    this.levelSystem.addXP(200, 'Obby Completed');
                }

                const finalFormatted = this.formatTime(this.speedrunTime);
                const isNewPB = !this.personalBest || this.speedrunTime < this.personalBest;
                if (this.ghost) this.ghost.saveRunIfBest(isNewPB);

                if (isNewPB) {
                    this.personalBest = this.speedrunTime;
                    localStorage.setItem('roblox_obby_pb', this.speedrunTime.toFixed(2));
                    localStorage.setItem('roblox_obby_splits', JSON.stringify(this.stageSplits));
                    const pbEl = document.getElementById('stat-pb');
                    if (pbEl) {
                        pbEl.textContent = finalFormatted;
                        pbEl.style.color = '#00FF88';
                    }
                    this.ui.showToastBanner(`🏆 NEW PERSONAL BEST! ${finalFormatted}!`);
                    this.ui.addChatMessage('Speedrun', `🌟 NEW PERSONAL BEST: ${finalFormatted}! Outstanding run!`, '#FFD700');
                } else {
                    this.ui.showToastBanner(`🏆 OBBY COMPLETED IN ${finalFormatted}!`);
                    this.ui.addChatMessage('Speedrun', `🏆 Finished the Obby in ${finalFormatted}! (PB: ${this.formatTime(this.personalBest)})`, '#00F0FF');
                }
            }
        }

        try {
            // Update player & camera
            this.player.update(dt, this.ui.inputState, this.cameraController.yaw, this.world);
            if (this.spectator && this.spectator.isActive) {
                this.spectator.update(dt);
            } else {
                this.cameraController.update(this.player.position, dt, this.player);
            }

            // Update world hazards & stages
            this.world.update(dt, this.player);

            // Update advanced systems safely
            if (this.particles) this.particles.update(dt);
            if (this.speechBubbles) this.speechBubbles.update(dt);
            if (this.vehicles) this.vehicles.update(dt, this.ui.inputState);
            if (this.pets) this.pets.update(dt);
            if (this.collectibles) this.collectibles.update(dt);
            if (this.combat) this.combat.update(dt, this.physics ? this.physics.crates : null);
            if (this.voice) this.voice.update(dt);
            if (this.photoMode) this.photoMode.update(dt, this.ui.inputState);
            if (this.touchControls) this.touchControls.update(dt);
            if (this.trails) this.trails.update(dt);
            if (this.weather) this.weather.update(dt);
            if (this.wind) this.wind.update(dt);
            if (this.telemetry) this.telemetry.update(dt);
            if (this.minimap) this.minimap.update();
            if (this.skyIslands) this.skyIslands.update(dt);
            if (this.potions) this.potions.update(dt);
            if (this.accessories) this.accessories.update(dt);
            if (this.lighting) this.lighting.update(dt);
            if (this.quests) this.quests.update();
            if (this.leaderboard) this.leaderboard.update(dt);
            if (this.drone) this.drone.update(dt);
            if (this.ghost) this.ghost.update(dt, this.speedrunActive, this.speedrunTime, this.speedrunCompleted);
            if (this.grapple) this.grapple.update(dt);
            if (this.checkpointFX) this.checkpointFX.update(dt);
            if (this.vfxOverlay) this.vfxOverlay.update(dt);
            if (this.jumpCombos) this.jumpCombos.update(dt);
            if (this.launchers) this.launchers.update(dt);
            if (this.auras) this.auras.update(dt);
            if (this.hats) this.hats.update(dt);

            // Update standard subsystems safely
            if (this.shop) this.shop.update(dt);
            if (this.bots) this.bots.update(dt);
            if (this.gears) this.gears.update(dt);
            if (this.network) this.network.update(dt);
            if (this.physics) this.physics.update(dt, this.player, this.camera);
            if (this.ui) this.ui.update(dt);
        } catch (e) {
            console.error('[RobloxGame] Animation update error caught safely:', e);
        }

        // Always render scene to canvas - never pitch black!
        this.renderer.render(this.scene, this.camera);
    }

    initSpeedrunUI() {
        const pbEl = document.getElementById('stat-pb');
        if (pbEl) {
            if (this.personalBest) pbEl.textContent = this.formatTime(this.personalBest);
            pbEl.style.cursor = 'pointer';
            pbEl.title = 'Click to view Stage Split Times Breakdown';
            pbEl.addEventListener('click', () => this.openSplitsModal());
        }
        const timerEl = document.getElementById('stat-timer');
        if (timerEl) {
            timerEl.addEventListener('click', () => this.restartSpeedrun());
        }
    }

    openSplitsModal() {
        const modal = document.getElementById('splits-modal');
        const list = document.getElementById('splits-modal-list');
        if (!modal || !list) return;

        let storedSplits = {};
        let bestSegments = {};
        try {
            storedSplits = JSON.parse(localStorage.getItem('roblox_obby_splits') || '{}');
            bestSegments = JSON.parse(localStorage.getItem('roblox_best_segments') || '{}');
        } catch (e) {}

        const stageTitles = {
            1: 'Stage 1: Rainbow Steps',
            2: 'Stage 2: Neon Lava Leap',
            3: 'Stage 3: Laser Grid',
            4: 'Stage 4: Spinning Beams',
            5: 'Stage 5: Vanishing Tiles',
            6: "Stage 6: Winner's Peak",
            7: 'Stage 7: Cyber Nebula',
            8: 'Stage 8: Inferno Volcanic Core',
            9: 'Stage 9: Summit of the Titans',
            10: 'Stage 10: The Void Dimension',
            11: 'Stage 11: Celestial Aurora Highway',
            12: 'Stage 12: Dragon Fire Spire',
            13: 'Stage 13: Quantum Cyber Matrix',
            14: 'Stage 14: Chrono Clockwork Towers',
            15: 'Stage 15: Hyperborean Crystal Glaciers',
            16: 'Stage 16: Obsidian Shadow Labyrinth',
            17: 'Stage 17: Astral Zenith Citadel'
        };

        list.innerHTML = '';
        let lastSplit = 0;
        for (let i = 1; i <= 17; i++) {
            const splitTime = storedSplits[i];
            const segment = (splitTime !== undefined) ? (splitTime - lastSplit) : null;
            if (splitTime !== undefined) lastSplit = splitTime;

            const row = document.createElement('div');
            row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:rgba(255,255,255,0.04); border-radius:6px; margin-bottom:6px;';
            row.innerHTML = `
                <div>
                    <div style="font-weight:600; color:#FFF; font-size:13px;">${stageTitles[i] || `Stage ${i}`}</div>
                    <div style="font-size:11px; color:#888;">
                        Segment: ${segment !== null ? segment.toFixed(2) + 's' : '--'}
                        ${bestSegments[i] ? `<span style="color:#FFD700; margin-left:8px;">⚡ PB: ${bestSegments[i]}s</span>` : ''}
                    </div>
                </div>
                <div style="font-weight:bold; color:${splitTime !== undefined ? '#00FF88' : '#666'}; font-size:14px;">
                    ${splitTime !== undefined ? this.formatTime(splitTime) : '--:--.--'}
                </div>
            `;
            list.appendChild(row);
        }

        modal.style.display = 'flex';
    }

    closeSplitsModal() {
        const modal = document.getElementById('splits-modal');
        if (modal) modal.style.display = 'none';
    }

    formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '00:00.00';
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        const ms = Math.floor((seconds * 100) % 100);
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
    }

    restartSpeedrun() {
        this.speedrunTime = 0;
        this.speedrunActive = false;
        this.speedrunCompleted = false;
        this.stageSplits = {};
        this.lastTrackedStage = 0;
        if (this.ghost) this.ghost.onRunReset();
        this.player.currentStage = 0;
        this.player.checkpointPos.set(0, 5, 0);
        this.player.respawn();
        const timerEl = document.getElementById('stat-timer');
        if (timerEl) timerEl.textContent = '00:00.00';
        const splitEl = document.getElementById('stat-split');
        if (splitEl) splitEl.style.display = 'none';
        this.ui.showToastBanner('⏱️ Speedrun reset! Step onto Stage 1 to start timer.');
        this.ui.addChatMessage('Speedrun', '⏱️ Run reset to Spawn. Good luck on your run!', '#00F0FF');
    }

    cycleAtmosphere() {
        if (this.lighting) {
            this.lighting.cyclePreset();
            return;
        }
        const modes = ['day', 'sunset', 'night', 'synthwave'];
        const currentIdx = modes.indexOf(this.timeOfDay);
        const nextMode = modes[(currentIdx + 1) % modes.length];
        this.setAtmosphere(nextMode);

        const labels = {
            day: '☀️ Day',
            sunset: '🌅 Sunset',
            night: '🌙 Night',
            synthwave: '🟣 Synthwave'
        };

        const atmoBtn = document.getElementById('btn-atmosphere');
        if (atmoBtn) atmoBtn.innerHTML = labels[nextMode];

        if (this.ui) {
            this.ui.showToastBanner(`Atmosphere: ${labels[nextMode]}`);
            this.ui.addChatMessage('System', `Atmosphere changed to ${nextMode.toUpperCase()}!`, '#00FF88');
        }
    }

    setAtmosphere(mode) {
        this.timeOfDay = mode;
        if (mode === 'day') {
            this.scene.background = new THREE.Color(0x7EC0EE);
            this.scene.fog.color = new THREE.Color(0x7EC0EE);
            this.sun.color = new THREE.Color(0xFFF6D5);
            this.sun.intensity = 0.85;
            if (this.stars) this.stars.material.opacity = 0.0;
        } else if (mode === 'sunset') {
            this.scene.background = new THREE.Color(0xFF7043);
            this.scene.fog.color = new THREE.Color(0xFF8A65);
            this.sun.color = new THREE.Color(0xFFAB91);
            this.sun.intensity = 0.65;
            if (this.stars) this.stars.material.opacity = 0.25;
        } else if (mode === 'night') {
            this.scene.background = new THREE.Color(0x0A0C16);
            this.scene.fog.color = new THREE.Color(0x0A0C16);
            this.sun.color = new THREE.Color(0x7986CB);
            this.sun.intensity = 0.35;
            if (this.stars) this.stars.material.opacity = 0.95;
        } else if (mode === 'synthwave') {
            this.scene.background = new THREE.Color(0x240046);
            this.scene.fog.color = new THREE.Color(0x3C096C);
            this.sun.color = new THREE.Color(0x00F0FF);
            this.sun.intensity = 0.60;
            if (this.stars) this.stars.material.opacity = 0.85;
        }

        if ((mode === 'night' || mode === 'synthwave') && this.achievements) {
            this.achievements.unlock('stargazer');
        }
    }
}

// Auto start when page loads
window.addEventListener('DOMContentLoaded', () => {
    window.game = new RobloxGame();
});
