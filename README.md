# Auth Service

A small Express service for password verification and WebAuthn-based biometric authentication. It is designed to be used by other apps that need to verify a user’s password or handle passkey-style login flows.

## Features

- Password verification via bcrypt
- WebAuthn registration challenge generation
- WebAuthn registration verification
- WebAuthn authentication challenge generation
- Biometric credential verification
- API key protection for all routes

## Requirements

- Node.js 18+
- MongoDB
- A configured API key

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/auth-service
API_KEY=your-secret-api-key
```

## Installation

```bash
npm install
```

## Run locally

Development mode:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

The service listens on port `4000` by default.

## Authentication

All routes require an API key header:

```http
x-api-key: your-secret-api-key
```

## API Endpoints

All requests should be sent as JSON and include the `x-api-key` header.

### 1) Verify password

Endpoint:

```http
POST /verify-password
```

Request body:

```json
{
  "username": "demo-user",
  "password": "super-secret-password"
}
```

Example:

```bash
curl -X POST http://localhost:4000/verify-password \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret-api-key" \
  -d '{"username":"demo-user","password":"super-secret-password"}'
```

Success response:

```json
{
  "id": "<user-id>",
  "username": "demo-user"
}
```

---

### 2) Verify biometric credential

Endpoint:

```http
POST /biometric/verify
```

Request body:

```json
{
  "credentialId": "<credential-id>"
}
```

Example:

```bash
curl -X POST http://localhost:4000/biometric/verify \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret-api-key" \
  -d '{"credentialId":"<credential-id>"}'
```

---

### 3) Start biometric registration

Endpoint:

```http
POST /biometric/register-challenge
```

Request body:

```json
{
  "username": "demo-user",
  "credentialId": "optional-existing-credential-id",
  "origin": "https://example.com"
}
```

Example:

```bash
curl -X POST http://localhost:4000/biometric/register-challenge \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret-api-key" \
  -d '{"username":"demo-user","credentialId":"","origin":"https://example.com"}'
```

The response contains WebAuthn registration options and a challenge value that should be used in the client-side registration flow.

---

### 4) Verify biometric registration

Endpoint:

```http
POST /biometric/verify-registration
```

Request body:

```json
{
  "username": "demo-user",
  "credential": {
    "id": "<client-credential-id>",
    "rawId": "<raw-id>",
    "response": {},
    "type": "public-key"
  },
  "origin": "https://example.com"
}
```

Example:

```bash
curl -X POST http://localhost:4000/biometric/verify-registration \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret-api-key" \
  -d '{"username":"demo-user","credential":{"id":"abc","rawId":"abc","response":{},"type":"public-key"},"origin":"https://example.com"}'
```

---

### 5) Start biometric authentication

Endpoint:

```http
POST /biometric/auth-challenge
```

Request body:

```json
{
  "credentialId": "<credential-id>",
  "origin": "https://example.com"
}
```

Example:

```bash
curl -X POST http://localhost:4000/biometric/auth-challenge \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret-api-key" \
  -d '{"credentialId":"<credential-id>","origin":"https://example.com"}'
```

---

## Data model notes

The service expects a MongoDB `User` document with at least:

```json
{
  "username": "demo-user",
  "password": "hashed-password",
  "biometrics": [],
  "currentChallenge": ""
}
```

You will typically create the user before calling the registration or password verification endpoints.

## Example workflow

1. Start the service.
2. Create or seed a user in MongoDB.
3. Call `/biometric/register-challenge` to begin passkey registration.
4. Complete the WebAuthn registration flow in the client.
5. Call `/biometric/verify-registration` to finalize the credential.
6. Use `/biometric/auth-challenge` and `/biometric/verify` for later sign-in flows.

## Notes

- The API key is checked on every request.
- The service uses `x-api-key` as the header name.
- WebAuthn requires a valid `origin` matching the client application domain.
