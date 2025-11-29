# Frontend - React JWT Authentication Demo

## Overview

This is a React single-page application that demonstrates how to interact with a JWT-protected API.

## Installation

```bash
npm install
```

## Running the App

```bash
npm run dev
```

The app will be available at: `http://localhost:3000`

## How It Works

### 1. Simulated OAuth Login
- Select a user and click "Login"
- This simulates the OAuth flow by calling the backend's `/login` endpoint
- A JWT token is returned and stored in React state

### 2. Making Authenticated API Calls
- Click "Fetch User Data" to call the protected `/users` endpoint
- The JWT token is sent in the `Authorization: Bearer <token>` header
- Backend validates the token and returns user data

### 3. Token Storage
In this demo, the token is stored in React state. In production, consider:
- **httpOnly cookies** (most secure, prevents XSS attacks)
- **sessionStorage** (cleared when tab closes)
- **localStorage** (persists across sessions)

## Key Features

- 🎨 Clean, educational UI with step-by-step explanations
- 📝 Extensive code comments explaining OAuth/JWT concepts
- 🔐 Demonstrates proper Authorization header usage
- ⚠️ Error handling for invalid/expired tokens
- 📊 Visual display of token and user data

## Learning Points

The code is heavily annotated to help understand:
- OAuth authentication flow (simulated)
- JWT token structure and usage
- How to make authenticated API calls
- Proper error handling
- Security best practices

## Available Test Users

- **John Doe** (`user123`) - Developer role
- **Jane Smith** (`user456`) - Admin role

## Security Considerations

⚠️ **This is educational code**

In production applications:
- Use HTTPS only
- Store tokens securely (httpOnly cookies recommended)
- Implement token refresh mechanisms
- Validate token expiration on frontend
- Handle token storage according to your security requirements
- Never log tokens or sensitive data
