# Blog App

This repository contains a simple blogging application with a React/Vite frontend and an Express/MongoDB backend.

## Structure

```
client/        # React + Vite frontend
server/        # Express API with MongoDB models
```

## Development

### Frontend

```bash
cd client
npm install
npm run dev     # start Vite dev server
```

### Backend

```bash
cd server
npm install
npm run start   # or node server.js
```

The frontend expects the API to run at `http://localhost:5000` (configurable in `utils/api.js`).

## Deployment

- Build frontend: `cd client && npm run build` and deploy the output to Netlify (see earlier instructions).
- Host backend on a Node server or service such as Heroku/Render; set environment variable `MONGO_URI`.

## Git

This repo is already initialized and pushed to a remote. See `.gitignore` for ignored files.

## License

MIT
