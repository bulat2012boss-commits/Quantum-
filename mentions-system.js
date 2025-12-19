// real-calls-fixed.js v3.0 - Исправлена двусторонняя передача звука

class RealCallsSystem {
    constructor() {
        this.isCallActive = false;
        this.currentCall = null;
        this.localStream = null;
        this.remoteStream = null;
        this.peerConnection = null;
        this.stunServers = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' },
                { urls: 'stun:stun2.l.google.com:19302' }
            ]
        };
        this.ringtoneInterval = null;
        this.currentOscillator = null;
        this.callTimer = null;
        this.callTimeout = null;
        this.isIncomingCall = false;
        this.audioContext = null;
        this.isCallConnected = false;
        this.remoteAudioElement = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.addCallButtons();
        console.log('Real Calls System v3.0 initialized - BIDIRECTIONAL AUDIO FIXED');
    }

    setupEventListeners() {
        // Обработка входящих вызовов
        database.ref('calls').on('child_added', (snapshot) => {
            const callData = snapshot.val();
            if (callData.receiverId === userId && !callData.answered && !callData.ended) {
                this.handleIncomingCall(snapshot.key, callData);
            }
        });

        // Обработка обновлений звонков
        database.ref('calls').on('child_changed', (snapshot) => {
            const callData = snapshot.val();
            const callId = snapshot.key;

            if (callData.ended && this.currentCall === callId) {
                this.endCall();
                return;
            }

            if (callData.answered && callData.receiverId === userId && !this.isCallActive && this.currentCall === callId) {
                this.handleCallAnswered(callId, callData);
                return;
            }

            // Обработка WebRTC сигналов
            if (callData.signal && callData.signal.to === userId && this.currentCall === callId) {
                this.handleSignal(callData.signal, callId);
            }
        });
    }

    addCallButtons() {
        const chatMenu = document.getElementById('chatMenuContent');
        if (chatMenu && !document.getElementById('voiceCallBtn')) {
            const voiceCallItem = document.createElement('div');
            voiceCallItem.className = 'chat-menu-item';
            voiceCallItem.id = 'voiceCallBtn';
            voiceCallItem.innerHTML = '<i class="fas fa-phone"></i> Голосовой звонок';
            
            const videoCallItem = document.createElement('div');
            videoCallItem.className = 'chat-menu-item';
            videoCallItem.id = 'videoCallBtn';
            videoCallItem.innerHTML = '<i class="fas fa-video"></i> Видеозвонок';

            const clearChatBtn = document.getElementById('clearChatBtn');
            if (clearChatBtn) {
                chatMenu.insertBefore(videoCallItem, clearChatBtn);
                chatMenu.insertBefore(voiceCallItem, videoCallItem);
            }

            voiceCallItem.addEventListener('click', () => this.startVoiceCall());
            videoCallItem.addEventListener('click', () => this.startVideoCall());
        }

        this.addCallButtonsToHeader();
    }

    addCallButtonsToHeader() {
        const chatHeader = document.querySelector('.chat-header-actions');
        if (chatHeader && !chatHeader.querySelector('.header-call-btn')) {
            const voiceBtn = document.createElement('button');
            voiceBtn.className = 'chat-menu header-call-btn';
            voiceBtn.innerHTML = '<i class="fas fa-phone"></i>';
            voiceBtn.title = 'Голосовой звонок';
            voiceBtn.onclick = () => this.startVoiceCall();

            const videoBtn = document.createElement('button');
            videoBtn.className = 'chat-menu header-call-btn';
            videoBtn.innerHTML = '<i class="fas fa-video"></i>';
            videoBtn.title = 'Видеозвонок';
            videoBtn.onclick = () => this.startVideoCall();

            chatHeader.insertBefore(videoBtn, chatHeader.firstChild);
            chatHeader.insertBefore(voiceBtn, chatHeader.firstChild);
        }
    }

    async startVoiceCall() {
        if (!currentChatWith) {
            showNotification("Выберите собеседника для звонка");
            return;
        }

        if (this.isCallActive) {
            showNotification("Завершите текущий звонок перед началом нового");
            return;
        }

        try {
            console.log("🔄 Запуск голосового звонка...");
            
            // Останавливаем предыдущие потоки
            await this.cleanupMediaStreams();
            
            this.localStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    sampleRate: 48000,
                    sampleSize: 16,
                    latency: 0.01
                },
                video: false
            });

            console.log("✅ Микрофон доступен, треки:", this.localStream.getAudioTracks().length);

            const callId = this.generateCallId();
            this.currentCall = callId;

            const callData = {
                id: callId,
                callerId: userId,
                callerName: currentUser,
                receiverId: currentChatWith,
                receiverName: currentChatWithName,
                type: 'voice',
                timestamp: Date.now(),
                answered: false,
                ended: false,
                status: 'calling'
            };

            await database.ref('calls/' + callId).set(callData);
            console.log("📞 Звонок создан:", callId);

            this.showOutgoingCallInterface(callData);

            // Инициализируем WebRTC сразу после создания звонка
            await this.initWebRTC(true, callId, currentChatWith);

            // Таймаут звонка
            this.callTimeout = setTimeout(() => {
                if (!this.isCallActive && this.currentCall === callId) {
                    this.endCall();
                    showNotification("Звонок не ответили");
                }
            }, 45000);

        } catch (error) {
            console.error("❌ Ошибка начала звонка:", error);
            this.handleMediaError(error);
        }
    }

    async startVideoCall() {
        if (!currentChatWith) {
            showNotification("Выберите собеседника для звонка");
            return;
        }

        if (this.isCallActive) {
            showNotification("Завершите текущий звонок перед началом нового");
            return;
        }

        try {
            console.log("🔄 Запуск видеозвонка...");
            
            // Останавливаем предыдущие потоки
            await this.cleanupMediaStreams();
            
            this.localStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    sampleRate: 48000,
                    sampleSize: 16,
                    latency: 0.01
                },
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    frameRate: { ideal: 30 }
                }
            });

            console.log("✅ Камера и микрофон доступны");

            const callId = this.generateCallId();
            this.currentCall = callId;

            const callData = {
                id: callId,
                callerId: userId,
                callerName: currentUser,
                receiverId: currentChatWith,
                receiverName: currentChatWithName,
                type: 'video',
                timestamp: Date.now(),
                answered: false,
                ended: false,
                status: 'calling'
            };

            await database.ref('calls/' + callId).set(callData);
            console.log("📹 Видеозвонок создан:", callId);

            this.showOutgoingCallInterface(callData);

            await this.initWebRTC(false, callId, currentChatWith);

            this.callTimeout = setTimeout(() => {
                if (!this.isCallActive && this.currentCall === callId) {
                    this.endCall();
                    showNotification("Видеозвонок не ответили");
                }
            }, 45000);

        } catch (error) {
            console.error("❌ Ошибка начала видеозвонка:", error);
            this.handleMediaError(error);
        }
    }

    async initWebRTC(isVoiceCall, callId, targetUserId) {
        try {
            console.log("🔄 Инициализация WebRTC...");
            
            // Закрываем предыдущее соединение
            if (this.peerConnection) {
                this.peerConnection.close();
                this.peerConnection = null;
            }
            
            this.peerConnection = new RTCPeerConnection(this.stunServers);

            this.setupPeerConnectionHandlers(callId, targetUserId);

            if (this.localStream) {
                this.localStream.getTracks().forEach(track => {
                    console.log("➕ Добавляем локальный трек:", track.kind, track.id, track.readyState);
                    this.peerConnection.addTrack(track, this.localStream);
                });
            }

            // Создаем офер с правильными настройками для двусторонней связи
            const offerOptions = {
                offerToReceiveAudio: true,
                offerToReceiveVideo: !isVoiceCall,
                voiceActivityDetection: true
            };

            const offer = await this.peerConnection.createOffer(offerOptions);
            console.log("📨 Создан офер:", offer.type);

            // Устанавливаем кодек предпочтения для лучшего качества звука
            offer.sdp = this.preferAudioCodec(offer.sdp);
            
            await this.peerConnection.setLocalDescription(offer);
            console.log("✅ Локальное описание установлено");

            await database.ref('calls/' + callId).update({
                signal: {
                    type: 'offer',
                    sdp: offer.sdp,
                    from: userId,
                    to: targetUserId
                }
            });

            console.log("🚀 Офер отправлен");

        } catch (error) {
            console.error("❌ Ошибка WebRTC:", error);
            this.endCall();
        }
    }

    // Функция для настройки предпочтительных аудио кодеков
    preferAudioCodec(sdp) {
        return sdp.replace(/a=rtpmap:111 opus\/48000\/2/g, 'a=rtpmap:111 opus/48000/2\r\na=fmtp:111 minptime=10;useinbandfec=1');
    }

    setupPeerConnectionHandlers(callId, targetUserId) {
        this.peerConnection.ontrack = (event) => {
            console.log("🎵 Получен удаленный поток!", event.streams.length, "потоков");
            console.log("🎵 Треки в потоке:", event.streams[0]?.getTracks().map(t => ({kind: t.kind, id: t.id, enabled: t.enabled})));
            
            if (event.streams && event.streams[0]) {
                this.remoteStream = event.streams[0];
                this.setupRemoteStream();
                
                // ✅ ВАЖНО: Останавливаем звук звонка при получении потока
                if (this.isIncomingCall) {
                    this.stopRingtone();
                    this.isIncomingCall = false;
                }
                
                this.isCallConnected = true;
                showNotification("Соединение установлено");
            }
        };

        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                console.log("🧊 ICE кандидат:", event.candidate);
                database.ref('calls/' + callId).update({
                    signal: {
                        type: 'ice-candidate',
                        candidate: event.candidate,
                        from: userId,
                        to: targetUserId
                    }
                });
            } else {
                console.log("🧊 Все ICE кандидаты собраны");
            }
        };

        this.peerConnection.onconnectionstatechange = () => {
            console.log("🔗 Состояние соединения:", this.peerConnection.connectionState);
            
            if (this.peerConnection.connectionState === 'connected') {
                console.log("✅ WebRTC соединение установлено!");
                this.isCallConnected = true;
                
                // ✅ ВАЖНО: Останавливаем звук звонка при установке соединения
                this.stopRingtone();
                
                // Останавливаем таймаут звонка
                if (this.callTimeout) {
                    clearTimeout(this.callTimeout);
                    this.callTimeout = null;
                }
                
                // Принудительно запускаем воспроизведение звука
                this.forceAudioPlayback();
            } else if (this.peerConnection.connectionState === 'failed' || 
                      this.peerConnection.connectionState === 'disconnected') {
                console.log("❌ Соединение прервано");
                this.isCallConnected = false;
                showNotification("Соединение прервано");
            }
        };

        this.peerConnection.oniceconnectionstatechange = () => {
            console.log("🧊 ICE состояние:", this.peerConnection.iceConnectionState);
            
            if (this.peerConnection.iceConnectionState === 'failed') {
                console.log("❌ ICE соединение не удалось");
                showNotification("Проблемы с соединением");
            }
        };

        this.peerConnection.onsignalingstatechange = () => {
            console.log("📡 Signaling состояние:", this.peerConnection.signalingState);
        };
    }

    setupRemoteStream() {
        console.log("🎵 Настройка удаленного потока...");
        
        if (this.remoteStream) {
            // Создаем или обновляем аудио элемент
            if (!this.remoteAudioElement) {
                this.remoteAudioElement = document.createElement('audio');
                this.remoteAudioElement.id = 'remoteAudio';
                this.remoteAudioElement.autoplay = true;
                this.remoteAudioElement.playsInline = true;
                this.remoteAudioElement.style.display = 'none';
                document.body.appendChild(this.remoteAudioElement);
                
                // Добавляем обработчики для отладки
                this.remoteAudioElement.addEventListener('loadedmetadata', () => {
                    console.log("🎵 Аудио метаданные загружены");
                });
                
                this.remoteAudioElement.addEventListener('canplay', () => {
                    console.log("🎵 Аудио готово к воспроизведению");
                });
                
                this.remoteAudioElement.addEventListener('play', () => {
                    console.log("🎵 Аудио начало воспроизведение");
                });
            }
            
            this.remoteAudioElement.srcObject = this.remoteStream;
            console.log("🔊 Аудио элемент создан и запущен");

            // Настраиваем видео если есть
            const remoteVideo = document.getElementById('remoteVideo');
            if (remoteVideo && this.remoteStream.getVideoTracks().length > 0) {
                remoteVideo.srcObject = this.remoteStream;
                console.log("🎥 Видео элемент настроен");
            }

            // Включаем аудио треки
            const audioTracks = this.remoteStream.getAudioTracks();
            console.log("🎵 Найдены аудио треки:", audioTracks.length);
            
            if (audioTracks.length > 0) {
                audioTracks.forEach((track, index) => {
                    console.log(`🎵 Аудио трек ${index}:`, track.id, track.enabled, track.readyState);
                    track.enabled = true;
                });
                
                // Принудительно запускаем воспроизведение
                this.forceAudioPlayback();
            }
        }
    }

    // Принудительное воспроизведение звука
    async forceAudioPlayback() {
        if (this.remoteAudioElement) {
            try {
                await this.remoteAudioElement.play();
                console.log("🔊 Принудительное воспроизведение запущено");
            } catch (error) {
                console.log("⚠️ Автовоспроизведение заблокировано:", error);
                
                // Показываем кнопку для ручного запуска звука
                this.showAudioPlaybackButton();
            }
        }
    }

    showAudioPlaybackButton() {
        const existingBtn = document.getElementById('audioPlaybackBtn');
        if (existingBtn) existingBtn.remove();
        
        const audioBtn = document.createElement('button');
        audioBtn.id = 'audioPlaybackBtn';
        audioBtn.innerHTML = '🔊 Включить звук';
        audioBtn.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            padding: 15px 25px;
            background: #4facfe;
            color: white;
            border: none;
            border-radius: 10px;
            font-size: 16px;
            cursor: pointer;
            z-index: 10002;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        `;
        
        audioBtn.onclick = async () => {
            try {
                await this.remoteAudioElement.play();
                audioBtn.remove();
                console.log("🔊 Звук включен пользователем");
            } catch (error) {
                console.error("❌ Не удалось включить звук:", error);
            }
        };
        
        document.body.appendChild(audioBtn);
    }

    async handleSignal(signal, callId) {
        if (!this.peerConnection) {
            console.log("❌ PeerConnection не инициализирован");
            return;
        }

        try {
            console.log("📨 Получен сигнал:", signal.type);

            switch (signal.type) {
                case 'offer':
                    console.log("📥 Получен офер");
                    
                    // Для входящего звонка создаем соединение если его нет
                    if (!this.peerConnection) {
                        await this.initWebRTC(signal.type !== 'voice', callId, signal.from);
                    }
                    
                    await this.peerConnection.setRemoteDescription(new RTCSessionDescription({
                        type: 'offer',
                        sdp: signal.sdp
                    }));

                    const answer = await this.peerConnection.createAnswer();
                    answer.sdp = this.preferAudioCodec(answer.sdp);
                    
                    await this.peerConnection.setLocalDescription(answer);

                    await database.ref('calls/' + callId).update({
                        signal: {
                            type: 'answer',
                            sdp: answer.sdp,
                            from: userId,
                            to: signal.from
                        }
                    });
                    console.log("📤 Ответ отправлен");
                    break;

                case 'answer':
                    console.log("📥 Получен ответ");
                    await this.peerConnection.setRemoteDescription(new RTCSessionDescription({
                        type: 'answer',
                        sdp: signal.sdp
                    }));
                    console.log("✅ Удаленное описание установлено");
                    break;

                case 'ice-candidate':
                    console.log("🧊 Получен ICE кандидат");
                    if (signal.candidate) {
                        await this.peerConnection.addIceCandidate(new RTCIceCandidate(signal.candidate));
                        console.log("✅ ICE кандидат добавлен");
                    }
                    break;
            }
        } catch (error) {
            console.error("❌ Ошибка обработки сигнала:", error);
        }
    }

    async handleIncomingCall(callId, callData) {
        if (this.isCallActive) {
            await database.ref('calls/' + callId).update({
                ended: true,
                status: 'busy',
                endedAt: Date.now()
            });
            showNotification("Входящий звонок отклонен (занято)");
            return;
        }

        this.currentCall = callId;
        this.isIncomingCall = true;
        console.log("📞 Входящий звонок:", callId);

        this.showIncomingCallNotification(callData);
        this.playRingtone();

        // Таймаут для автоматического отклонения
        this.callTimeout = setTimeout(async () => {
            if (!this.isCallActive && this.currentCall === callId) {
                await database.ref('calls/' + callId).update({
                    ended: true,
                    status: 'missed',
                    endedAt: Date.now()
                });
                this.hideCallInterface();
                this.stopRingtone();
                showNotification("Пропущенный звонок");
                this.isIncomingCall = false;
            }
        }, 60000);
    }

    showIncomingCallNotification(callData) {
        const notification = document.createElement('div');
        notification.className = 'call-notification active';
        notification.innerHTML = `
            <div class="call-notification-content">
                <div class="call-notification-avatar" style="background: ${this.generateColor(callData.callerId)}">
                    ${callData.callerName.charAt(0).toUpperCase()}
                </div>
                <div class="call-notification-info">
                    <div class="call-notification-name">${callData.callerName}</div>
                    <div class="call-notification-type">${callData.type === 'video' ? 'Видеозвонок' : 'Голосовой звонок'}</div>
                </div>
                <div class="call-notification-buttons">
                    <button class="call-notification-btn accept-btn">
                        <i class="fas fa-phone"></i>
                    </button>
                    <button class="call-notification-btn reject-btn">
                        <i class="fas fa-phone-slash"></i>
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        // Обработчики для кнопок
        notification.querySelector('.accept-btn').onclick = () => this.acceptCall(callData);
        notification.querySelector('.reject-btn').onclick = () => this.rejectCall();

        setTimeout(() => {
            document.addEventListener('click', function hideNotification(e) {
                if (!notification.contains(e.target)) {
                    notification.remove();
                    document.removeEventListener('click', hideNotification);
                }
            });
        }, 100);
    }

    async acceptCall(callData) {
        if (!this.currentCall) return;

        try {
            console.log("✅ Принятие звонка:", this.currentCall);
            
            // ✅ ВАЖНО: Сразу останавливаем звук звонка при принятии
            this.stopRingtone();
            this.isIncomingCall = false;

            // Останавливаем таймаут автоматического отклонения
            if (this.callTimeout) {
                clearTimeout(this.callTimeout);
                this.callTimeout = null;
            }

            const constraints = callData.type === 'video' ? 
                { 
                    audio: {
                        channelCount: 1,
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true,
                        sampleRate: 48000,
                        latency: 0.01
                    },
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    }
                } : 
                { 
                    audio: {
                        channelCount: 1,
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true,
                        sampleRate: 48000,
                        latency: 0.01
                    },
                    video: false 
                };

            // Останавливаем предыдущие потоки
            await this.cleanupMediaStreams();
            
            this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
            console.log("✅ Медиа-устройства доступны, треки:", this.localStream.getTracks().length);

            await database.ref('calls/' + this.currentCall).update({
                answered: true,
                status: 'active',
                answeredAt: Date.now()
            });

            this.isCallActive = true;
            this.showActiveCallInterface(callData);

            // Инициализируем WebRTC для принятия звонка
            await this.initWebRTC(callData.type === 'voice', this.currentCall, callData.callerId);

            this.startCallTimer();

        } catch (error) {
            console.error("❌ Ошибка принятия звонка:", error);
            this.handleMediaError(error);
            this.endCall();
        }
    }

    async rejectCall() {
        if (!this.currentCall) return;

        // ✅ ВАЖНО: Останавливаем звук при отклонении
        this.stopRingtone();
        this.isIncomingCall = false;

        // Останавливаем таймаут
        if (this.callTimeout) {
            clearTimeout(this.callTimeout);
            this.callTimeout = null;
        }

        await database.ref('calls/' + this.currentCall).update({
            ended: true,
            status: 'rejected',
            endedAt: Date.now()
        });

        this.hideCallInterface();
        this.currentCall = null;
        showNotification("Звонок отклонен");
    }

    async endCall() {
        if (!this.currentCall) return;

        console.log("📞 Завершение звонка:", this.currentCall);

        // ✅ ВАЖНО: Останавливаем ВСЕ звуки и таймеры
        this.stopRingtone();
        this.isIncomingCall = false;

        if (this.callTimeout) {
            clearTimeout(this.callTimeout);
            this.callTimeout = null;
        }

        await database.ref('calls/' + this.currentCall).update({
            ended: true,
            status: 'ended',
            endedAt: Date.now()
        });

        // Останавливаем все медиа-потоки
        await this.cleanupMediaStreams();

        // Закрываем WebRTC соединение
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }

        // Удаляем аудио элементы
        if (this.remoteAudioElement) {
            this.remoteAudioElement.srcObject = null;
            this.remoteAudioElement.remove();
            this.remoteAudioElement = null;
        }

        // Удаляем кнопку воспроизведения звука
        const audioBtn = document.getElementById('audioPlaybackBtn');
        if (audioBtn) audioBtn.remove();

        this.hideCallInterface();
        this.stopCallTimer();
        
        this.isCallActive = false;
        this.isCallConnected = false;
        this.currentCall = null;

        console.log("✅ Звонок завершен");
    }

    async cleanupMediaStreams() {
        // Останавливаем локальный поток
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => {
                track.stop();
                track.enabled = false;
            });
            this.localStream = null;
        }

        // Останавливаем удаленный поток
        if (this.remoteStream) {
            this.remoteStream.getTracks().forEach(track => track.stop());
            this.remoteStream = null;
        }
    }

    showActiveCallInterface(callData) {
        this.hideCallInterface();

        const callInterface = document.createElement('div');
        callInterface.className = 'call-interface active';
        callInterface.id = 'callInterface';

        const isVideo = callData.type === 'video';

        callInterface.innerHTML = `
            <div class="call-container">
                <div class="call-header">
                    <div class="call-avatar" style="background: ${this.generateColor(callData.callerId)}">
                        ${callData.callerName.charAt(0).toUpperCase()}
                    </div>
                    <div class="call-info">
                        <div class="call-name">${callData.callerName}</div>
                        <div class="call-status">${this.isCallConnected ? 'Разговор активен' : 'Установка соединения...'}</div>
                        <div class="call-type">${isVideo ? 'Видеозвонок' : 'Голосовой звонок'}</div>
                    </div>
                </div>
                
                ${isVideo ? `
                    <div class="video-container">
                        <video id="remoteVideo" autoplay playsinline></video>
                        <video id="localVideo" autoplay muted playsinline></video>
                    </div>
                ` : `
                    <div class="voice-container">
                        <div class="voice-waves">
                            <div class="wave"></div>
                            <div class="wave"></div>
                            <div class="wave"></div>
                            <div class="wave"></div>
                            <div class="wave"></div>
                        </div>
                        <div style="margin-top: 20px; font-size: 14px; opacity: 0.8;">
                            🔊 Двусторонняя связь активна
                        </div>
                    </div>
                `}
                
                <div class="call-buttons">
                    ${isVideo ? `
                        <button class="call-btn toggle-video-btn">
                            <i class="fas fa-video"></i>
                        </button>
                        <button class="call-btn toggle-audio-btn">
                            <i class="fas fa-microphone"></i>
                        </button>
                    ` : `
                        <button class="call-btn toggle-audio-btn">
                            <i class="fas fa-microphone"></i>
                        </button>
                    `}
                    <button class="call-btn end-call-btn">
                        <i class="fas fa-phone-slash"></i>
                    </button>
                </div>
                
                <div class="call-timer" id="callTimer">00:00</div>
            </div>
        `;

        document.body.appendChild(callInterface);

        // Настраиваем локальное видео
        if (isVideo && this.localStream) {
            const localVideo = document.getElementById('localVideo');
            if (localVideo) {
                localVideo.srcObject = this.localStream;
            }
        }

        // Обработчики кнопок
        if (isVideo) {
            callInterface.querySelector('.toggle-video-btn').onclick = () => this.toggleVideo();
        }
        callInterface.querySelector('.toggle-audio-btn').onclick = () => this.toggleAudio();
        callInterface.querySelector('.end-call-btn').onclick = () => this.endCall();
    }

    toggleVideo() {
        if (this.localStream) {
            const videoTrack = this.localStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                const btn = document.querySelector('.toggle-video-btn');
                if (btn) {
                    btn.innerHTML = videoTrack.enabled ? 
                        '<i class="fas fa-video"></i>' : 
                        '<i class="fas fa-video-slash"></i>';
                    btn.style.background = videoTrack.enabled ? 'rgba(255,255,255,0.2)' : '#ff6b6b';
                }
            }
        }
    }

    toggleAudio() {
        if (this.localStream) {
            const audioTrack = this.localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                const btn = document.querySelector('.toggle-audio-btn');
                if (btn) {
                    btn.innerHTML = audioTrack.enabled ? 
                        '<i class="fas fa-microphone"></i>' : 
                        '<i class="fas fa-microphone-slash"></i>';
                    btn.style.background = audioTrack.enabled ? 'rgba(255,255,255,0.2)' : '#ff6b6b';
                }
                console.log("🎤 Микрофон:", audioTrack.enabled ? "включен" : "выключен");
            }
        }
    }

    showOutgoingCallInterface(callData) {
        this.showActiveCallInterface(callData);
        const statusElement = document.querySelector('.call-status');
        if (statusElement) {
            statusElement.textContent = 'Звоним...';
        }
    }

    hideCallInterface() {
        const callInterface = document.getElementById('callInterface');
        const notification = document.querySelector('.call-notification');
        
        if (callInterface) callInterface.remove();
        if (notification) notification.remove();
    }

    startCallTimer() {
        let seconds = 0;
        this.callTimer = setInterval(() => {
            seconds++;
            const minutes = Math.floor(seconds / 60);
            const secs = seconds % 60;
            const timerElement = document.getElementById('callTimer');
            if (timerElement) {
                timerElement.textContent = 
                    `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }

    stopCallTimer() {
        if (this.callTimer) {
            clearInterval(this.callTimer);
            this.callTimer = null;
        }
    }

    playRingtone() {
        console.log("🔔 Воспроизведение звука звонка...");
        
        try {
            // Создаем AudioContext если его нет
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            // Восстанавливаем контекст если он в suspended состоянии
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.value = 800;
            gainNode.gain.value = 0.1;
            
            oscillator.start();
            
            this.ringtoneInterval = setInterval(() => {
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime + 0.5);
            }, 2000);
            
            this.currentOscillator = oscillator;
        } catch (error) {
            console.log("🔕 Аудио контекст не доступен:", error);
        }
    }

    stopRingtone() {
        console.log("🔕 Остановка звука звонка...");
        
        if (this.ringtoneInterval) {
            clearInterval(this.ringtoneInterval);
            this.ringtoneInterval = null;
        }
        if (this.currentOscillator) {
            try {
                this.currentOscillator.stop();
            } catch (e) {
                // Игнорируем ошибки остановки
            }
            this.currentOscillator = null;
        }
        
        // Закрываем AudioContext
        if (this.audioContext) {
            this.audioContext.close().catch(() => {});
            this.audioContext = null;
        }
    }

    handleMediaError(error) {
        console.error("❌ Медиа ошибка:", error);
        let message = "Ошибка доступа к медиа-устройствам";
        
        if (error.name === 'NotAllowedError') {
            message = "Разрешите доступ к микрофону и камере в настройках браузера";
        } else if (error.name === 'NotFoundError') {
            message = "Микрофон или камера не найдены";
        } else if (error.name === 'NotReadableError') {
            message = "Ошибка доступа к медиа-устройствам. Проверьте, не используются ли они другим приложением";
        } else if (error.name === 'OverconstrainedError') {
            message = "Требуемые настройки камеры/микрофона не поддерживаются";
        }
        
        showNotification(message);
        this.endCall();
    }

    async handleCallAnswered(callId, callData) {
        if (this.currentCall === callId && !this.isCallActive) {
            console.log("✅ Звонок принят другим пользователем");
            
            // ✅ ВАЖНО: Останавливаем звук звонка
            this.stopRingtone();
            this.isIncomingCall = false;
            
            // Останавливаем таймаут
            if (this.callTimeout) {
                clearTimeout(this.callTimeout);
                this.callTimeout = null;
            }
            
            this.isCallActive = true;
            this.showActiveCallInterface(callData);
            this.startCallTimer();
        }
    }

    generateCallId() {
        return 'call_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateColor(userId) {
        const colors = ['#4facfe', '#00f2fe', '#a0d2eb', '#7fdbda', '#6a9bd8', '#ff6b6b', '#ffa726', '#66bb6a'];
        let hash = 0;
        for (let i = 0; i < userId.length; i++) {
            hash = userId.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    }
}

// Глобальная инициализация
let realCallsSystem;

document.addEventListener('DOMContentLoaded', function() {
    realCallsSystem = new RealCallsSystem();
});

// CSS стили (остаются те же)
const realCallsStyles = `
<style>
.call-interface {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);
    z-index: 10000;
    display: none;
}

.call-interface.active {
    display: flex;
    align-items: center;
    justify-content: center;
}

.call-container {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    border-radius: 20px;
    padding: 30px;
    text-align: center;
    color: white;
    max-width: 400px;
    width: 90%;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.call-header {
    margin-bottom: 30px;
}

.call-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    font-weight: bold;
    color: white;
    margin: 0 auto 15px;
    border: 3px solid rgba(255, 255, 255, 0.3);
}

.call-name {
    font-size: 24px;
    font-weight: bold;
    margin-bottom: 5px;
}

.call-status {
    font-size: 16px;
    opacity: 0.9;
    margin-bottom: 5px;
}

.call-type {
    font-size: 14px;
    opacity: 0.7;
}

.video-container {
    position: relative;
    width: 100%;
    height: 250px;
    margin-bottom: 20px;
    border-radius: 15px;
    overflow: hidden;
    background: rgba(0, 0, 0, 0.5);
    border: 2px solid rgba(255, 255, 255, 0.1);
}

#remoteVideo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    background: #000;
}

#localVideo {
    position: absolute;
    bottom: 10px;
    right: 10px;
    width: 120px;
    height: 90px;
    border-radius: 10px;
    border: 2px solid white;
    object-fit: cover;
    background: #000;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.voice-container {
    margin-bottom: 30px;
    padding: 40px 0;
}

.voice-waves {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    height: 50px;
}

.wave {
    width: 6px;
    height: 20px;
    background: #4facfe;
    border-radius: 3px;
    animation: voiceWave 1.5s ease-in-out infinite;
}

.wave:nth-child(2) { animation-delay: 0.2s; }
.wave:nth-child(3) { animation-delay: 0.4s; }
.wave:nth-child(4) { animation-delay: 0.6s; }
.wave:nth-child(5) { animation-delay: 0.8s; }

@keyframes voiceWave {
    0%, 100% { height: 20px; background: #4facfe; }
    50% { height: 40px; background: #00f2fe; }
}

.call-buttons {
    display: flex;
    justify-content: center;
    gap: 15px;
    margin-bottom: 20px;
}

.call-btn {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    font-size: 20px;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    background: rgba(255, 255, 255, 0.2);
    border: 2px solid rgba(255, 255, 255, 0.3);
}

.call-btn:hover {
    transform: scale(1.1);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

.end-call-btn {
    background: #ff6b6b;
    border-color: #ff6b6b;
}

.end-call-btn:hover {
    background: #ff5252;
    border-color: #ff5252;
}

.toggle-video-btn, .toggle-audio-btn {
    background: rgba(255, 255, 255, 0.2);
}

.toggle-video-btn:hover, .toggle-audio-btn:hover {
    background: rgba(255, 255, 255, 0.3);
}

.call-timer {
    font-size: 18px;
    font-weight: bold;
    opacity: 0.9;
    font-family: 'Courier New', monospace;
}

.call-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--message-bg);
    color: white;
    border-radius: 15px;
    padding: 20px;
    z-index: 10001;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    animation: slideInNotification 0.3s ease;
    max-width: 350px;
}

@keyframes slideInNotification {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

.call-notification-content {
    display: flex;
    align-items: center;
    gap: 15px;
}

.call-notification-avatar {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    font-weight: bold;
    color: white;
    flex-shrink: 0;
}

.call-notification-info {
    flex: 1;
    text-align: left;
}

.call-notification-name {
    font-weight: bold;
    font-size: 16px;
    margin-bottom: 2px;
}

.call-notification-type {
    font-size: 14px;
    opacity: 0.8;
}

.call-notification-buttons {
    display: flex;
    gap: 10px;
}

.call-notification-btn {
    width: 45px;
    height: 45px;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    font-size: 16px;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
}

.accept-btn {
    background: #00b894;
}

.reject-btn {
    background: #ff6b6b;
}

.call-notification-btn:hover {
    transform: scale(1.1);
}

.header-call-btn {
    background: none;
    border: none;
    color: var(--text-color);
    cursor: pointer;
    font-size: 16px;
    padding: 8px;
    border-radius: 50%;
    transition: all 0.3s ease;
}

.header-call-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: scale(1.1);
}

@media (max-width: 768px) {
    .call-container {
        padding: 20px;
        margin: 10px;
        border-radius: 15px;
    }
    
    .call-avatar {
        width: 60px;
        height: 60px;
        font-size: 24px;
    }
    
    .call-name {
        font-size: 20px;
    }
    
    .video-container {
        height: 200px;
    }
    
    #localVideo {
        width: 100px;
        height: 75px;
    }
    
    .call-btn {
        width: 50px;
        height: 50px;
        font-size: 18px;
    }
    
    .call-buttons {
        gap: 10px;
    }
    
    .call-notification {
        left: 10px;
        right: 10px;
        top: 10px;
        max-width: none;
    }
}

.light-theme .call-interface {
    background: linear-gradient(135deg, #f5f7fa, #e4e7eb, #f1f3f6);
}

.light-theme .call-container {
    background: rgba(255, 255, 255, 0.95);
    color: #2d3748;
    border: 1px solid rgba(0, 0, 0, 0.1);
}

.light-theme .call-avatar {
    border-color: rgba(0, 0, 0, 0.2);
}

.light-theme .video-container {
    border-color: rgba(0, 0, 0, 0.1);
    background: rgba(0, 0, 0, 0.1);
}

.light-theme .call-btn {
    background: rgba(0, 0, 0, 0.1);
    color: #2d3748;
    border-color: rgba(0, 0, 0, 0.2);
}

.light-theme .call-notification {
    background: white;
    color: #2d3748;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.light-theme .header-call-btn {
    color: #2d3748;
}

.light-theme .header-call-btn:hover {
    background: rgba(0, 0, 0, 0.05);
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', realCallsStyles);

console.log('✅ Real Calls System v3.0 loaded - BIDIRECTIONAL AUDIO FIXED 🔊');