# Demo React + FastAPI and JWT

This is a demo application that show's a very simple example of a front-end REACT application using JWT to pass claims to an API.

## Directory Structure

- `frontend/` contains the front-end react application
- `backend/app.py` is the source code for the FastAPI-based backend code.

## Goals: React app

The front-end app consists of the following:

- A single page react app that simply "pretends" to log a user in (via Oauth)
- A button that simulates an additional API call that contains a JWT token

## Goals: Fast API

The _backend_ application, writtin in Python using FastAPI consists of the following:

- a single '/users' endpoint that expects to be called with a valid JWT token
- the `/users` endpoint validates the user is "authenticated"
- the `/users` endpoint returns a JSON payload with fabricated user data.


## Architecture Diagram

The following diagram illustrates the OAuth and JWT authentication flow:

```mermaid
sequenceDiagram
    participant User
    participant React as React Frontend
    participant Backend as FastAPI Backend
    participant OAuth as OAuth Provider<br/>(Simulated)
    
    Note over User,OAuth: PHASE 1: OAuth Authentication (Simulated in this demo)
    
    User->>React: 1. Click "Login"
    React->>Backend: 2. POST /login {user_id}
    Note over Backend: In real OAuth, this step<br/>would be handled by<br/>Google, Auth0, etc.
    Backend->>Backend: 3. Create JWT Token<br/>- Sign with secret key<br/>- Add claims (user_id, email, exp)<br/>- Set expiration time
    Backend-->>React: 4. Return JWT Token<br/>{access_token: "eyJ0eXAi..."}
    React->>React: 5. Store token in state<br/>(in production: httpOnly cookie)
    React-->>User: 6. Show "Authenticated" UI
    
    Note over User,OAuth: PHASE 2: Authenticated API Access
    
    User->>React: 7. Click "Fetch User Data"
    React->>Backend: 8. GET /users<br/>Header: "Authorization: Bearer <token>"
    Backend->>Backend: 9. Validate JWT Token<br/>- Verify signature<br/>- Check expiration<br/>- Extract claims
    
    alt Token Valid
        Backend->>Backend: 10. Fetch user data from database
        Backend-->>React: 11. Return user data<br/>{user_id, name, email, role, permissions}
        React-->>User: 12. Display user data
    else Token Invalid/Expired
        Backend-->>React: 13. Return 401 Unauthorized<br/>{detail: "Token expired"}
        React->>React: 14. Clear token
        React-->>User: 15. Show "Please login again"
    end
    
    Note over User,OAuth: PHASE 3: Logout
    
    User->>React: 16. Click "Logout"
    React->>React: 17. Clear token from state
    React-->>User: 18. Show login screen
```

### Key Points

**OAuth Flow (Simulated):**
- In this demo, our backend generates JWT tokens to simulate what an OAuth provider would do
- In production, the OAuth provider (Google, Auth0, etc.) generates and signs the JWT token
- The frontend receives the token after successful OAuth authentication

**JWT Token Structure:**
- **Header**: Algorithm and token type
- **Payload**: Claims (user_id, email, expiration, etc.)
- **Signature**: Cryptographic signature to verify authenticity

**Security Model:**
- Tokens are **stateless** - backend doesn't store sessions
- Tokens are **signed** - tampering is detectable
- Tokens **expire** - limited validity window
- Backend **validates** every request using the signature

## Installation and Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment and install dependencies:
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. Run the FastAPI server:
```bash
python app.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the React development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Usage

1. **Start both servers** (backend and frontend)
2. **Open the React app** in your browser (`http://localhost:3000`)
3. **Select a test user** (John Doe or Jane Smith)
4. **Click "Login"** to simulate OAuth authentication and receive a JWT token
5. **Click "Fetch User Data"** to make an authenticated API call
6. **Observe** the token validation and data retrieval process

### Test Users

- `user123` - John Doe (Developer role)
- `user456` - Jane Smith (Admin role)

## Learning Objectives

This proof-of-concept demonstrates:

1. **OAuth Simulation**: How OAuth providers generate JWT tokens
2. **JWT Structure**: What's inside a token and how it's signed
3. **Token Storage**: Where and how to store tokens in the frontend
4. **Authenticated Requests**: Including tokens in API calls via Authorization headers
5. **Token Validation**: How backends verify token signatures and claims
6. **Error Handling**: Dealing with expired or invalid tokens
7. **Security Best Practices**: httpOnly cookies, HTTPS, token expiration

## Code Annotations

Both the frontend and backend code are extensively commented to explain:
- OAuth/JWT concepts and terminology
- Why each step is necessary
- What would be different in production
- Security considerations
- Common pitfalls and how to avoid them

This makes the codebase an excellent learning resource for junior engineers.