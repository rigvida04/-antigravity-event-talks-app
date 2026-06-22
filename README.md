# BigQuery Release Pulse 📡

A premium, dark-themed, glassmorphic feed reader built to parse and visualize the Google Cloud BigQuery release stream in real-time. It splits grouped daily release lists into atomic, individual updates and provides an interactive Twitter Composer modal to preview, format, and share updates under the 280-character limit.

The project is dual-compatible and can run on either a **Node.js (Express)** or **Python (Flask)** backend out of the box.

---

## 🛠️ Tech Stack & Architecture

- **Backend Option A:** Python Flask (`app.py`)
- **Backend Option B:** Node.js Express (`server.js`)
- **Frontend:** Vanilla HTML5, CSS3 Custom Properties (variables, gradients, keyframe animations), and JavaScript (AJAX fetch, regex searches, filter controllers).
- **Integrations:** Twitter Web Share Intent URL query-binding.

```
bq-release-notes/
├── templates/
│   └── index.html      # Glassmorphic UI Shell & Composer Modal
├── static/
│   ├── style.css       # HSL tokens, glow graphics, glass styles, animations
│   └── main.js         # Fetch client, tag matching, search filters, length checks
├── app.py              # Python Flask Core & Feed Parser
├── server.js           # Node.js Express Core & Feed Parser
├── package.json        # Node.js dependency manager
└── .gitignore          # VCS ignore configurations
```

---

## 🚀 Installation & Running

### Option 1: Node.js (Recommended)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Open your browser to: **[http://127.0.0.1:5000](http://127.0.0.1:5000)**

### Option 2: Python Flask
1. Install dependencies:
   ```bash
   pip install flask
   ```
2. Start the server:
   ```bash
   python app.py
   ```
3. Open your browser to: **[http://127.0.0.1:5000](http://127.0.0.1:5000)**

---

## 📋 Suggested GitHub Issues (Roadmap Features)

Here are suggested enhancement issues you can copy-paste and track directly in your GitHub repository:

### 1. 🎨 Feature: Add Dark / Light Mode Theme Switcher
- **Description:** Implement a theme toggle switch in the main header. The app should transition styling classes smoothly via CSS variables and persist the user's choice in `localStorage`.
- **Labels:** `enhancement`, `frontend`, `ui`
- **Estimated Effort:** Easy

### 2. ⚡ Performance: Implement Local Feed Caching
- **Description:** Add a caching layer to the feed-fetching function on the backend. Cache Google Cloud's RSS feed payload locally (either in memory, a JSON file, or SQLite) for 1 hour to reduce outgoing requests, speed up response load times, and guarantee offline availability.
- **Labels:** `performance`, `reliability`, `backend`
- **Estimated Effort:** Medium

### 3. 🤖 UX: AI-Powered Tweet Summarizer
- **Description:** Integrate a lightweight client-side summary tool (or backend LLM endpoint) that offers an "Auto-Summarize" button inside the Tweet Composer. If the update text exceeds 280 characters, it will condense the text automatically while preserving core release contexts.
- **Labels:** `ux`, `ai`, `composer`
- **Estimated Effort:** Medium

### 4. 📢 Integrations: Slack / Discord Webhook Notifications
- **Description:** Create a backend service worker (or cron endpoint) that periodically checks the BigQuery feed. If a new entry flagged as `Breaking` or `Issue` is found, automatically post a formatted message containing the details directly to a configured Slack or Discord webhook.
- **Labels:** `feature`, `integrations`, `backend`
- **Estimated Effort:** Medium
