# Bol-Khata — Har Business Ka AI Munim

Mobile-first, voice-enabled business management for eight Indian business categories. Each account is tied to the category selected at signup and reads/writes only its own merchant workspace in MongoDB.

## Run locally

```powershell
npm install
npm run start:all
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Express API defaults to port `5002`; Vite reads the same `BOLKHATA_API_PORT` setting (or that default) for its `/api` proxy. If port `5173` is occupied, Vite selects the next available port and prints the correct frontend URL. Keep `.env` private.

## MongoDB

Set `MONGODB_URI` in `.env`. Optionally set `BOLKHATA_API_PORT` there to move the API and proxy together. The API uses Mongoose models and keeps merchant identity, credentials, recovery challenges, and session hashes in the `merchants` collection; ledger, inventory, transaction, and Lekha data are scoped by merchant ID.

## Authentication and OTP delivery

The app provides `/login`, `/signup`, `/forgot-password`, `/verify-otp`, and `/reset-password`. Sessions are stored as expiring, HTTP-only cookies; passwords use bcrypt hashes. Signup seeds customers and inventory for the chosen category. The 1-click demo login opens the Kirana demo workspace.

Without a delivery provider, password recovery uses the demo code `123456`. To enable primary Wispr Flow transcription, set `WISPR_FLOW_API_KEY` in `.env`; without it, Bol-Khata uses browser speech recognition and the Wispr desktop dictation input. The Settings page also accepts a tab-only API key for judge testing; it is not persisted. To send real email OTPs, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and optionally `SMTP_FROM`. For SMS, configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM`. Values belong in `.env` and must not be committed.

## Production build

```powershell
npm run build
```
