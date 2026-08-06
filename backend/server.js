const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'your_super_secret_jwt_key_for_demo_purposes'; // In production, use environment variables

app.use(cors());
app.use(express.json());

// Mock user database
const users = [
  {
    id: 1,
    username: 'admin',
    password: 'password', // In production, this should be hashed
    name: 'Admin User',
    role: 'administrator'
  }
];

// Authentication Middleware to verify token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(403).json({ message: 'No token provided. Authorization header is missing.' });
  }

  // Token comes in format "Bearer <token>"
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(403).json({ message: 'Token is missing from Authorization header.' });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: 'Unauthorized! Invalid or expired token.' });
    }
    // Store decoded user info in request object for use in protected routes
    req.user = decoded;
    next();
  });
};

// --- Routes ---

// 1. Login Route (Issue Token)
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  // Find user
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  // Create JWT Payload
  const payload = {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role
  };

  // Sign Token
  const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

  // Send token back to client
  res.json({
    message: 'Login successful',
    token: token
  });
});

// 2. Protected Profile Route (Requires Token)
app.get('/api/profile', verifyToken, (req, res) => {
  // Access is granted. req.user contains the decoded token payload
  res.json({
    message: 'Protected data accessed successfully!',
    userProfile: req.user,
    secretData: 'This is highly confidential information only available to authenticated users.'
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Backend Server running on http://localhost:${PORT}`);
});
