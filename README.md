# Cloud AI Chat App

Full-stack starter app:
- `client`: React + Vite
- `server`: Node.js + Express + Socket.IO

## Run

1. Install dependencies:
	- `npm install`
	- `npm run install:all`
2. Create environment files:
	- copy `client/.env.example` to `client/.env`
	- copy `server/.env.example` to `server/.env`
3. Start both apps:
	- `npm run dev`

Client runs on `http://localhost:5173` and server on `http://localhost:5000`.

## Git upload safety

- Do not commit `.env` files.
- Use only `.env.example` files in Git.
- Rotate `JWT_SECRET` before production deployment.
