# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

# 🧠 Superfocus - Effortless Flow

A productivity application mockup inspired by Superfocus by Odyssey Labs. This app helps users enter deep focus states effortlessly with custom identities, automatic app blocking, and integrated music playlists.

## ✨ Features

### 🎯 Core Features Implemented
- **Dashboard**: Quick start focus sessions with overview of recent activity
- **Focus Session Timer**: Pomodoro, custom duration, and unlimited timer options
- **Modern UI**: Dark theme with Material-UI components
- **Responsive Design**: Works on desktop and mobile devices

### 🚧 Features In Development
- **Custom Focus Identities**: Create personalized profiles for different work types
- **Automatic App Blocking**: Block distracting applications during focus sessions
- **Music Playlist Integration**: Sync with Spotify or Apple Music
- **Motivational Messages**: Custom interruption handling with inspirational content
- **Progress Statistics**: Analytics and productivity insights
- **Settings**: Configure integrations and preferences

## 🏗️ Project Structure

```
superfocus/
├── superfocus-frontend/     # React TypeScript frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Main application pages
│   │   └── App.tsx         # Main application component
│   └── package.json
├── superfocus-backend/      # Node.js Express API
│   ├── src/
│   │   └── index.ts        # Express server with SQLite database
│   ├── data/              # SQLite database files
│   └── package.json
└── .github/
    └── copilot-instructions.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- VS Code (recommended)

### Installation & Setup

1. **Clone and navigate to the project**
   ```bash
   cd superfocus
   ```

2. **Install backend dependencies**
   ```bash
   cd superfocus-backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../superfocus-frontend
   npm install
   ```

### Running the Application

#### Option 1: Using VS Code Tasks (Recommended)
1. Open the project in VS Code
2. Press `Cmd/Ctrl + Shift + P` and run `Tasks: Run Task`
3. Select "Start Frontend Dev Server" and "Start Backend Dev Server"

#### Option 2: Manual Terminal Commands

**Backend Server:**
```bash
cd superfocus-backend
npm run dev
```
Backend runs on http://localhost:3001

**Frontend Server:**
```bash
cd superfocus-frontend  
npm run dev
```
Frontend runs on http://localhost:5173

### Building for Production

**Backend:**
```bash
cd superfocus-backend
npm run build
npm start
```

**Frontend:**
```bash
cd superfocus-frontend
npm run build
```

## 🎮 Usage

1. **Dashboard**: View your focus stats and start quick sessions
2. **Focus Session**: Start a timer with customizable duration and type
3. **Navigation**: Use the top navigation bar to switch between sections

### Focus Session Types
- **Pomodoro**: Traditional 25-minute focused work sessions
- **Custom Duration**: Set your own timer length
- **Unlimited**: Open-ended focus session

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Material-UI (MUI)** for component library
- **React Router** for navigation
- **Vite** for fast development and building
- **React Query** for API state management

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **SQLite** for local database
- **CORS** enabled for frontend communication

## 📊 API Endpoints

### Health Check
- `GET /api/health` - Check if API is running

### Focus Identities
- `GET /api/identities` - Get all focus identities
- `POST /api/identities` - Create new focus identity

### Focus Sessions
- `POST /api/sessions` - Start new focus session
- `GET /api/sessions/stats` - Get session statistics

## 🎨 Design Philosophy

- **Dark Theme**: Reduces eye strain during long focus sessions
- **Minimal Interface**: Clean design to minimize distractions
- **Intuitive Navigation**: Easy access to key features
- **Responsive Layout**: Works on all device sizes

## 🔮 Future Enhancements

- **Desktop App**: Electron wrapper for native app experience
- **System Integration**: Native app blocking and system notifications
- **Cloud Sync**: Backup and sync data across devices
- **Team Features**: Shared focus sessions and group productivity
- **Advanced Analytics**: Detailed productivity insights and trends
- **Integration APIs**: Connect with productivity tools like Notion, Todoist

## 📝 Development Notes

This is a mockup/prototype application showcasing the core concepts of a focus and productivity app. The current implementation focuses on:

- Modern React development patterns
- TypeScript for type safety
- Material-UI for consistent design
- Express API architecture
- SQLite for simple data persistence

## 🤝 Contributing

This is a prototype project. Feel free to:
- Suggest new features
- Report bugs or issues
- Contribute improvements
- Fork for your own projects

## 📄 License

This project is for educational and demonstration purposes.

---

**Happy Focusing! 🧠✨**

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
