# VitaLens

A comprehensive health and vital signs monitoring application built with React and Node.js. VitaLens helps users track, monitor, and manage their health metrics with an intuitive interface and secure authentication.

## Overview

VitaLens provides a web-based platform for health data management, featuring user authentication, vital signs tracking, data persistence, and integration with Google Sheets for advanced data management.

## Prerequisites

- Node.js 18+
- npm 8+
- Git
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Edit .env with your configuration (see Configuration section)

# 3. Start the application
npm start
```

Open http://localhost:3002 in your browser.

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:3002
GOOGLE_SHEETS_API_KEY=your_api_key_here
```

See `.env.example` for all available configuration options.

## Project Structure

```
vitalens/
├── src/
│   ├── components/
│   │   └── AuthPages.jsx          # Authentication UI
│   ├── lib/
│   │   ├── authService.js         # Auth logic
│   │   ├── sheetsService.js       # Google Sheets integration
│   │   ├── storageService.js      # Data storage
│   │   ├── localStorageService.js # LocalStorage utilities
│   │   └── useAuth.js             # Auth hook
│   ├── App.jsx                    # Main component
│   └── main.jsx                   # Entry point
├── server.js                      # Express backend
├── sheetsDB.js                    # Sheets database integration
├── package.json                   # Dependencies
├── vite.config.js                 # Vite configuration
└── index.html                     # HTML template
```

## Available Scripts

| Command | Purpose |
|---------|---------|
| `npm start` | Start development server (port 3002) |
| `npm run dev` | Start with Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm install googleapis` | Install Google Sheets API support |

## Features

- **User Authentication** - Secure registration and login system
- **Health Dashboard** - View and track vital signs
- **Data Persistence** - LocalStorage for offline access
- **Google Sheets Integration** - Sync health data to Google Sheets
- **Responsive Design** - Works on all devices
- **Session Management** - Secure session handling

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Health Data
- `GET /api/health/vitals` - Get vital signs
- `POST /api/health/vitals` - Record vital signs
- `GET /api/health/history` - Get health history

## Troubleshooting

### Port Already in Use
```bash
# Windows
taskkill /F /IM node.exe

# Mac/Linux
pkill -f node
```

### Dependencies Issues
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
```

### Build Errors
- Ensure Node.js version is 18+: `node --version`
- Clear Vite cache: `rm -rf .vite`
- Rebuild: `npm run build`

## Development

### Adding New Components
1. Create component in `src/components/`
2. Import and use in `App.jsx` or other components
3. Style with CSS or CSS modules

### Working with Google Sheets
See `GOOGLE_SHEETS_SETUP.md` for detailed integration instructions.

## Production Deployment

1. Build the project: `npm run build`
2. Deploy `dist/` folder to your hosting service
3. Set environment variables on your hosting platform
4. Ensure backend server is running

## Documentation

- [Google Sheets Setup](./GOOGLE_SHEETS_SETUP.md)
- [Quick Reference](./QUICK_REFERENCE.md)
- [Implementation Checklist](./IMPLEMENTATION_CHECKLIST.md)
- [Quick Start Guide](./QUICKSTART.md)

## Git Setup

To initialize version control:
```bash
git init
git add .
git commit -m "Initial commit"
```

## License

MIT License - see LICENSE file for details

## Support

For issues or questions, please review the documentation or create an issue in the repository.
2. Deploy — the proxy runs as a serverless function or Node service
3. Update CORS in server.js to your production domain

## Features
- 🫀 Facial Vitals Scanner (rPPG via webcam)
- 🎤 Voice Symptom Reporter with AI triage
- 📊 Predictive Risk Engine
- 💬 AI Health Advisor (streaming chat)
- 💊 Medication Adherence Tracker
- 📋 AI Health Report Generator
- 🌐 4 languages: English, Hindi, Telugu, Tamil
