/**
 * RideSync — Interactive Web Sandbox & Landing Page Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // --------------------------------------------------------------------------
    // 1. Interactive Audio Canvas Spectrum Visualizers
    // --------------------------------------------------------------------------
    let audioState = {
        isSpeaking: true,
        bitrate: 32, // kbps
        signalDrop: false,
        isPlayingTrack: true,
        trackProgress: 25, // percentage
        trackCurrentSeconds: 55,
        trackTotalSeconds: 220,
        authority: 'Alex'
    };

    // Canvas 1: Hero Mini Visualizer
    const heroCanvas = document.getElementById('heroMiniVisualizer');
    const heroCtx = heroCanvas ? heroCanvas.getContext('2d') : null;

    // Canvas 2: Simulator Main Visualizer
    const simCanvas = document.getElementById('simSpectrumCanvas');
    const simCtx = simCanvas ? simCanvas.getContext('2d') : null;

    let animFrameId;

    function renderAudioVisualizers() {
        // Render Hero Canvas
        if (heroCtx) {
            heroCtx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
            if (audioState.isSpeaking && !audioState.signalDrop) {
                heroCtx.fillStyle = '#4A6B5D';
                const barWidth = 3;
                const gap = 3;
                const barCount = 10;
                const time = Date.now() * 0.008;

                for (let i = 0; i < barCount; i++) {
                    const h = Math.sin(time + i * 0.7) * 10 + 14;
                    heroCtx.fillRect(i * (barWidth + gap) + 4, (heroCanvas.height - h) / 2, barWidth, h);
                }
            } else {
                heroCtx.fillStyle = '#94A3B8';
                heroCtx.fillRect(10, heroCanvas.height / 2 - 1, 60, 2);
            }
        }

        // Render Simulator Main Canvas
        if (simCtx) {
            simCtx.clearRect(0, 0, simCanvas.width, simCanvas.height);

            if (audioState.signalDrop) {
                // Render Signal Loss Warning Line
                simCtx.fillStyle = '#EF4444';
                simCtx.font = '12px "Plus Jakarta Sans", sans-serif';
                simCtx.fillText('⚠️ SIGNAL LOST (Tunnel) — Local music active, reconnecting WebRTC ICE...', 20, 55);
            } else if (audioState.isSpeaking) {
                // Render Spectrum Wave
                const barCount = 36;
                const width = simCanvas.width;
                const height = simCanvas.height;
                const barWidth = 6;
                const gap = 4;
                const time = Date.now() * 0.006;

                for (let i = 0; i < barCount; i++) {
                    const amp = (audioState.bitrate / 48) * 35;
                    const h = Math.abs(Math.sin(time + i * 0.4) * Math.cos(i * 0.2)) * amp + 6;
                    
                    // Gradient Fill
                    const gradient = simCtx.createLinearGradient(0, height - h, 0, height);
                    gradient.addColorStop(0, '#D96B43');
                    gradient.addColorStop(1, '#4A6B5D');
                    
                    simCtx.fillStyle = gradient;
                    simCtx.fillRect(i * (barWidth + gap) + 12, (height - h) / 2, barWidth, h);
                }
            } else {
                simCtx.fillStyle = '#64748B';
                simCtx.font = '13px "Plus Jakarta Sans", sans-serif';
                simCtx.fillText('🎙️ Intercom Voice Muted (Click "Mute Intercom" to toggle)', 50, 55);
            }
        }

        animFrameId = requestAnimationFrame(renderAudioVisualizers);
    }

    renderAudioVisualizers();

    // --------------------------------------------------------------------------
    // 2. Simulated Music Player Progress Timer
    // --------------------------------------------------------------------------
    setInterval(() => {
        if (audioState.isPlayingTrack) {
            audioState.trackCurrentSeconds++;
            if (audioState.trackCurrentSeconds >= audioState.trackTotalSeconds) {
                audioState.trackCurrentSeconds = 0;
            }
            
            const pct = (audioState.trackCurrentSeconds / audioState.trackTotalSeconds) * 100;
            audioState.trackProgress = pct;

            // Update Hero Time
            const heroCurr = document.getElementById('heroCurrentTime');
            const heroFill = document.getElementById('heroProgressFill');
            if (heroCurr) heroCurr.textContent = formatTime(audioState.trackCurrentSeconds);
            if (heroFill) heroFill.style.width = pct + '%';

            // Update Simulator Time
            const simCurr = document.getElementById('simCurrentTime');
            const simBar = document.getElementById('simTrackProgressBar');
            if (simCurr) simCurr.textContent = formatTime(audioState.trackCurrentSeconds);
            if (simBar) simBar.style.width = pct + '%';
        }
    }, 1000);

    function formatTime(secs) {
        const m = Math.floor(secs / 60);
        const s = Math.floor(secs % 60);
        return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }

    // --------------------------------------------------------------------------
    // 3. Simulator Controls & Interactions
    // --------------------------------------------------------------------------
    // Intercom Mute Toggle
    const btnSimToggleVoice = document.getElementById('btnSimToggleVoice');
    const simVoiceIcon = document.getElementById('simVoiceIcon');
    const simVoiceStateText = document.getElementById('simVoiceStateText');
    const simVoiceStatusChip = document.getElementById('simVoiceStatusChip');

    if (btnSimToggleVoice) {
        btnSimToggleVoice.addEventListener('click', () => {
            audioState.isSpeaking = !audioState.isSpeaking;
            if (audioState.isSpeaking) {
                simVoiceIcon.textContent = '🎙️';
                simVoiceStateText.textContent = 'Mute Intercom';
                simVoiceStatusChip.textContent = 'CONNECTED (SFU)';
                simVoiceStatusChip.className = 'status-chip live';
                addSystemLog('Voice intercom unmuted. Opus SFU stream active.');
            } else {
                simVoiceIcon.textContent = '🔇';
                simVoiceStateText.textContent = 'Unmute Intercom';
                simVoiceStatusChip.textContent = 'VOICE MUTED';
                simVoiceStatusChip.className = 'status-chip offline';
                addSystemLog('Voice intercom muted by local user.');
            }
        });
    }

    // Signal Quality Sandbox Slider
    const simSignalSlider = document.getElementById('simSignalSlider');
    const simSignalLabel = document.getElementById('simSignalLabel');
    const heroBitrateText = document.getElementById('heroBitrateText');
    const simVisualizerLabel = document.getElementById('simVisualizerLabel');

    if (simSignalSlider) {
        simSignalSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            if (val === 1) {
                audioState.bitrate = 12;
                simSignalLabel.textContent = 'Patchy (12 kbps)';
                if (heroBitrateText) heroBitrateText.textContent = 'Opus 12 kbps';
                if (simVisualizerLabel) simVisualizerLabel.textContent = 'Live Opus Waveform — 12 kbps (Reduced Bitrate)';
                addSystemLog('Network RTT increased. Opus codec automatically downscaled to 12 kbps.');
            } else if (val === 2) {
                audioState.bitrate = 32;
                simSignalLabel.textContent = 'Good (32 kbps)';
                if (heroBitrateText) heroBitrateText.textContent = 'Opus 32 kbps';
                if (simVisualizerLabel) simVisualizerLabel.textContent = 'Live Opus Waveform — 32 kbps';
                addSystemLog('Network stable. Voice bitrate set to standard 32 kbps.');
            } else {
                audioState.bitrate = 48;
                simSignalLabel.textContent = 'Optimal (48 kbps)';
                if (heroBitrateText) heroBitrateText.textContent = 'Opus 48 kbps';
                if (simVisualizerLabel) simVisualizerLabel.textContent = 'Live Opus Waveform — 48 kbps (HD Voice)';
                addSystemLog('High quality connection detected. Opus stepped up to 48 kbps HD voice.');
            }
        });
    }

    // Simulate Tunnel Signal Drop Button
    const btnSimTriggerSignalDrop = document.getElementById('btnSimTriggerSignalDrop');
    if (btnSimTriggerSignalDrop) {
        btnSimTriggerSignalDrop.addEventListener('click', () => {
            audioState.signalDrop = true;
            simVoiceStatusChip.textContent = 'RECONNECTING (ICE)...';
            simVoiceStatusChip.className = 'status-chip offline';
            addSystemLog('⚠️ Cell signal dropped (Tunnel). Music playback continuing seamlessly from local cache.');

            setTimeout(() => {
                addSystemLog('🔄 Background ICE restart initiated with exponential backoff...');
            }, 1200);

            setTimeout(() => {
                audioState.signalDrop = false;
                simVoiceStatusChip.textContent = 'CONNECTED (SFU)';
                simVoiceStatusChip.className = 'status-chip live';
                addSystemLog('✅ ICE connection re-established! Intercom voice resumed.');
            }, 3500);
        });
    }

    // DJ Authority Handoff Switcher
    const authorityRidersGrid = document.getElementById('authorityRidersGrid');
    const heroAuthorityName = document.getElementById('heroAuthorityName');

    if (authorityRidersGrid) {
        const buttons = authorityRidersGrid.querySelectorAll('.rider-select-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const riderName = btn.getAttribute('data-rider');
                buttons.forEach(b => {
                    b.classList.remove('active');
                    const tag = b.querySelector('.tag-authority');
                    if (tag) tag.remove();
                });

                btn.classList.add('active');
                const tagSpan = document.createElement('span');
                tagSpan.className = 'tag-authority';
                tagSpan.textContent = 'DJ Authority';
                btn.appendChild(tagSpan);

                audioState.authority = riderName;
                if (heroAuthorityName) heroAuthorityName.textContent = `${riderName} ${riderName === 'Alex' ? '(Admin)' : ''}`;

                addSystemLog(`👑 Admin delegated DJ Music Authority to ${riderName}.`);
            });
        });
    }

    // Play/Pause Track Button in Simulator
    const btnSimPlayPause = document.getElementById('btnSimPlayPause');
    const simPlayIcon = document.getElementById('simPlayIcon');

    if (btnSimPlayPause) {
        btnSimPlayPause.addEventListener('click', () => {
            audioState.isPlayingTrack = !audioState.isPlayingTrack;
            if (audioState.isPlayingTrack) {
                simPlayIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'; // Pause icon
                addSystemLog(`▶️ Track playback resumed by DJ Authority (${audioState.authority}).`);
            } else {
                simPlayIcon.innerHTML = '<path d="M8 5v14l11-7z"/>'; // Play icon
                addSystemLog(`⏸️ Track paused by DJ Authority (${audioState.authority}).`);
            }
        });
    }

    // System Log Logging Helper
    const simSystemLog = document.getElementById('simSystemLog');
    const btnClearLog = document.getElementById('btnClearLog');

    function addSystemLog(msg) {
        if (!simSystemLog) return;
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        
        const p = document.createElement('p');
        p.className = 'log-entry';
        p.innerHTML = `<span class="log-time">${timeStr}</span> ${msg}`;
        simSystemLog.appendChild(p);
        simSystemLog.scrollTop = simSystemLog.scrollHeight;
    }

    if (btnClearLog) {
        btnClearLog.addEventListener('click', () => {
            if (simSystemLog) simSystemLog.innerHTML = '';
        });
    }

    // Copy Room Code Button
    const btnCopyRoomCode = document.getElementById('btnCopyRoomCode');
    const simRoomCodeInput = document.getElementById('simRoomCodeInput');

    if (btnCopyRoomCode && simRoomCodeInput) {
        btnCopyRoomCode.addEventListener('click', () => {
            navigator.clipboard.writeText(simRoomCodeInput.value).then(() => {
                const orig = btnCopyRoomCode.innerHTML;
                btnCopyRoomCode.innerHTML = '✓';
                setTimeout(() => { btnCopyRoomCode.innerHTML = orig; }, 1500);
                addSystemLog(`📋 Room code ${simRoomCodeInput.value} copied to clipboard.`);
            });
        });
    }

    // --------------------------------------------------------------------------
    // 4. Bandwidth Savings Calculator Logic
    // --------------------------------------------------------------------------
    const calcRidersRange = document.getElementById('calcRidersRange');
    const calcHoursRange = document.getElementById('calcHoursRange');
    const valRiders = document.getElementById('valRiders');
    const valHours = document.getElementById('valHours');

    const resStandardData = document.getElementById('resStandardData');
    const resRideSyncData = document.getElementById('resRideSyncData');
    const barStandard = document.getElementById('barStandard');
    const barRideSync = document.getElementById('barRideSync');
    const resSavedPercent = document.getElementById('resSavedPercent');
    const resSavedDetail = document.getElementById('resSavedDetail');

    function updateCalculator() {
        if (!calcRidersRange || !calcHoursRange) return;

        const riders = parseInt(calcRidersRange.value);
        const hours = parseInt(calcHoursRange.value);

        valRiders.textContent = riders;
        valHours.textContent = hours;

        // Standard App (Discord + Spotify high quality):
        // Music Stream: ~320 kbps = ~144 MB/hr per rider
        // Voice Call: ~96 kbps = ~43 MB/hr per rider
        // Total Standard per rider per hour = ~187 MB/hr
        const standardGB = (riders * hours * 0.375).toFixed(2); // GB

        // RideSync:
        // Music: Pre-synced locally (0 MB ongoing stream)
        // Voice Intercom: ~24 kbps average Opus = ~10.8 MB/hr per rider
        // Control signals: negligible (<1 MB)
        const rideSyncGB = (riders * hours * 0.011).toFixed(2); // GB

        const savedGB = (standardGB - rideSyncGB).toFixed(2);
        const pctSaved = Math.round(((standardGB - rideSyncGB) / standardGB) * 100);

        if (resStandardData) resStandardData.textContent = `${standardGB} GB`;
        if (resRideSyncData) resRideSyncData.textContent = `${rideSyncGB} GB`;
        
        if (barStandard) barStandard.style.width = '100%';
        if (barRideSync) {
            const relPct = Math.max(3, Math.min(100, Math.round((rideSyncGB / standardGB) * 100)));
            barRideSync.style.width = `${relPct}%`;
        }

        if (resSavedPercent) resSavedPercent.textContent = `${pctSaved}% Total Data Saved!`;
        if (resSavedDetail) resSavedDetail.textContent = `Your group saves over ${savedGB} GB of mobile data on a ${hours}-hour ride with ${riders} riders.`;
    }

    if (calcRidersRange && calcHoursRange) {
        calcRidersRange.addEventListener('input', updateCalculator);
        calcHoursRange.addEventListener('input', updateCalculator);
        updateCalculator();
    }

    // --------------------------------------------------------------------------
    // 5. 8-Step Interactive Journey Stepper Tabs
    // --------------------------------------------------------------------------
    const stepsData = {
        1: {
            heading: '1. Starting a Ride Session',
            desc: 'The ride admin creates a ride session in seconds and receives a short, easy-to-read 6-character room code (e.g. RD7X2K). The admin is automatically granted initial music authority.',
            icon: '🚀',
            tag: 'No account registration needed'
        },
        2: {
            heading: '2. Joining a Ride Code',
            desc: 'Riders enter the 6-character code on their phone. The app immediately connects each rider to the room state WebSocket and negotiates WebRTC SFU voice connection.',
            icon: '🔗',
            tag: 'Instant 1-tap join'
        },
        3: {
            heading: '3. Talking (Always-On Intercom)',
            desc: 'All connected riders speak and hear each other continuously with zero push-to-talk buttons required. Voice bitrate dynamically adapts between 12-48 kbps based on live signal.',
            icon: '🎙️',
            tag: 'Adaptive Opus Voice SFU'
        },
        4: {
            heading: '4. Pre-Ride Playlist Sync',
            desc: 'Riders tap "Sync Playlist" before setting off, downloading royalty-free track files to local storage over Wi-Fi. This front-loads data usage so zero streaming happens on the road.',
            icon: '⚡',
            tag: '100% Offline Local Cache'
        },
        5: {
            heading: '5. Synchronized Shared Playback',
            desc: 'When the authority holder hits play, RideSync sends a tiny control payload (< 1 KB) containing the track ID and timestamp. Everyone’s phone plays their local file synchronously.',
            icon: '🎵',
            tag: 'Zero Stream Data Cost'
        },
        6: {
            heading: '6. Handing Off DJ Authority',
            desc: 'The ride leader can delegate music authority to any other rider with one tap. The new authority holder gains play/pause/skip control without DJ chaos.',
            icon: '👑',
            tag: 'Single Authority Control'
        },
        7: {
            heading: '7. Weak Signal Resilience',
            desc: 'If a rider passes through a mountain tunnel, local music continues playing without a glitch! Voice channel auto-reconnects in the background via ICE restart as soon as signal returns.',
            icon: '⛰️',
            tag: 'Zero Music Buffering'
        },
        8: {
            heading: '8. Leaving / Ending Ride',
            desc: 'Individual riders can drop out at any time without disturbing the rest of the group. When the ride ends, the admin closes the room.',
            icon: '🏁',
            tag: 'Clean Session Closure'
        }
    };

    const stepsTabs = document.getElementById('stepsTabs');
    const stepHeading = document.getElementById('stepHeading');
    const stepDesc = document.getElementById('stepDesc');
    const stepIconBox = document.getElementById('stepIconBox');
    const stepTag = document.getElementById('stepTag');

    if (stepsTabs) {
        const tabs = stepsTabs.querySelectorAll('.step-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const stepNum = tab.getAttribute('data-step');
                const data = stepsData[stepNum];
                if (data) {
                    if (stepHeading) stepHeading.textContent = data.heading;
                    if (stepDesc) stepDesc.textContent = data.desc;
                    if (stepIconBox) stepIconBox.textContent = data.icon;
                    if (stepTag) stepTag.textContent = data.tag;
                }
            });
        });
    }

    // --------------------------------------------------------------------------
    // 6. Interactive Modal (Create / Join Ride)
    // --------------------------------------------------------------------------
    const roomModal = document.getElementById('roomModal');
    const btnOpenJoinModal = document.getElementById('btnOpenJoinModal');
    const btnOpenCreateModal = document.getElementById('btnOpenCreateModal');
    const btnBannerStart = document.getElementById('btnBannerStart');
    const btnBannerJoin = document.getElementById('btnBannerJoin');
    const btnCloseModal = document.getElementById('btnCloseModal');

    const modalTabCreate = document.getElementById('modalTabCreate');
    const modalTabJoin = document.getElementById('modalTabJoin');
    const viewCreate = document.getElementById('viewCreate');
    const viewJoin = document.getElementById('viewJoin');

    const btnRegenerateCode = document.getElementById('btnRegenerateCode');
    const generatedCodeText = document.getElementById('generatedCodeText');

    function openModal(mode = 'create') {
        if (!roomModal) return;
        roomModal.classList.add('active');
        if (mode === 'create') {
            switchModalTab('create');
        } else {
            switchModalTab('join');
        }
    }

    function closeModal() {
        if (roomModal) roomModal.classList.remove('active');
    }

    function switchModalTab(tab) {
        if (tab === 'create') {
            modalTabCreate.classList.add('active');
            modalTabJoin.classList.remove('active');
            viewCreate.classList.remove('hidden');
            viewJoin.classList.add('hidden');
        } else {
            modalTabJoin.classList.add('active');
            modalTabCreate.classList.remove('active');
            viewJoin.classList.remove('hidden');
            viewCreate.classList.add('hidden');
        }
    }

    if (btnOpenJoinModal) btnOpenJoinModal.addEventListener('click', () => openModal('join'));
    if (btnOpenCreateModal) btnOpenCreateModal.addEventListener('click', () => openModal('create'));
    if (btnBannerStart) btnBannerStart.addEventListener('click', () => openModal('create'));
    if (btnBannerJoin) btnBannerJoin.addEventListener('click', () => openModal('join'));
    if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);

    if (roomModal) {
        roomModal.addEventListener('click', (e) => {
            if (e.target === roomModal) closeModal();
        });
    }

    if (modalTabCreate) modalTabCreate.addEventListener('click', () => switchModalTab('create'));
    if (modalTabJoin) modalTabJoin.addEventListener('click', () => switchModalTab('join'));

    // Code Generator Helper
    function generateRandomCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    if (btnRegenerateCode && generatedCodeText) {
        btnRegenerateCode.addEventListener('click', () => {
            generatedCodeText.textContent = generateRandomCode();
        });
    }

    const btnConfirmCreate = document.getElementById('btnConfirmCreate');
    const btnConfirmJoin = document.getElementById('btnConfirmJoin');

    if (btnConfirmCreate) {
        btnConfirmCreate.addEventListener('click', () => {
            const adminName = document.getElementById('inputAdminName')?.value || 'Admin';
            const code = generatedCodeText?.textContent || 'RD7X2K';
            closeModal();
            addSystemLog(`🚀 New Ride Created by ${adminName}! Code: ${code}`);
            window.location.hash = '#simulator';
        });
    }

    if (btnConfirmJoin) {
        btnConfirmJoin.addEventListener('click', () => {
            const riderName = document.getElementById('inputRiderName')?.value || 'Rider';
            const code = document.getElementById('inputJoinCode')?.value.toUpperCase() || 'RD7X2K';
            closeModal();
            addSystemLog(`👤 ${riderName} joined room ${code}. SFU Voice & State Connected.`);
            window.location.hash = '#simulator';
        });
    }

    // Mobile Hamburger Menu
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const navLinks = document.getElementById('navLinks');

    if (hamburgerMenu && navLinks) {
        hamburgerMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
});
