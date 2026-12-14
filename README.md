# KeyShield

KeyShield is a privacy-first password generator and security analyzer. Password generation and analysis happen locally in your browser. The Express service exposes a health check and does not accept password values.

## Features

- Generate passwords with medium, strong, and very strong targets.
- Analyze estimated strength, entropy, length, character diversity, and predictable patterns.
- Receive practical recommendations for improving a password.
- Use light, dark, or system theme modes.
- Use the responsive interface on desktop, tablet, and mobile.
- Keep passwords private: the app does not upload, store, or log them.

## Security and privacy

Password generation and analysis run on the client. Only the theme preference is saved in local storage. The API has no password-analysis endpoint and receives no password input.

Analysis uses a locally bundled common-password list and character-pool entropy estimates. It does not query breached-password databases. Results are estimates, not guarantees that a password is secure or uncompromised.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Git

## Run locally

```powershell
git clone https://github.com/iamsachinG/KeyShield.git
cd KeyShield
npm install
npm --prefix client install
npm --prefix server install
npm run dev
```

Vite serves the client at `http://127.0.0.1:5173`. The optional health endpoint runs at `http://127.0.0.1:4000/api/health`.

Create a production client build with:

```powershell
npm run build
```

## Project structure

```text
KeyShield/
├── api/                 # Vercel health-check function
├── client/              # React and Vite application
│   └── src/utils/        # Password generation and analysis
├── server/              # Optional Express health service
├── package.json
└── README.md
```
