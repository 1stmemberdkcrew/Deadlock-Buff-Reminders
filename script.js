class GameTimer {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.intervalId = null;
        this.isRunning = false;

        this.timerDisplay = document.getElementById('timer-display');
        this.startBtn = document.getElementById('start-btn');
        this.stopBtn = document.getElementById('stop-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.eventsList = document.getElementById('events-list');
        this.voiceEnabledCheckbox = document.getElementById('voice-enabled');
        this.voiceControlCheckbox = document.getElementById('voice-control-enabled');
        this.voiceStatus = document.getElementById('voice-status');
        this.popoutBtn = document.getElementById('popout-btn');

        // Progress Ring
        this.circle = document.querySelector('.progress-ring__circle');
        // SVG radius is 120
        this.radius = 120;
        this.circumference = this.radius * 2 * Math.PI;

        this.circle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
        this.circle.style.strokeDashoffset = this.circumference;

        this.events = this.generateEvents();
        this.speechSynthesis = window.speechSynthesis;
        this.recognition = null;
        this.isListening = false;
        this.isSupported = false;
        this.popoutWindow = null;

        this.setupEventListeners();
        this.setupKeyboardShortcuts();
        this.setupVoiceControl();
        this.renderEvents();
    }

    generateEvents() {
        const events = [];

        // Helper to add event pair (warning + actual)
        const addEventPair = (minutes, seconds, name) => {
            const timeInSeconds = minutes * 60 + seconds;

            // Warning 15 seconds before
            if (timeInSeconds > 15) {
                events.push({
                    time: timeInSeconds - 15,
                    message: `${name} Incoming`,
                    type: 'warning',
                    triggered: false
                });
            }

            // Actual event
            events.push({
                time: timeInSeconds,
                message: `${name} Available`,
                type: 'alert',
                triggered: false
            });
        };

        // 2:00 Boxes
        addEventPair(2, 0, "Boxes");

        // Buffs every 5 minutes from 5:00 to 40:00
        for (let min = 5; min <= 40; min += 5) {
            addEventPair(min, 0, "Buffs");
        }

        return events.sort((a, b) => a.time - b.time);
    }

    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.stopBtn.addEventListener('click', () => this.stop());
        this.resetBtn.addEventListener('click', () => this.reset());

        this.voiceControlCheckbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                if (!this.isSupported) {
                    e.target.checked = false;
                    alert("Voice control is not supported in this browser.");
                    return;
                }
                this.startListening();
            } else {
                this.stopListening();
            }
        });

        this.popoutBtn.addEventListener('click', () => this.togglePopout());
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Space bar to toggle Start/Pause
            if (e.code === 'Space') {
                e.preventDefault(); // Prevent scrolling
                if (this.isRunning) {
                    this.stop();
                } else {
                    this.start();
                }
            }

            // 'R' key to Reset
            if (e.code === 'KeyR') {
                this.reset();
            }
        });
    }

    setupVoiceControl() {
        const SpeechRecognition = window.SpeechRecognition ||
            window.webkitSpeechRecognition ||
            window.mozSpeechRecognition ||
            window.msSpeechRecognition;

        if (SpeechRecognition) {
            this.isSupported = true;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = true;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';

            this.recognition.onstart = () => {
                this.isListening = true;
                this.voiceStatus.classList.add('active');
                this.voiceStatus.querySelector('.status-text').textContent = "Listening...";
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.voiceStatus.classList.remove('active');
                // Auto-restart if it was supposed to be running
                if (this.voiceControlCheckbox.checked) {
                    this.startListening();
                }
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                this.voiceStatus.classList.remove('active');

                if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                    this.voiceControlCheckbox.checked = false;
                    alert("Microphone access denied or speech service unavailable. Please check permissions.");
                }
                // Ignore other errors like 'no-speech' and let it restart
            };

            this.recognition.onresult = (event) => {
                const lastResult = event.results[event.results.length - 1];
                const command = lastResult[0].transcript.trim().toLowerCase();
                console.log('Voice command received:', command);
                this.processVoiceCommand(command);
            };
        } else {
            this.isSupported = false;
            // We do NOT disable it here, so user can click and get feedback
            this.voiceControlCheckbox.parentElement.title = "Voice control not supported in this browser";
        }
    }

    startListening() {
        if (this.recognition && !this.isListening) {
            try {
                this.recognition.start();
            } catch (e) {
                console.error("Could not start recognition:", e);
            }
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    processVoiceCommand(command) {
        // Simple fuzzy matching
        if (command.includes('start') || command.includes('begin') || command.includes('go')) {
            this.start();
            this.speak("Timer started");
        } else if (command.includes('pause') || command.includes('stop') || command.includes('wait')) {
            this.stop();
            this.speak("Timer paused");
        } else if (command.includes('reset') || command.includes('restart') || command.includes('clear')) {
            this.reset();
            this.speak("Timer reset");
        }
    }

    togglePopout() {
        if (this.popoutWindow && !this.popoutWindow.closed) {
            this.popoutWindow.focus();
        } else {
            const width = 300;
            const height = 400;
            const left = (screen.width - width) / 2;
            const top = (screen.height - height) / 2;

            this.popoutWindow = window.open('', 'GameTimerEvents', `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`);

            if (this.popoutWindow) {
                this.popoutWindow.document.write(`
                    <html>
                    <head>
                        <title>Upcoming Events</title>
                        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&display=swap" rel="stylesheet">
                        <style>
                            body {
                                background-color: #0f172a;
                                color: #f8fafc;
                                font-family: 'Outfit', sans-serif;
                                margin: 0;
                                padding: 1rem;
                                overflow-x: hidden;
                            }
                            h2 {
                                font-size: 1rem;
                                text-transform: uppercase;
                                letter-spacing: 1px;
                                color: #94a3b8;
                                margin-top: 0;
                                border-bottom: 1px solid rgba(255,255,255,0.1);
                                padding-bottom: 0.5rem;
                            }
                            ul {
                                list-style: none;
                                padding: 0;
                                margin: 0;
                            }
                            li {
                                padding: 10px 0;
                                border-bottom: 1px solid rgba(255,255,255,0.05);
                                display: flex;
                                justify-content: space-between;
                                font-size: 1.1rem;
                            }
                            li.past {
                                color: #64748b;
                                text-decoration: line-through;
                                font-size: 0.9rem;
                            }
                            li.next {
                                color: #06b6d4;
                                font-weight: 700;
                                font-size: 1.3rem;
                                padding: 14px 0;
                                border-bottom: 1px solid #06b6d4;
                            }
                            /* Scrollbar */
                            ::-webkit-scrollbar { width: 8px; }
                            ::-webkit-scrollbar-track { background: #0f172a; }
                            ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
                        </style>
                    </head>
                    <body>
                        <h2>Upcoming Events</h2>
                        <ul id="popout-events-list"></ul>
                    </body>
                    </html>
                `);
                this.popoutWindow.document.close();
                this.renderEvents(); // Initial render to popout
            }
        }
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.startTime = Date.now() - this.elapsedTime;
            this.intervalId = setInterval(() => this.update(), 100);
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
        }
    }

    stop() {
        if (this.isRunning) {
            this.isRunning = false;
            clearInterval(this.intervalId);
            this.startBtn.disabled = false;
            this.stopBtn.disabled = true;
        }
    }

    reset() {
        this.stop();
        this.elapsedTime = 0;
        this.updateDisplay(0);
        this.resetEvents();
        this.setProgress(0);
    }

    resetEvents() {
        this.events.forEach(e => e.triggered = false);
        this.renderEvents();
    }

    update() {
        this.elapsedTime = Date.now() - this.startTime;
        const totalSeconds = Math.floor(this.elapsedTime / 1000);

        this.updateDisplay(this.elapsedTime);
        this.checkEvents(totalSeconds);
        this.updateProgress(totalSeconds);
        this.updateEventListProgress(totalSeconds);
    }

    updateDisplay(timeMs) {
        const totalSeconds = Math.floor(timeMs / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        this.timerDisplay.textContent = formattedTime;

        // Update title for quick glance in tabs
        document.title = `${formattedTime} - Game Timer`;
    }

    setProgress(percent) {
        const offset = this.circumference - (percent / 100) * this.circumference;
        this.circle.style.strokeDashoffset = offset;
    }

    updateProgress(currentSeconds) {
        // Find next event
        const nextEvent = this.events.find(e => e.time > currentSeconds);

        if (nextEvent) {
            // Find previous event time (or 0)
            // We want the progress bar to fill up from the previous event to the next event
            // So it represents "time until THIS event"

            // Get all event times including 0
            const eventTimes = [0, ...this.events.map(e => e.time)];
            // Sort unique
            const sortedTimes = [...new Set(eventTimes)].sort((a, b) => a - b);

            // Find the time of the event immediately preceding the nextEvent
            // Since nextEvent.time is in the list, we look for the one before it
            const nextEventIndex = sortedTimes.indexOf(nextEvent.time);
            const prevEventTime = sortedTimes[nextEventIndex - 1];

            const totalDuration = nextEvent.time - prevEventTime;
            const elapsedInSegment = currentSeconds - prevEventTime;

            let percent = (elapsedInSegment / totalDuration) * 100;
            percent = Math.max(0, Math.min(100, percent)); // Clamp

            this.setProgress(percent);
        } else {
            this.setProgress(100); // All done
        }
    }

    updateEventListProgress(currentSeconds) {
        const updateItems = (container) => {
            if (!container) return;
            const items = container.querySelectorAll('.event-item.upcoming');
            items.forEach(item => {
                const time = parseInt(item.dataset.time);
                const prevTime = parseInt(item.dataset.prevTime);

                if (!isNaN(time) && !isNaN(prevTime)) {
                    const totalDuration = time - prevTime;
                    const elapsed = currentSeconds - prevTime;
                    let percent = (elapsed / totalDuration) * 100;
                    percent = Math.max(0, Math.min(100, percent));

                    const progressBar = item.querySelector('.event-progress');
                    if (progressBar) {
                        progressBar.style.width = `${percent}%`;
                    }

                    // Urgent status (within 5 seconds)
                    const timeRemaining = time - currentSeconds;
                    if (timeRemaining <= 5 && timeRemaining > 0) {
                        item.classList.add('urgent');
                    } else {
                        item.classList.remove('urgent');
                    }
                }
            });
        };

        updateItems(this.eventsList);
        if (this.popoutWindow && !this.popoutWindow.document.hidden) {
            updateItems(this.popoutWindow.document.getElementById('popout-events-list'));
        }
    }

    checkEvents(currentSeconds) {
        let hasUpdates = false;

        // Find the next upcoming event to highlight
        let nextEventIndex = -1;

        this.events.forEach((event, index) => {
            if (!event.triggered && currentSeconds >= event.time) {
                event.triggered = true;
                this.speak(event.message);
                hasUpdates = true;
            }

            if (!event.triggered && nextEventIndex === -1) {
                nextEventIndex = index;
            }
        });

        if (hasUpdates) {
            this.renderEvents();
        }
    }

    speak(text) {
        if (!this.voiceEnabledCheckbox.checked) return;

        // Cancel any currently playing speech to avoid backlog
        this.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.1; // Slightly faster
        utterance.pitch = 1.0;
        this.speechSynthesis.speak(utterance);
    }

    renderEvents() {
        const renderList = (container) => {
            if (!container) return;
            container.innerHTML = '';

            // Only show a few upcoming events and maybe the last triggered one
            const upcomingEvents = this.events.filter(e => !e.triggered);
            const pastEvents = this.events.filter(e => e.triggered);

            // Show last 1 past event if exists
            if (pastEvents.length > 0) {
                const lastPast = pastEvents[pastEvents.length - 1];
                this.createEventElement(lastPast, 'past', container);
            }

            // Show next 4 upcoming events
            upcomingEvents.slice(0, 4).forEach((event, index) => {
                // Calculate previous event time for this specific event
                // This is needed for the progress bar
                const eventTimes = [0, ...this.events.map(e => e.time)];
                const sortedTimes = [...new Set(eventTimes)].sort((a, b) => a - b);
                const eventIndex = sortedTimes.indexOf(event.time);
                const prevTime = sortedTimes[eventIndex - 1];

                this.createEventElement(event, index === 0 ? 'next upcoming' : 'upcoming', container, prevTime);
            });
        };

        renderList(this.eventsList);

        if (this.popoutWindow && !this.popoutWindow.closed) {
            const popoutList = this.popoutWindow.document.getElementById('popout-events-list');
            renderList(popoutList);
        }
    }

    createEventElement(event, className, container, prevTime = 0) {
        const li = document.createElement('li');
        li.className = `event-item ${className}`;
        li.dataset.time = event.time;
        li.dataset.prevTime = prevTime;
        // If in popout, classes are just 'past' or 'next', handled by popout CSS

        const minutes = Math.floor(event.time / 60);
        const seconds = event.time % 60;
        const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

        li.innerHTML = `
            <span class="event-time">${timeStr}</span>
            <span class="event-msg">${event.message}</span>
            <div class="event-progress"></div>
        `;
        container.appendChild(li);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const timer = new GameTimer();
});
