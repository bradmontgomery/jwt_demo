# Backend API - FastAPI with JWT Authentication

## Overview

This is a proof-of-concept FastAPI backend that demonstrates JWT token validation for API authentication.

## Installation

1. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the API

```bash
python app.py
```

The API will be available at: `http://localhost:8000`

Interactive API documentation: `http://localhost:8000/docs`

## Available Endpoints

### 1. `GET /` - Health Check
No authentication required.

### 2. `POST /login` - Simulate OAuth Login
Simulates the OAuth flow by creating a JWT token for a user.

**Request Body:**
```json
{
  "user_id": "user123"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer"
}
```

**Available Test Users:**
- `user123` - John Doe (developer)
- `user456` - Jane Smith (admin)

### 3. `GET /users` - Get User Data (Protected)
Requires valid JWT token in Authorization header.

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

**Response:**
```json
{
  "user_id": "user123",
  "email": "john.doe@example.com",
  "name": "John Doe",
  "role": "developer",
  "permissions": ["read", "write"]
}
```

### 4. `GET /users/permissions` - Get User Permissions (Protected)
Another example of a protected endpoint demonstrating role-based access.

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

## Testing with cURL

1. Get a token:
```bash
curl -X POST http://localhost:8000/login \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user123"}'
```

2. Use the token to access protected endpoint:
```bash
curl http://localhost:8000/users \
  -H "Authorization: Bearer <your-token-here>"
```

## Key Concepts Demonstrated

1. **JWT Token Creation**: The `/login` endpoint creates signed JWT tokens with user claims
2. **Token Validation**: The `verify_jwt_token` dependency validates tokens on protected endpoints
3. **CORS Configuration**: Allows frontend React app to call the API
4. **Dependency Injection**: FastAPI's `Depends()` mechanism for reusable authentication
5. **Error Handling**: Proper HTTP status codes for authentication failures

## Security Notes

⚠️ **This is a proof-of-concept for educational purposes**

In production, you should:
- Use environment variables for secrets
- Validate tokens against OAuth provider's public keys
- Use HTTPS only
- Implement token refresh mechanisms
- Add rate limiting
- Log security events
- Use proper secret management (AWS Secrets Manager, HashiCorp Vault, etc.)
