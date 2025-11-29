# Technical Guide: OAuth and JWT Authentication

## Table of Contents

1. [What is OAuth?](#what-is-oauth)
2. [What is JWT?](#what-is-jwt)
3. [How They Work Together](#how-they-work-together)
4. [Implementation Details](#implementation-details)
5. [Security Considerations](#security-considerations)
6. [Production Differences](#production-differences)

## What is OAuth?

**OAuth (Open Authorization)** is an authorization protocol that allows applications to obtain limited access to user accounts on an HTTP service.

### Key Concepts

- **Resource Owner**: The user who owns the data
- **Client**: The application requesting access (our React app)
- **Authorization Server**: The service that authenticates the user (Google, Auth0, etc.)
- **Resource Server**: The API that holds the protected resources (our FastAPI backend)

### OAuth Flow

1. User clicks "Login with Google"
2. User is redirected to Google's login page
3. User authenticates with Google
4. Google redirects back with an authorization code
5. Client exchanges code for access token
6. Client uses token to access protected resources

**In this demo:** We simulate steps 1-5 by calling our backend's `/login` endpoint, which acts as the OAuth provider.

## What is JWT?

**JWT (JSON Web Token)** is a compact, URL-safe means of representing claims to be transferred between two parties.

### JWT Structure

A JWT consists of three parts separated by dots (`.`):

```
header.payload.signature
```

#### Header
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```
Specifies the signing algorithm and token type.

#### Payload (Claims)
```json
{
  "user_id": "user123",
  "email": "john.doe@example.com",
  "exp": 1640000000,
  "iat": 1639996400,
  "iss": "demo-oauth-provider"
}
```
Contains the claims (statements about the user and token).

#### Signature
```
HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  secret
)
```
Verifies the token hasn't been tampered with.

### Standard Claims

- **iss** (issuer): Who created the token
- **sub** (subject): Who the token is about
- **aud** (audience): Who the token is intended for
- **exp** (expiration): When the token expires
- **iat** (issued at): When the token was created
- **nbf** (not before): Token not valid before this time

## How They Work Together

1. **OAuth provides the authentication mechanism**
   - User proves their identity to OAuth provider
   - OAuth provider creates a JWT token

2. **JWT provides the authorization mechanism**
   - Token contains user claims
   - Backend validates token signature
   - Backend trusts the claims if signature is valid

### Flow Diagram

```
┌──────────┐     1. Login      ┌──────────────┐
│          │ ─────────────────> │    OAuth     │
│  React   │                    │   Provider   │
│  Client  │ <───────────────── │  (Simulated) │
│          │   2. JWT Token     └──────────────┘
└──────────┘
     │
     │ 3. API Request + Token
     │ Authorization: Bearer <JWT>
     │
     ▼
┌──────────────┐
│   FastAPI    │
│   Backend    │
│              │
│ 4. Validate  │
│    Token     │
│              │
│ 5. Return    │
│    Data      │
└──────────────┘
```

## Implementation Details

### Backend (FastAPI)

#### Token Creation
```python
def create_jwt_token(user_id: str, email: str) -> str:
    expiration = datetime.utcnow() + timedelta(hours=1)
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": expiration,
        "iat": datetime.utcnow(),
        "iss": "demo-oauth-provider",
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token
```

Key points:
- Sets expiration time (1 hour)
- Includes user claims (user_id, email)
- Signs with secret key using HS256 algorithm

#### Token Validation
```python
def verify_jwt_token(authorization: Optional[str] = Header(None)) -> TokenData:
    # Extract token from "Bearer <token>"
    token = authorization.split()[1]
    
    # Decode and verify
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    
    # Extract claims
    token_data = TokenData(
        user_id=payload.get("user_id"),
        email=payload.get("email"),
        exp=payload.get("exp")
    )
    return token_data
```

Key points:
- Extracts token from Authorization header
- Verifies signature (prevents tampering)
- Checks expiration automatically
- Returns user claims

#### Dependency Injection
```python
@app.get("/users")
def get_user_data(token_data: TokenData = Depends(verify_jwt_token)):
    # token_data is automatically validated
    user_id = token_data.user_id
    # ... fetch and return user data
```

FastAPI's `Depends()` automatically:
- Calls `verify_jwt_token` before the endpoint
- Passes validated data to the endpoint
- Returns 401 if validation fails

### Frontend (React)

#### Storing the Token
```javascript
const [token, setToken] = useState(null)

// After login
setToken(data.access_token)
```

**Storage options:**
- **React state**: Cleared on refresh (this demo)
- **localStorage**: Persists across sessions
- **sessionStorage**: Cleared when tab closes
- **httpOnly cookie**: Most secure (requires backend setup)

#### Making Authenticated Requests
```javascript
const response = await fetch(`${API_URL}/users`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
})
```

Key points:
- Include token in `Authorization` header
- Format: `Bearer <token>`
- Backend will validate this token

## Security Considerations

### What JWT Does

✅ **Prevents tampering**: Signature verification
✅ **Stateless authentication**: No session storage needed
✅ **Contains trusted claims**: Backend can trust the data
✅ **Expiration handling**: Tokens become invalid after time

### What JWT Doesn't Do

❌ **Doesn't encrypt data**: Claims are base64 encoded, not encrypted
❌ **Doesn't prevent XSS**: Stored in JavaScript accessible locations
❌ **Doesn't handle revocation**: Tokens valid until expiration
❌ **Doesn't protect against replay**: Token can be stolen and reused

### Best Practices

1. **Use HTTPS**: Prevents token interception
2. **Short expiration times**: Limit damage if token is stolen
3. **httpOnly cookies**: Prevents XSS attacks
4. **Refresh tokens**: Separate long-lived tokens for getting new access tokens
5. **Token revocation**: Maintain a blocklist for compromised tokens
6. **Validate all claims**: Check issuer, audience, expiration
7. **Use strong secrets**: Long, random secret keys
8. **Environment variables**: Never hardcode secrets

## Production Differences

### This Demo
- Backend creates tokens (simulates OAuth)
- Shared secret between frontend and backend
- Token stored in React state
- Simple user database
- No token refresh
- No token revocation

### Production Application

#### OAuth Provider
Use a real OAuth provider:
- **Auth0**: Full-featured, easy to integrate
- **Google OAuth**: For Google accounts
- **Okta**: Enterprise identity management
- **AWS Cognito**: AWS-integrated solution

#### Token Validation
```python
# Production: Validate against provider's public key
import requests
from jose import jwt

# Fetch provider's public key
jwks_url = "https://provider.com/.well-known/jwks.json"
jwks = requests.get(jwks_url).json()

# Validate token
payload = jwt.decode(
    token,
    jwks,
    algorithms=['RS256'],
    audience='your-client-id',
    issuer='https://provider.com/'
)
```

#### Secure Storage
```javascript
// httpOnly cookie (backend sets)
response.cookies.set('access_token', token, {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  maxAge: 3600
})

// Frontend automatically sends cookie with requests
```

#### Refresh Tokens
```javascript
// When access token expires, use refresh token
const newAccessToken = await refreshAccessToken(refreshToken)
```

#### Token Revocation
```python
# Maintain a blocklist of revoked tokens
REVOKED_TOKENS = set()

def verify_token(token):
    if token in REVOKED_TOKENS:
        raise InvalidTokenError("Token has been revoked")
    # ... normal validation
```

## Common Pitfalls

### 1. Storing Tokens in localStorage
**Problem**: Vulnerable to XSS attacks
**Solution**: Use httpOnly cookies when possible

### 2. Not Checking Token Expiration
**Problem**: Using expired tokens
**Solution**: Check `exp` claim before making requests

### 3. Long Expiration Times
**Problem**: Stolen tokens valid for long periods
**Solution**: Use short-lived access tokens (15 min) + refresh tokens

### 4. Exposing Secret Keys
**Problem**: Anyone can create valid tokens
**Solution**: Use environment variables, never commit secrets

### 5. Not Validating All Claims
**Problem**: Accepting tokens not intended for your app
**Solution**: Validate `iss`, `aud`, `exp`, and custom claims

## Learning Resources

- [JWT.io](https://jwt.io/) - Decode and validate JWTs
- [OAuth 2.0 RFC](https://oauth.net/2/) - Official specification
- [FastAPI Security](https://fastapi.tiangolo.com/tutorial/security/) - FastAPI security docs
- [OWASP Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html) - Security best practices

## Summary

This proof-of-concept demonstrates the fundamental concepts of OAuth and JWT authentication. The code is heavily annotated to help junior engineers understand:

- What OAuth and JWT are
- How they work together
- How to implement them in FastAPI and React
- Security considerations
- What would be different in production

Use this as a learning tool, but remember: **never use demo code in production without proper security hardening**.
