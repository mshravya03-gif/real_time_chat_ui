# Real-Time Chat UI (Frontend Only)

A fully interactive, modern, real-time style chat interface built using:

- **jQuery** – DOM manipulation, events, AJAX (mock)
- **Emoji Picker Sidebar** – emoji-picker-element (full emoji wheel)
- **Moment.js** – timestamps + "time ago" formatting
- **jQuery ScrollTo** – smooth auto-scroll to latest messages
- **LocalStorage** – persistent chat history + message drafts + PFP
- **HTML5 + CSS3** – clean, responsive UI

This project does not include a backend. Instead, it simulates real-time chat behavior with typing indicators, auto-replies, and mock AJAX calls.

---

## 🚀 Features

### Chat System
- Multiple sample contacts with avatars and status
- Realistic chat messages (text, images, emojis)
- Persistent chat history stored in **localStorage**
- Per-contact draft saving
- Typing indicator simulation
- Image sending with preview
- Smooth scrolling using jQuery ScrollTo
- Message search in current chat

### Emoji System
- Full emoji **sidebar panel**
- Emoji categories, scrollable UI
- Search inside emoji panel
- Insert emojis directly into message box

### User Profile
- Upload custom profile picture (PFP)
- Live preview before saving
- PFP saved in localStorage

### Search
- Filter contacts in real time
- Search messages inside active chat

---

## 📂 Folder Structure

```
chat_app_emoji_sidebar/
│
├── index.html
│
└── assets/
     ├── css/
     │    └── style.css
     └── js/
          └── script.js
```

---

## 📦 Libraries Used (Loaded via CDN)

```html
<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.4/moment.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery-scrollTo/2.1.3/jquery.scrollTo.min.js"></script>
<script type="module" src="https://cdn.jsdelivr.net/npm/emoji-picker-element@1/index.js"></script>
```

---

## 🧰 How to Run the Project

### 1. Open a terminal in the project folder
Example:

```
cd "C:\Users\YOURNAME\Desktop\chat_app_emoji_sidebar"
```

### 2. Start a server

#### ✔ Option A — Python (Recommended)
```
python -m http.server 8080
```
Open browser:
```
http://127.0.0.1:8080
```

#### ✔ Option B — Node.js http-server
Install:
```
npm install -g http-server
```
Run:
```
http-server . -p 8080
```

#### ✔ Option C — VS Code Live Server
Right-click `index.html` → **Open With Live Server**

---

## 🎮 Usage Guide

- Select a contact to load chat
- Type a message → press **Enter** to send  
- Shift+Enter → newline  
- Click 😀 to open emoji sidebar  
- Click 📷 to attach/send images  
- Click **Change Photo** to set your PFP  
- Chats, drafts & PFP automatically persist

---

## 🧪 Mock AJAX Example

```
$.ajax({
  url: "/mock/send",
  method: "POST",
  data: JSON.stringify(payload),
  contentType: "application/json"
});
```

---

## 📘 License

Free for personal, educational, and developmental use.
