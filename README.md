# AI Meeting Summarizer (Briefly AI)

Briefly AI is a modern, responsive, production-ready full-stack web application that allows users to upload meeting audio recordings (`.mp3`, `.wav`, `.m4a`), transcribe them using the OpenAI Whisper API, and generate high-value meeting reports (Executive Summaries, Highlights, Action Items, and Decisions) via OpenAI GPT-4o-mini. 

The application utilizes MySQL for database storage, Sequelize ORM, Firebase for client authentication with local session token validation, Cloudinary for raw audio storage, and jsPDF for exporting reports to high-quality PDF files.

---

## 📁 Folder Structure

```text
AI Meeting Summarizer/
├── client/                     # Frontend Vite + React.js Application
│   ├── public/                 # Static public assets
│   ├── src/
│   │   ├── assets/             # Images, SVGs
│   │   ├── components/         # Reusable layouts (Sidebar, Navbar, Loader)
│   │   ├── context/            # Global state (AuthContext)
│   │   ├── pages/              # Routed pages (Home, Login, Dashboard, Upload, Details, Profile)
│   │   ├── routes/             # AppRoutes routing configuration
│   │   ├── services/           # Firebase and Axios API configurations
│   │   ├── App.jsx             # React entry wrapper
│   │   ├── index.css           # Tailwind CSS imports & custom styles
│   │   └── main.jsx            # DOM mounting
│   ├── tailwind.config.js      # Tailwind configurations
│   ├── postcss.config.js       # PostCSS processor configurations
│   ├── package.json            # Frontend dependency manifest
│   └── .env                    # Frontend environment configurations
│
└── server/                     # Backend Node.js + Express.js API
    ├── config/                 # Sequelize MySQL configurations
    ├── controllers/            # Auth and Meeting endpoint logic
    ├── middleware/             # Upload (Multer), Auth protection, & Errors
    ├── models/                 # Sequelize User and Meeting schemas
    ├── routes/                 # Express API routings
    ├── services/               # Cloudinary and OpenAI SDK API integrations
    ├── uploads/                # Temporary directory for Multer disk storage
    ├── server.js               # Application entry point
    ├── package.json            # Backend dependency manifest
    └── .env                    # Backend API credentials
```

---

## 🛠️ Technology Stack & Dependencies

### Frontend:
- **Core**: React.js (Vite template), React Router DOM (v6), Axios
- **Styling**: Tailwind CSS (custom HSL/Slate palette), Lucide React (premium UI icons)
- **APIs & Services**: Firebase Client SDK
- **Utilities**: jsPDF (dynamic PDF generator), React Hot Toast (beautiful responsive notifications)

### Backend:
- **Core**: Node.js, Express.js
- **Database**: MySQL, Sequelize ORM, `mysql2` driver
- **Authentication**: JWT (`jsonwebtoken`, `bcryptjs` password hashing), Firebase Admin SDK
- **APIs & Storage**: Cloudinary SDK (raw media uploads), OpenAI Node SDK (Whisper-1 & GPT-4o-mini)
- **Utilities**: Multer (disk storage file receiver), `dotenv` (environment configuration)

---

## ⚙️ Environment Configuration Setup

### 1. Backend (`server/.env`)
Create a `.env` file inside the `server/` directory and populate it with your specific API credentials:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=meeting_summarizer_db
JWT_SECRET=your_custom_secret_key

# OpenAI API Key
OPENAI_API_KEY=sk-proj-yourOpenAiKeyHere...

# Cloudinary Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: Firebase Admin Integration (Enables Firebase Social Login Sync)
FIREBASE_PROJECT_ID=your_firebase_project_id
```

### 2. Frontend (`client/.env`)
Create a `.env` file inside the `client/` directory and populate it with your client Firebase configuration keys:

```env
# Backend API URL
VITE_API_URL=http://localhost:5000/api

# Firebase App Keys
VITE_FIREBASE_API_KEY=AIzaSy...yourFirebaseApiKey
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-app
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

---

## 🗄️ MySQL Database Setup Instructions

Before running the backend, you must have a MySQL server instance active on your machine and create the target database.

1. Open your MySQL Command Line Client, MySQL Workbench, or phpMyAdmin.
2. Run the following SQL query to create the database:
   ```sql
   CREATE DATABASE IF NOT EXISTS meeting_summarizer_db;
   ```
3. *Note*: The backend uses Sequelize synchronization (`sequelize.sync({ force: false })`). As soon as you launch the Express server, Sequelize will connect to the `meeting_summarizer_db` database and **automatically construct the `users` and `meetings` tables with columns, relationships, and constraints** without requiring manual migrations!

---

## 🚀 Installation & Run Instructions

Follow these step-by-step commands to get the application running locally in development:

### Step 1: Clone or Open Workspace
Ensure the root directory contains the `server` and `client` folders.

### Step 2: Configure Environment Variables
Copy and populate the `.env` parameters in both `server/` and `client/` folders as detailed in the configuration instructions above.

### Step 3: Run Backend Server
Open your terminal inside the `server/` directory, install packages, and start the development server:
```bash
cd server
npm install
npm run dev
```
The server will establish a connection to your MySQL server, synchronize database tables, and start listening on port `5000`.

### Step 4: Run Frontend Client
Open a second terminal window inside the `client/` directory, install packages, and start the Vite client server:
```bash
cd client
npm install
npm run dev
```
Vite will compile and launch the React development client, typically accessible at `http://localhost:5173`. Open this URL in your web browser.

---

## 💡 AI Processing Flow (How it Works)

1. **User Audio Upload**: The user selects or drags a `.mp3` or `.wav` recording, optionally gives it a custom title, and clicks "Start Analyzing".
2. **Local Receiving**: The backend receives the file via Multer and places it temporarily inside `server/uploads/`.
3. **Cloud Storage**: The file is streamed to Cloudinary under the `meeting_summarizer` folder.
4. **Whisper Transcription**: The local file stream is sent to the OpenAI Whisper-1 engine, producing a highly accurate complete text transcript.
5. **AI Extraction**: The transcription text is passed to GPT-4o-mini under standard JSON prompt instructions. The model extracts structural fields (Executive Summary, Bullet highlights, Action items, and Decisions).
6. **Local Cleanup**: The temp audio file in `server/uploads/` is deleted from disk to optimize space.
7. **MySQL Synced**: The complete report, transcripts, audio URLs, and timestamps are saved in the MySQL database, associated with the authenticated user ID.
8. **Client Rendering**: The front-end renders the structured data in distinct tabs, plays back the Cloudinary audio stream, and allows users to export the contents into high-quality PDFs!
