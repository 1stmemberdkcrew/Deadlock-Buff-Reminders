# Game Timer

A modern, voice-enabled game timer application designed to help players track in-game events with audio alerts and visual cues.

## Features

-   **Precision Timer**: Tracks elapsed time with a clean, high-visibility display.
-   **Event Tracking**: Automatically tracks and announces specific in-game events:
    -   **Boxes**: Alert at 2:00.
    -   **Buffs**: Alerts every 5 minutes from 5:00 to 40:00.
    -   **Pre-warnings**: Audio and visual warnings 15 seconds before each event.
-   **Audio Alerts**: Text-to-speech announcements for all events (can be toggled).
-   **Voice Control**: Control the timer hands-free using voice commands:
    -   "Start", "Begin", "Go"
    -   "Pause", "Stop", "Wait"
    -   "Reset", "Restart", "Clear"
-   **Popout Mode**: Detach the events list into a separate window for multi-monitor setups.
-   **Keyboard Shortcuts**:
    -   `Space`: Toggle Start/Pause
    -   `R`: Reset Timer
-   **Modern UI**: Sleek dark mode design with glassmorphism effects and smooth animations.

## Setup & Usage

1.  **Open the Application**: Simply open `index.html` in a modern web browser (Chrome, Edge, Firefox).
2.  **Start the Timer**: Click "Start" or press `Space`.
3.  **Voice Control**: Enable the "Voice Control" switch to use microphone commands. Ensure you grant microphone permissions when prompted.
4.  **Popout**: Click the "Popout ↗" button to move the events list to a separate window.

## Customization

You can modify the events list in `script.js` within the `generateEvents()` method to add your own custom game timers and alerts.

## Technologies

-   HTML5
-   CSS3 (Variables, Flexbox, Grid, Animations)
-   JavaScript (ES6+, Web Speech API)
