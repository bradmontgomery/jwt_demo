/**
 * JWT Authentication Demo - React Frontend
 * =========================================
 * 
 * This component demonstrates how a React app interacts with a backend API
 * using JWT (JSON Web Tokens) for authentication.
 * 
 * Real-world OAuth/JWT Flow:
 * --------------------------
 * 1. User clicks "Login with Google/Auth0/etc"
 * 2. User is redirected to OAuth provider
 * 3. User authenticates with OAuth provider
 * 4. OAuth provider redirects back with JWT token
 * 5. Frontend stores token (localStorage/sessionStorage)
 * 6. Frontend includes token in Authorization header for API calls
 * 7. Backend validates token and returns protected data
 * 
 * This Demo Simplifies:
 * ---------------------
 * - Instead of redirecting to OAuth provider, we simulate it
 * - We call our backend's /login endpoint to get a JWT token
 * - This mimics what an OAuth provider would return
 * - We then use that token to call protected endpoints
 */

import { useState } from 'react'
import './App.css'

// Backend API base URL
const API_URL = 'http://localhost:8000'

function App() {
  // ========================================================================
  // STATE MANAGEMENT
  // ========================================================================
  
  // Store the JWT token (in production, consider using httpOnly cookies)
  const [token, setToken] = useState(null)
  
  // Store user data fetched from the API
  const [userData, setUserData] = useState(null)
  
  // Store any error messages to display
  const [error, setError] = useState(null)
  
  // Track loading states for better UX
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [isFetchingUser, setIsFetchingUser] = useState(false)
  
  // Track which user is selected for login
  const [selectedUser, setSelectedUser] = useState('user123')

  // ========================================================================
  // SIMULATED OAUTH LOGIN
  // ========================================================================
  
  /**
   * Simulate OAuth login flow.
   * 
   * In a real application:
   * - You would redirect to OAuth provider (e.g., Google, Auth0)
   * - User would authenticate there
   * - OAuth provider would redirect back with a token
   * - You'd extract the token from URL or callback
   * 
   * In this demo:
   * - We call our backend's /login endpoint
   * - Backend creates a JWT token for us
   * - This simulates what the OAuth provider would do
   */
  const handleLogin = async (userId) => {
    setIsLoggingIn(true)
    setError(null)
    setUserData(null)
    
    try {
      // Call the backend login endpoint
      // In real OAuth, this would be handled by the OAuth provider
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId })
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Login failed')
      }
      
      const data = await response.json()
      
      // Store the JWT token
      // In production, consider:
      // - httpOnly cookies (more secure, but requires backend setup)
      // - sessionStorage (cleared when tab closes)
      // - localStorage (persists across sessions)
      setToken(data.access_token)
      
      console.log('✅ Login successful! JWT token received.')
      console.log('📝 Token (first 50 chars):', data.access_token.substring(0, 50) + '...')
      console.log('💡 In production, this token would come from your OAuth provider')
      
    } catch (err) {
      setError(`Login failed: ${err.message}`)
      console.error('❌ Login error:', err)
    } finally {
      setIsLoggingIn(false)
    }
  }

  // ========================================================================
  // AUTHENTICATED API CALL
  // ========================================================================
  
  /**
   * Fetch user data from protected endpoint.
   * 
   * This demonstrates how to make authenticated API calls:
   * 1. Include JWT token in Authorization header
   * 2. Backend validates the token
   * 3. Backend returns protected data
   * 4. Frontend displays the data
   * 
   * The Authorization header format is:
   * "Bearer <token>"
   * 
   * This is the standard way to send JWT tokens.
   */
  const handleFetchUserData = async () => {
    setIsFetchingUser(true)
    setError(null)
    
    try {
      // Make API call with JWT token in Authorization header
      const response = await fetch(`${API_URL}/users`, {
        method: 'GET',
        headers: {
          // This is the key part: include the JWT token
          // Format: "Bearer <token>"
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to fetch user data')
      }
      
      const data = await response.json()
      setUserData(data)
      
      console.log('✅ User data fetched successfully!')
      console.log('👤 User data:', data)
      
    } catch (err) {
      setError(`Failed to fetch user data: ${err.message}`)
      console.error('❌ API call error:', err)
      
      // If token is invalid/expired, user needs to log in again
      if (err.message.includes('401') || err.message.includes('token')) {
        setToken(null)
      }
    } finally {
      setIsFetchingUser(false)
    }
  }

  // ========================================================================
  // LOGOUT
  // ========================================================================
  
  /**
   * Logout user by clearing token and user data.
   * 
   * In production, you might also:
   * - Call a backend logout endpoint
   * - Invalidate the token on the server
   * - Clear cookies
   * - Revoke OAuth tokens
   */
  const handleLogout = () => {
    setToken(null)
    setUserData(null)
    setError(null)
    console.log('👋 Logged out successfully')
  }

  // ========================================================================
  // RENDER
  // ========================================================================
  
  return (
    <div className="app">
      <div className="container">
        {/* Header */}
        <header className="header">
          <h1>🔐 JWT Authentication Demo</h1>
          <p className="subtitle">
            A proof-of-concept showing how React apps use JWT tokens to authenticate with backend APIs
          </p>
        </header>

        {/* Educational Info Panel */}
        <div className="info-panel">
          <h3>📚 How This Works</h3>
          <div className="info-steps">
            <div className="step">
              <span className="step-number">1</span>
              <div>
                <strong>Simulated OAuth Login</strong>
                <p>Click "Login" to simulate OAuth authentication and receive a JWT token</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <div>
                <strong>Store JWT Token</strong>
                <p>The token is stored in React state (in production: httpOnly cookie recommended)</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <div>
                <strong>Make Authenticated API Call</strong>
                <p>Include token in Authorization header: "Bearer &lt;token&gt;"</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">4</span>
              <div>
                <strong>Backend Validates Token</strong>
                <p>API verifies signature, expiration, and returns protected data</p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="error-message">
            <strong>⚠️ Error:</strong> {error}
          </div>
        )}

        {/* Main Content */}
        {!token ? (
          // NOT LOGGED IN - Show login options
          <div className="login-section">
            <h2>Step 1: Simulate OAuth Login</h2>
            <p className="section-description">
              In a real app, this would redirect to Google, Auth0, etc. 
              Here, we simulate it by calling our backend to get a JWT token.
            </p>
            
            <div className="user-select">
              <label>
                <strong>Select a user to login as:</strong>
              </label>
              <select 
                value={selectedUser} 
                onChange={(e) => setSelectedUser(e.target.value)}
                className="select-input"
              >
                <option value="user123">John Doe (Developer)</option>
                <option value="user456">Jane Smith (Admin)</option>
              </select>
            </div>

            <button 
              onClick={() => handleLogin(selectedUser)}
              disabled={isLoggingIn}
              className="btn btn-primary"
            >
              {isLoggingIn ? '🔄 Logging in...' : '🔑 Login (Simulate OAuth)'}
            </button>

            <div className="hint">
              💡 <strong>Real OAuth flow:</strong> User would be redirected to OAuth provider,
              authenticate there, then redirected back with a JWT token.
            </div>
          </div>
        ) : (
          // LOGGED IN - Show authenticated actions
          <div className="authenticated-section">
            <div className="token-display">
              <h2>✅ Authenticated</h2>
              <p><strong>JWT Token received:</strong></p>
              <div className="token-box">
                <code>{token.substring(0, 80)}...</code>
              </div>
              <p className="token-info">
                🔍 This token contains encrypted user information (claims) and can be verified by the backend.
                It's signed with a secret key, so it can't be tampered with.
              </p>
            </div>

            <div className="actions">
              <h2>Step 2: Make Authenticated API Call</h2>
              <p className="section-description">
                Now that we have a token, we can call protected API endpoints.
                The token is sent in the Authorization header.
              </p>

              <button 
                onClick={handleFetchUserData}
                disabled={isFetchingUser}
                className="btn btn-primary"
              >
                {isFetchingUser ? '⏳ Fetching...' : '📡 Fetch User Data from /users endpoint'}
              </button>

              <button 
                onClick={handleLogout}
                className="btn btn-secondary"
              >
                🚪 Logout
              </button>
            </div>

            {/* Display User Data */}
            {userData && (
              <div className="user-data">
                <h2>👤 User Data (from protected API)</h2>
                <div className="data-card">
                  <div className="data-row">
                    <span className="data-label">User ID:</span>
                    <span className="data-value">{userData.user_id}</span>
                  </div>
                  <div className="data-row">
                    <span className="data-label">Name:</span>
                    <span className="data-value">{userData.name}</span>
                  </div>
                  <div className="data-row">
                    <span className="data-label">Email:</span>
                    <span className="data-value">{userData.email}</span>
                  </div>
                  <div className="data-row">
                    <span className="data-label">Role:</span>
                    <span className="data-value">{userData.role}</span>
                  </div>
                  <div className="data-row">
                    <span className="data-label">Permissions:</span>
                    <span className="data-value">{userData.permissions.join(', ')}</span>
                  </div>
                </div>
                <p className="success-message">
                  ✅ <strong>Success!</strong> The backend validated your JWT token and returned protected data.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="footer">
          <p>
            <strong>📖 Learning Points:</strong>
          </p>
          <ul>
            <li>JWT tokens are <strong>stateless</strong> - backend doesn't need to store sessions</li>
            <li>Tokens contain <strong>claims</strong> (user info) that backend can trust after verification</li>
            <li>Tokens are <strong>signed</strong> with a secret, preventing tampering</li>
            <li>Tokens can <strong>expire</strong>, requiring re-authentication</li>
            <li>In production, use <strong>HTTPS</strong> and store tokens securely</li>
          </ul>
        </footer>
      </div>
    </div>
  )
}

export default App
