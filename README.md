# Authentication and Sessions

A beginner-friendly Node.js authentication project built with Express, Pug, bcryptjs, and express-session.

## Features
- User signup and login
- Passwords hashed with bcryptjs (passwords are never stored as plain text)
- Session-based authentication
- Protected dashboard route
- Logout destroys the session
- User records stored locally in `data/users.json` for this demo

## Run locally
1. Install Node.js (LTS).
2. Open this folder in VS Code.
3. Open Terminal in VS Code.
4. Run `npm install`.
5. Run `npm start`.
6. Open `http://localhost:3000` in your browser.

Create an account from the Signup page, then log out and log back in to test the flow.

## Note
This is a learning/demo project. Express's default in-memory session store and the local JSON user file are suitable only for local practice, not production deployment. For a production app, use a persistent session store, a database, HTTPS, and a strong secret stored in environment variables.
