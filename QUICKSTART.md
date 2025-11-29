# Quick Start Guide

## Automated Setup (Recommended)

Run the setup script to install all dependencies:

```bash
./setup.sh
```

## Manual Setup

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## How to Use

1. Open the frontend at http://localhost:3000
2. Select a test user (John Doe or Jane Smith)
3. Click "Login (Simulate OAuth)" to get a JWT token
4. Click "Fetch User Data from /users endpoint" to make an authenticated API call
5. Observe the token in the UI and check the browser console for detailed logs

## Test Users

- **user123**: John Doe (Developer)
- **user456**: Jane Smith (Admin)

## Learning Tips

- Open the browser console (F12) to see detailed logs about token flow
- Review the code comments in `backend/app.py` and `frontend/src/App.jsx`
- Experiment with the API using the interactive docs at http://localhost:8000/docs
- Try manually crafting API requests with curl or Postman

## Testing with cURL

Get a token:
```bash
curl -X POST http://localhost:8000/login \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user123"}'
```

Use the token (replace `<TOKEN>` with actual token):
```bash
curl http://localhost:8000/users \
  -H "Authorization: Bearer <TOKEN>"
```

## Troubleshooting

**Backend won't start:**
- Ensure Python 3.13+ is installed: `python3 --version`
- Check if port 8000 is available
- Verify all dependencies are installed: `pip list`

**Frontend won't start:**
- Ensure Node.js 16+ is installed: `node --version`
- Delete `node_modules` and run `npm install` again
- Check if port 3000 is available

**CORS errors:**
- Ensure backend is running on port 8000
- Check that backend CORS settings include the frontend origin

**Token errors:**
- Ensure both backend and frontend are using the same SECRET_KEY
- Check that token hasn't expired (1 hour validity)
- Verify the Authorization header format: `Bearer <token>`
