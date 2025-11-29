"""
FastAPI Backend with JWT Authentication
========================================

This is a proof-of-concept API that demonstrates how to validate JWT tokens
from a frontend application that has already authenticated with an OAuth provider.

Key Concepts:
-------------
1. OAuth Flow (happens in frontend):
   - User logs in via OAuth provider (Google, Auth0, etc.)
   - OAuth provider returns a JWT token to the frontend
   
2. API Authentication (this backend):
   - Frontend sends JWT token in Authorization header
   - Backend validates the token signature and claims
   - Backend returns protected data if token is valid

In production, you would:
- Validate tokens against the OAuth provider's public keys
- Check token expiration, audience, issuer, etc.
- Use environment variables for secrets
"""

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import jwt
from datetime import datetime, timedelta
from pydantic import BaseModel

# ============================================================================
# CONFIGURATION
# ============================================================================

# In production, this would be from your OAuth provider's public key
# For this demo, we use a shared secret that both frontend and backend know
SECRET_KEY = "demo-secret-key-change-in-production"
ALGORITHM = "HS256"

# Simulated user database
FAKE_USER_DATABASE = {
    "user123": {
        "user_id": "user123",
        "email": "john.doe@example.com",
        "name": "John Doe",
        "role": "developer",
        "permissions": ["read", "write"]
    },
    "user456": {
        "user_id": "user456",
        "email": "jane.smith@example.com",
        "name": "Jane Smith",
        "role": "admin",
        "permissions": ["read", "write", "delete"]
    }
}

# ============================================================================
# FASTAPI APP SETUP
# ============================================================================

app = FastAPI(
    title="JWT Authentication Demo API",
    description="A proof-of-concept API demonstrating JWT token validation",
    version="1.0.0"
)

# Enable CORS so the React frontend can call this API
# In production, restrict origins to your actual frontend domain
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # Common React dev ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# MODELS
# ============================================================================

class TokenData(BaseModel):
    """Represents the data we expect to find in a valid JWT token"""
    user_id: str
    email: str
    exp: Optional[int] = None  # Expiration timestamp

class UserResponse(BaseModel):
    """Response model for user data"""
    user_id: str
    email: str
    name: str
    role: str
    permissions: list[str]

class LoginRequest(BaseModel):
    """Simulated OAuth login request"""
    user_id: str

class TokenResponse(BaseModel):
    """Response containing JWT token"""
    access_token: str
    token_type: str = "bearer"

# ============================================================================
# JWT UTILITY FUNCTIONS
# ============================================================================

def create_jwt_token(user_id: str, email: str) -> str:
    """
    Create a JWT token for a user.
    
    In a real application:
    - This would be done by your OAuth provider (Google, Auth0, etc.)
    - The token would be signed with the provider's private key
    - You would validate using the provider's public key
    
    For this demo:
    - We create tokens here to simulate the OAuth flow
    - Both frontend and backend use the same secret
    
    Args:
        user_id: Unique identifier for the user
        email: User's email address
        
    Returns:
        A signed JWT token string
    """
    # Set token expiration (1 hour from now)
    expiration = datetime.utcnow() + timedelta(hours=1)
    
    # Create the payload (claims)
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": expiration,
        "iat": datetime.utcnow(),  # Issued at
        "iss": "demo-oauth-provider",  # Issuer
    }
    
    # Sign and return the token
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token

def verify_jwt_token(authorization: Optional[str] = Header(None)) -> TokenData:
    """
    Validate the JWT token from the Authorization header.
    
    This is a FastAPI dependency that:
    1. Extracts the token from the "Authorization: Bearer <token>" header
    2. Verifies the token signature
    3. Checks if the token is expired
    4. Returns the token data if valid
    5. Raises HTTPException if invalid
    
    Args:
        authorization: The Authorization header value
        
    Returns:
        TokenData object with user information
        
    Raises:
        HTTPException: If token is missing, invalid, or expired
    """
    # Check if Authorization header is present
    if not authorization:
        raise HTTPException(
            status_code=401,
            detail="Missing authorization header. Please include 'Authorization: Bearer <token>'",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Extract token from "Bearer <token>" format
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization header format. Expected 'Bearer <token>'",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = parts[1]
    
    try:
        # Decode and verify the token
        # This checks:
        # - Signature is valid (token wasn't tampered with)
        # - Token hasn't expired
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # Extract user information from token claims
        token_data = TokenData(
            user_id=payload.get("user_id"),
            email=payload.get("email"),
            exp=payload.get("exp")
        )
        
        # Validate required fields are present
        if not token_data.user_id or not token_data.email:
            raise HTTPException(
                status_code=401,
                detail="Token missing required claims (user_id, email)"
            )
        
        return token_data
        
    except jwt.ExpiredSignatureError:
        # Token has expired
        raise HTTPException(
            status_code=401,
            detail="Token has expired. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except jwt.InvalidTokenError as e:
        # Token is invalid (bad signature, malformed, etc.)
        raise HTTPException(
            status_code=401,
            detail=f"Invalid token: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )

# ============================================================================
# API ENDPOINTS
# ============================================================================

@app.get("/")
def read_root():
    """
    Health check endpoint - no authentication required.
    """
    return {
        "message": "JWT Authentication Demo API",
        "status": "running",
        "endpoints": {
            "/login": "POST - Simulate OAuth login and get JWT token",
            "/users": "GET - Get user data (requires JWT token)"
        }
    }

@app.post("/login", response_model=TokenResponse)
def login(request: LoginRequest):
    """
    Simulate the OAuth login flow.
    
    In a real application:
    - User would authenticate with OAuth provider (Google, Auth0, etc.)
    - OAuth provider would return the JWT token
    - Frontend would store this token
    
    For this demo:
    - We simulate this by creating a token ourselves
    - Frontend calls this endpoint to get a token
    - This mimics what the OAuth provider would do
    
    Args:
        request: Login request with user_id
        
    Returns:
        JWT token that can be used for subsequent API calls
    """
    # Check if user exists in our fake database
    if request.user_id not in FAKE_USER_DATABASE:
        raise HTTPException(
            status_code=404,
            detail=f"User '{request.user_id}' not found. Try 'user123' or 'user456'"
        )
    
    user = FAKE_USER_DATABASE[request.user_id]
    
    # Create JWT token for this user
    token = create_jwt_token(user["user_id"], user["email"])
    
    return TokenResponse(access_token=token)

@app.get("/users", response_model=UserResponse)
def get_user_data(token_data: TokenData = Depends(verify_jwt_token)):
    """
    Protected endpoint that requires valid JWT authentication.
    
    This demonstrates the typical flow for a protected API endpoint:
    1. Client includes JWT token in Authorization header
    2. verify_jwt_token dependency validates the token
    3. If valid, we extract user_id from token claims
    4. We fetch and return user data
    5. If invalid, verify_jwt_token raises HTTPException
    
    Args:
        token_data: Automatically injected by FastAPI via the Depends() mechanism
                   Contains validated user information from the JWT token
                   
    Returns:
        User data from our database
        
    Note:
        The Authorization header should be: "Bearer <your-jwt-token>"
    """
    # At this point, we know:
    # - Token is valid (signature verified)
    # - Token hasn't expired
    # - Token contains user_id and email
    
    user_id = token_data.user_id
    
    # Fetch user data from database
    if user_id not in FAKE_USER_DATABASE:
        raise HTTPException(
            status_code=404,
            detail="User not found in database"
        )
    
    user_data = FAKE_USER_DATABASE[user_id]
    
    return UserResponse(**user_data)

# ============================================================================
# ADDITIONAL DEMO ENDPOINT
# ============================================================================

@app.get("/users/permissions")
def get_user_permissions(token_data: TokenData = Depends(verify_jwt_token)):
    """
    Another protected endpoint demonstrating role-based access.
    
    This shows how you can use JWT claims to implement authorization:
    - Authentication: Is the user who they claim to be? (JWT validation)
    - Authorization: Is the user allowed to do this? (Check permissions)
    
    Args:
        token_data: Validated user information from JWT token
        
    Returns:
        User's permissions
    """
    user_id = token_data.user_id
    
    if user_id not in FAKE_USER_DATABASE:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = FAKE_USER_DATABASE[user_id]
    
    return {
        "user_id": user_id,
        "email": token_data.email,
        "role": user_data["role"],
        "permissions": user_data["permissions"],
        "message": f"User '{user_data['name']}' has {user_data['role']} access"
    }

# ============================================================================
# RUN THE APPLICATION
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    print("\n" + "="*70)
    print("Starting FastAPI JWT Authentication Demo")
    print("="*70)
    print("\nAPI will be available at: http://localhost:8000")
    print("API docs available at: http://localhost:8000/docs")
    print("\nTest users available:")
    print("  - user123 (John Doe, developer)")
    print("  - user456 (Jane Smith, admin)")
    print("\n" + "="*70 + "\n")
    
    uvicorn.run(app, host="0.0.0.0", port=8000)
