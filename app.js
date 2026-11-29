/**
 * RideSync — Production Ready Web Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {

    // --------------------------------------------------------------------------
    // 1. GLOBAL TOP SCROLL PROGRESS BAR
    // --------------------------------------------------------------------------
    const scrollProgressGlobal = document.getElementById('scrollProgressGlobal');

    window.addEventListener('scroll', () => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalHeight > 0 && scrollProgressGlobal) {
            const progress = (window.scrollY / totalHeight) * 100;
            scrollProgressGlobal.style.width = `${progress}%`;
        }
    }, { passive: true });

    // --------------------------------------------------------------------------
    // 2. SCROLL REVEAL OBSERVER
    // --------------------------------------------------------------------------
    const revealElements = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.getAttribute('data-delay') || 0;
                    setTimeout(() => {
                        entry.target.classList.add('revealed');
                    }, parseInt(delay));
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('revealed'));
    }

    // --------------------------------------------------------------------------
    // 3. AUDIO SPECTRUM CANVAS VISUALIZERS
    // --------------------------------------------------------------------------
    let audioState = {
        isSpeaking: true,
        bitrate: 32,
        signalDrop: false,
        isPlayingTrack: true,
        trackProgress: 25,
        trackCurrentSeconds: 55,
        trackTotalSeconds: 220,
        authority: 'Alex'
    };

    const heroCanvas = document.getElementById('heroMiniVisualizer');
    const heroCtx = heroCanvas ? heroCanvas.getContext('2d') : null;

    const simCanvas = document.getElementById('simSpectrumCanvas');
    const simCtx = simCanvas ? simCanvas.getContext('2d') : null;

    function renderAudioVisualizers() {
        if (heroCtx && heroCanvas) {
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

        if (simCtx && simCanvas) {
            simCtx.clearRect(0, 0, simCanvas.width, simCanvas.height);

            if (audioState.signalDrop) {
                simCtx.fillStyle = '#EF4444';
                simCtx.font = '12px "Plus Jakarta Sans", sans-serif';
                simCtx.fillText('⚠️ SIGNAL LOST (Tunnel) — Local music active, reconnecting WebRTC ICE...', 20, 55);
            } else if (audioState.isSpeaking) {
                const barCount = 36;
                const height = simCanvas.height;
                const barWidth = 6;
                const gap = 4;
                const time = Date.now() * 0.006;

                for (let i = 0; i < barCount; i++) {
                    const amp = (audioState.bitrate / 48) * 35;
                    const h = Math.abs(Math.sin(time + i * 0.4) * Math.cos(i * 0.2)) * amp + 6;
                    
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

        requestAnimationFrame(renderAudioVisualizers);
    }

    renderAudioVisualizers();

    // --------------------------------------------------------------------------
    // 4. MUSIC PLAYER PROGRESS TIMER
    // --------------------------------------------------------------------------
    setInterval(() => {
        if (audioState.isPlayingTrack) {
            audioState.trackCurrentSeconds++;
            if (audioState.trackCurrentSeconds >= audioState.trackTotalSeconds) {
                audioState.trackCurrentSeconds = 0;
            }
            
            const pct = (audioState.trackCurrentSeconds / audioState.trackTotalSeconds) * 100;
            audioState.trackProgress = pct;

            const heroCurr = document.getElementById('heroCurrentTime');
            const heroFill = document.getElementById('heroProgressFill');
            if (heroCurr) heroCurr.textContent = formatTime(audioState.trackCurrentSeconds);
            if (heroFill) heroFill.style.width = pct + '%';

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
    // 5. SIMULATOR CONTROLS & LOG SYSTEM
    // --------------------------------------------------------------------------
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

    const btnSimPlayPause = document.getElementById('btnSimPlayPause');
    const simPlayIcon = document.getElementById('simPlayIcon');

    if (btnSimPlayPause) {
        btnSimPlayPause.addEventListener('click', () => {
            audioState.isPlayingTrack = !audioState.isPlayingTrack;
            if (audioState.isPlayingTrack) {
                simPlayIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
                addSystemLog(`▶️ Track playback resumed by DJ Authority (${audioState.authority}).`);
            } else {
                simPlayIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
                addSystemLog(`⏸️ Track paused by DJ Authority (${audioState.authority}).`);
            }
        });
    }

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
    // 6. BANDWIDTH SAVINGS CALCULATOR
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

        const standardGB = (riders * hours * 0.375).toFixed(2);
        const rideSyncGB = (riders * hours * 0.011).toFixed(2);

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
    // 7. REDESIGNED 8-STEP WORKFLOW SHOWCASE
    // --------------------------------------------------------------------------
    const stepsData = {
        1: {
            phase: 'PHASE 01',
            heading: '1. Starting a Ride Session',
            desc: 'The ride admin creates a ride session in seconds and receives a short, easy-to-read 6-character room code (e.g. RD7X2K). The admin is automatically granted initial music authority.',
            bullets: [
                'No user registration or paid accounts required',
                'Admin automatically holds initial DJ music authority'
            ],
            icon: '🚀',
            title: 'Session Host Initialized',
            tag: 'ROOM CODE: RD7X2K'
        },
        2: {
            phase: 'PHASE 02',
            heading: '2. Joining via Room Code',
            desc: 'Riders enter the 6-character room code on their devices. The app immediately connects each rider to the room state WebSocket and negotiates WebRTC SFU voice connections.',
            bullets: [
                'Single upload connection per rider via SFU media server',
                'Real-time WebSocket room state synchronizer'
            ],
            icon: '🔗',
            title: 'WebRTC SFU Connected',
            tag: 'SIGNAL: 100% LATENCY < 40ms'
        },
        3: {
            phase: 'PHASE 03',
            heading: '3. Group Intercom Talking',
            desc: 'All connected riders speak and hear each other continuously with zero push-to-talk buttons required. Voice bitrate dynamically adapts between 12-48 kbps based on live network quality.',
            bullets: [
                'Always-on group voice intercom stream',
                'Adaptive Opus codec scales down during patchy mobile coverage'
            ],
            icon: '🎙️',
            title: 'Always-On Opus Channel',
            tag: 'BITRATE: 12-48 kbps ADAPTIVE'
        },
        4: {
            phase: 'PHASE 04',
            heading: '4. Pre-Ride Playlist Sync',
            desc: 'Riders tap "Sync Playlist" before setting off, downloading royalty-free track files to local phone storage over Wi-Fi. This front-loads data usage so zero streaming happens on the road.',
            bullets: [
                'One-time pre-ride Wi-Fi download (~140 MB)',
                '100% offline playback with 0 KB stream usage during ride'
            ],
            icon: '⚡',
            title: 'Local Storage Cached',
            tag: 'PLAYLIST CACHED: 12 TRACKS (142 MB)'
        },
        5: {
            phase: 'PHASE 05',
            heading: '5. Synchronized Shared Playback',
            desc: 'When the authority holder hits play, RideSync sends a tiny control payload (< 1 KB) containing the track ID and start timestamp. Everyone’s phone plays their local file synchronously.',
            bullets: [
                'Millisecond-accurate track timestamp synchronization',
                'Independent rider control for intercom voice vs music volume'
            ],
            icon: '🎵',
            title: 'Local Playback Synced',
            tag: 'CONTROL SIGNAL: < 1 KB DATA'
        },
        6: {
            phase: 'PHASE 06',
            heading: '6. Handing Off DJ Authority',
            desc: 'The ride leader can delegate music authority to any other rider with one tap. The new authority holder gains play/pause/skip control without DJ chaos.',
            bullets: [
                'Single authority holder avoids multi-person aux cord chaos',
                'Admin reassigns authority seamlessly mid-ride'
            ],
            icon: '👑',
            title: 'DJ Authority Delegated',
            tag: 'AUTHORITY: ALEX (ADMIN)'
        },
        7: {
            phase: 'PHASE 07',
            heading: '7. Weak Signal & Tunnel Resilience',
            desc: 'If a rider passes through a mountain tunnel, local music continues playing without a glitch! Voice channel auto-reconnects in the background via ICE restart as soon as signal returns.',
            bullets: [
                'Local music playback never stutters or buffers during tunnel loss',
                'Automatic ICE background restart restores voice intercom'
            ],
            icon: '⛰️',
            title: 'Backcountry ICE Resilience',
            tag: 'SIGNAL RECOVERY: AUTO ICE RESTART'
        },
        8: {
            phase: 'PHASE 08',
            heading: '8. Leaving & Session End',
            desc: 'Individual riders can drop out at any time without disturbing the rest of the group. When the ride ends, the admin closes the room.',
            bullets: [
                'Clean disconnect without affecting remaining riders',
                'Admin room closure ends session state cleanly'
            ],
            icon: '🏁',
            title: 'Session Cleanly Closed',
            tag: 'STATUS: DISCONNECTED'
        }
    };

    const stepsTabs = document.getElementById('stepsTabs');
    const stepBadgeNum = document.getElementById('stepBadgeNum');
    const stepHeading = document.getElementById('stepHeading');
    const stepDesc = document.getElementById('stepDesc');
    const stepBullets = document.getElementById('stepBullets');
    const stepWidgetIcon = document.getElementById('stepWidgetIcon');
    const stepWidgetTitle = document.getElementById('stepWidgetTitle');
    const stepWidgetTag = document.getElementById('stepWidgetTag');

    if (stepsTabs) {
        const tabs = stepsTabs.querySelectorAll('.step-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const stepNum = tab.getAttribute('data-step');
                const data = stepsData[stepNum];
                if (data) {
                    if (stepBadgeNum) stepBadgeNum.textContent = data.phase;
                    if (stepHeading) stepHeading.textContent = data.heading;
                    if (stepDesc) stepDesc.textContent = data.desc;
                    if (stepWidgetIcon) stepWidgetIcon.textContent = data.icon;
                    if (stepWidgetTitle) stepWidgetTitle.textContent = data.title;
                    if (stepWidgetTag) stepWidgetTag.textContent = data.tag;

                    if (stepBullets && data.bullets) {
                        stepBullets.innerHTML = data.bullets.map(b => `
                            <li>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                                <span>${b}</span>
                            </li>
                        `).join('');
                    }
                }
            });
        });
    }

    // --------------------------------------------------------------------------
    // 8. CREATE / JOIN MODAL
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
        if (mode === 'create') switchModalTab('create');
        else switchModalTab('join');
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

    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const navLinks = document.getElementById('navLinks');

    if (hamburgerMenu && navLinks) {
        hamburgerMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // --------------------------------------------------------------------------
    // 9. PLAYLIST / TRACK LINK SYNC (BACKEND PYTHON API)
    // --------------------------------------------------------------------------
    const playlistLinkForm = document.getElementById('playlistLinkForm');
    const playlistUrlInput = document.getElementById('playlistUrlInput');
    const btnFetchPlaylist = document.getElementById('btnFetchPlaylist');
    const playlistSyncStatus = document.getElementById('playlistSyncStatus');
    const playlistProgressWrap = document.getElementById('playlistProgressWrap');
    const playlistProgressFill = document.getElementById('playlistProgressFill');
    const playlistToolbar = document.getElementById('playlistToolbar');
    const playlistMetaTitle = document.getElementById('playlistMetaTitle');
    const playlistSelectedCount = document.getElementById('playlistSelectedCount');
    const btnToggleSelectAll = document.getElementById('btnToggleSelectAll');
    const btnSyncSelected = document.getElementById('btnSyncSelected');
    const playlistTrackList = document.getElementById('playlistTrackList');

    const API_BASE = (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '8000'))
        ? 'http://127.0.0.1:8000'
        : '';

    let currentSyncState = {
        url: '',
        playlistName: 'Playlist',
        tracks: [],
        selectedIndices: new Set(),
        jobId: null,
        pollTimer: null,
        isSyncing: false,
        hasTriggeredDownloads: false,
    };

    function formatFileSize(bytes) {
        if (!bytes) return '';
        if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    function setControlsBusy(isBusy) {
        currentSyncState.isSyncing = isBusy;
        if (btnFetchPlaylist) btnFetchPlaylist.disabled = isBusy;
        updateSelectionSummary();
    }

    function updateSelectionSummary() {
        const total = currentSyncState.tracks.length;
        const selected = currentSyncState.selectedIndices.size;
        const allSelected = total > 0 && selected === total;

        if (playlistSelectedCount) {
            playlistSelectedCount.textContent = `${selected} of ${total} selected`;
        }
        if (btnToggleSelectAll) {
            btnToggleSelectAll.disabled = currentSyncState.isSyncing || total === 0;
            btnToggleSelectAll.textContent = allSelected ? 'Deselect All' : 'Select All';
        }
        if (btnSyncSelected) {
            btnSyncSelected.disabled = currentSyncState.isSyncing || selected === 0;
            btnSyncSelected.textContent = currentSyncState.isSyncing
                ? 'Syncing...'
                : `Sync (${selected})`;
        }
    }

    function renderPlaylistTracks(filesMap = {}) {
        if (!playlistTrackList) return;
        playlistTrackList.replaceChildren();

        const padWidth = Math.max(2, String(currentSyncState.tracks.length).length);
        currentSyncState.tracks.forEach(track => {
            const isChecked = currentSyncState.selectedIndices.has(track.index);
            const row = document.createElement('div');
            row.className = `local-track-row${isChecked ? ' is-selected' : ''}`;

            const label = document.createElement('label');
            label.className = 'track-select-label';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'track-checkbox';
            checkbox.checked = isChecked;
            checkbox.disabled = currentSyncState.isSyncing;
            checkbox.addEventListener('change', () => {
                if (checkbox.checked) {
                    currentSyncState.selectedIndices.add(track.index);
                    row.classList.add('is-selected');
                } else {
                    currentSyncState.selectedIndices.delete(track.index);
                    row.classList.remove('is-selected');
                }
                updateSelectionSummary();
            });

            const indexBadge = document.createElement('span');
            indexBadge.className = 'track-index-badge';
            indexBadge.textContent = `#${String(track.index).padStart(padWidth, '0')}`;

            const details = document.createElement('div');
            details.className = 'local-track-details';
            const titleEl = document.createElement('strong');
            titleEl.textContent = track.query;

            const fileInfo = filesMap[String(track.index)];
            const subEl = document.createElement('span');
            if (fileInfo && fileInfo.status === 'completed' && fileInfo.filename) {
                subEl.textContent = `${fileInfo.filename} • ${formatFileSize(fileInfo.size)}`;
            } else if (fileInfo && fileInfo.status === 'failed') {
                subEl.textContent = 'Download failed for this track';
            } else {
                subEl.textContent = isChecked ? 'Included in sync' : 'Skipped';
            }
            details.append(titleEl, subEl);
            label.append(checkbox, indexBadge, details);

            row.append(label);
            if (fileInfo && fileInfo.status === 'failed') {
                const actions = document.createElement('div');
                actions.className = 'track-row-actions';
                const badge = document.createElement('span');
                badge.className = 'track-state-pill failed';
                badge.textContent = 'Failed';
                actions.append(badge);
                row.append(actions);
            }

            playlistTrackList.appendChild(row);
        });

        updateSelectionSummary();
    }

    function triggerBrowserDownload(url, filename) {
        const a = document.createElement('a');
        a.href = url;
        if (filename) a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    function downloadTracksIndividually(jobId, filesMap) {
        if (currentSyncState.hasTriggeredDownloads) return;
        currentSyncState.hasTriggeredDownloads = true;

        // Trigger in reverse index order (#N -> #01) with a brief stagger so Chrome/Edge
        // handles multiple individual MP3 downloads cleanly and #01 lands at the top of Downloads.
        const readyFiles = Object.values(filesMap || {})
            .filter(item => item && item.status === 'completed' && item.filename)
            .sort((a, b) => b.index - a.index);

        readyFiles.forEach((item, offset) => {
            setTimeout(() => {
                const url = `${API_BASE}/api/jobs/${encodeURIComponent(jobId)}/tracks/${item.index}`;
                triggerBrowserDownload(url, item.filename);
            }, offset * 350);
        });
    }

    function stopPolling() {
        if (currentSyncState.pollTimer) {
            clearInterval(currentSyncState.pollTimer);
            currentSyncState.pollTimer = null;
        }
    }

    async function pollSyncJob(jobId) {
        try {
            const response = await fetch(`${API_BASE}/api/status/${encodeURIComponent(jobId)}`);
            if (!response.ok) throw new Error('Could not read sync status.');
            const job = await response.json();

            const total = job.total_tracks || currentSyncState.selectedIndices.size || 1;
            const done = job.downloaded_tracks || 0;
            const pct = Math.min(100, Math.round((done / total) * 100));

            if (playlistProgressFill) playlistProgressFill.style.width = `${pct}%`;

            if (job.status === 'completed') {
                stopPolling();
                setControlsBusy(false);

                const readyCount = Object.values(job.files || {}).filter(f => f && f.status === 'completed').length;
                if (playlistSyncStatus) {
                    playlistSyncStatus.textContent = `Synced ${readyCount} of ${total} track(s)! Downloading each MP3 individually (allow multiple downloads if prompted).`;
                }
                renderPlaylistTracks(job.files || {});
                addSystemLog(`📥 Synced ${readyCount}/${total} MP3 track(s) from "${currentSyncState.playlistName}".`);
                downloadTracksIndividually(jobId, job.files || {});
            } else if (job.status === 'failed') {
                stopPolling();
                setControlsBusy(false);
                if (playlistSyncStatus) {
                    playlistSyncStatus.textContent = job.error || 'Sync failed. Check the link and try again.';
                }
                renderPlaylistTracks(job.files || {});
            } else {
                renderPlaylistTracks(job.files || {});
                if (playlistSyncStatus) {
                    playlistSyncStatus.textContent = `Syncing tracks on backend (${done}/${total})...`;
                }
            }
        } catch (error) {
            stopPolling();
            setControlsBusy(false);
            if (playlistSyncStatus) {
                playlistSyncStatus.textContent = error.message || 'Lost connection to RideSync server.';
            }
        }
    }

    if (playlistLinkForm && playlistUrlInput) {
        playlistLinkForm.addEventListener('submit', async event => {
            event.preventDefault();
            const rawUrl = playlistUrlInput.value.trim();
            if (!rawUrl) {
                playlistSyncStatus.textContent = 'Paste a playlist or track link first.';
                return;
            }

            stopPolling();
            currentSyncState.jobId = null;
            currentSyncState.hasTriggeredDownloads = false;
            setControlsBusy(false);
            if (playlistProgressWrap) playlistProgressWrap.classList.add('hidden');
            if (playlistProgressFill) playlistProgressFill.style.width = '0%';
            if (btnFetchPlaylist) btnFetchPlaylist.disabled = true;
            playlistSyncStatus.textContent = 'Fetching tracks from link via Python backend...';

            try {
                const response = await fetch(`${API_BASE}/api/extract`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url: rawUrl }),
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.detail || 'Could not extract tracks from that link.');

                currentSyncState.url = rawUrl;
                currentSyncState.playlistName = data.playlist_name || 'Playlist';
                currentSyncState.tracks = Array.isArray(data.tracks) ? data.tracks : [];
                currentSyncState.selectedIndices = new Set(currentSyncState.tracks.map(t => t.index));

                if (playlistMetaTitle) {
                    playlistMetaTitle.textContent = `${currentSyncState.playlistName} (${currentSyncState.tracks.length} tracks)`;
                }
                if (playlistToolbar) playlistToolbar.classList.remove('hidden');
                renderPlaylistTracks();

                playlistSyncStatus.textContent = `Found ${currentSyncState.tracks.length} track(s) in "${currentSyncState.playlistName}". Select what you want and click Sync.`;
                addSystemLog(`🔍 Loaded ${currentSyncState.tracks.length} track(s) from "${currentSyncState.playlistName}".`);
            } catch (error) {
                if (playlistToolbar) playlistToolbar.classList.add('hidden');
                if (playlistTrackList) playlistTrackList.replaceChildren();
                playlistSyncStatus.textContent = error.message || 'Could not reach the RideSync Python server. Start run_local_server.bat first.';
            } finally {
                if (btnFetchPlaylist) btnFetchPlaylist.disabled = false;
            }
        });
    }

    if (btnToggleSelectAll) {
        btnToggleSelectAll.addEventListener('click', () => {
            const total = currentSyncState.tracks.length;
            const allSelected = total > 0 && currentSyncState.selectedIndices.size === total;
            if (allSelected) {
                currentSyncState.selectedIndices.clear();
            } else {
                currentSyncState.selectedIndices = new Set(currentSyncState.tracks.map(t => t.index));
            }
            renderPlaylistTracks();
        });
    }

    if (btnSyncSelected) {
        btnSyncSelected.addEventListener('click', async () => {
            const selectedTracks = currentSyncState.tracks.filter(t => currentSyncState.selectedIndices.has(t.index));
            if (!selectedTracks.length) {
                playlistSyncStatus.textContent = 'Select at least one track to sync.';
                return;
            }

            stopPolling();
            currentSyncState.jobId = null;
            currentSyncState.hasTriggeredDownloads = false;
            setControlsBusy(true);
            if (playlistProgressWrap) playlistProgressWrap.classList.remove('hidden');
            if (playlistProgressFill) playlistProgressFill.style.width = '5%';
            renderPlaylistTracks();

            playlistSyncStatus.textContent = `Starting sync for ${selectedTracks.length} selected track(s)...`;

            try {
                const response = await fetch(`${API_BASE}/api/download`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        url: currentSyncState.url,
                        playlist_name: currentSyncState.playlistName,
                        tracks: selectedTracks,
                    }),
                });
                const job = await response.json();
                if (!response.ok) throw new Error(job.detail || 'Could not start sync job.');

                currentSyncState.jobId = job.job_id;
                await pollSyncJob(job.job_id);
                if (currentSyncState.isSyncing) {
                    currentSyncState.pollTimer = setInterval(() => pollSyncJob(job.job_id), 800);
                }
            } catch (error) {
                setControlsBusy(false);
                playlistSyncStatus.textContent = error.message || 'Failed to start sync.';
                renderPlaylistTracks();
            }
        });
    }
});
