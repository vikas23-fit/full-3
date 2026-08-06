import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Lock, User, LogIn } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Send credentials to backend
      const response = await axios.post('http://localhost:3000/api/login', {
        username,
        password
      });

      // Backend responds with a JWT token on success
      const { token } = response.data;
      
      // Store token in localStorage
      localStorage.setItem('jwtToken', token);
      
      // Redirect to protected dashboard
      navigate('/dashboard');
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message);
      } else {
        setError('Network error. Is the backend server running?');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Demo credentials helper
  const fillDemoCreds = () => {
    setUsername('admin');
    setPassword('password');
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
        <div style={{ background: 'rgba(99, 102, 241, 0.2)', padding: '1rem', borderRadius: '50%' }}>
          <Lock size={32} color="#6366f1" />
        </div>
      </div>
      <h2>Secure Authentication</h2>
      
      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleLogin}>
        <div className="input-group">
          <label>Username</label>
          <div style={{ position: 'relative' }}>
            <User size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: '#94a3b8' }} />
            <input 
              type="text" 
              placeholder="Enter username" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{ paddingLeft: '40px' }}
            />
          </div>
        </div>

        <div className="input-group">
          <label>Password</label>
          <div style={{ position: 'relative' }}>
            <Lock size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: '#94a3b8' }} />
            <input 
              type="password" 
              placeholder="Enter password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ paddingLeft: '40px' }}
            />
          </div>
        </div>

        <button type="submit" className="btn" disabled={isLoading}>
          {isLoading ? 'Authenticating...' : <><LogIn size={18} /> Sign In</>}
        </button>
      </form>

      <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          For demo purposes, use:
        </p>
        <button 
          type="button" 
          onClick={fillDemoCreds} 
          style={{ 
            background: 'none', 
            border: 'none', 
            color: 'var(--primary-color)', 
            cursor: 'pointer',
            textDecoration: 'underline',
            marginTop: '0.25rem'
          }}
        >
          admin / password
        </button>
      </div>
    </div>
  );
};

export default Login;
