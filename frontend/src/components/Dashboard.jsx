import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { ShieldCheck, LogOut, Server, Database } from 'lucide-react';

const Dashboard = () => {
  const [profileData, setProfileData] = useState(null);
  const [decodedToken, setDecodedToken] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProtectedData = async () => {
      const token = localStorage.getItem('jwtToken');
      
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        // Decode token to show client-side interpretation of JWT
        const decoded = jwtDecode(token);
        setDecodedToken(decoded);

        // Fetch protected data from server, passing token in Authorization header
        const response = await axios.get('http://localhost:3000/api/profile', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        setProfileData(response.data);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          // Token is invalid or expired
          handleLogout();
        } else {
          setError('Failed to fetch data from server.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProtectedData();
  }, [navigate]);

  const handleLogout = () => {
    // Clear the token from storage
    localStorage.removeItem('jwtToken');
    // Redirect to login
    navigate('/login');
  };

  if (loading) {
    return <div className="card" style={{ textAlign: 'center' }}>Loading Secure Dashboard...</div>;
  }

  return (
    <div className="card dashboard-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(34, 197, 94, 0.2)', padding: '0.75rem', borderRadius: '50%' }}>
            <ShieldCheck size={28} color="#22c55e" />
          </div>
          <div>
            <h2 style={{ margin: 0, textAlign: 'left' }}>Dashboard</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Secure Area</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary" style={{ width: 'auto', padding: '0.5rem 1rem' }}>
          <LogOut size={16} /> Logout
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
            <Database size={18} color="var(--primary-color)"/> 
            Client-Side Token Data
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            This data is decoded directly from the JWT payload stored in localStorage, without asking the server.
          </p>
          <div className="data-block">
            <pre>{JSON.stringify(decodedToken, null, 2)}</pre>
          </div>
        </div>

        <div>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
            <Server size={18} color="var(--primary-color)"/>
            Server Response Data
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            This data was fetched from the protected backend route using the token.
          </p>
          <div className="data-block">
            <pre>{JSON.stringify(profileData, null, 2)}</pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
