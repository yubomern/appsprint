
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance'; // Use the configured Axios instance

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await axiosInstance.post('/login', { email, password }); // Use axiosInstance

      localStorage.setItem('accessToken', response.data.accessToken); // Store access token
      // You might also store user info: localStorage.setItem('user', JSON.stringify(response.data.user));

      setMessage(response.data.message);
      navigate('/dashboard'); // Redirect to a protected dashboard page
    } catch (error) {
      console.error('Login error:', error.response?.data || error.message);
      setMessage(error.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <div style={{
      backgroundColor: '#fff',
      padding: '30px',
      borderRadius: '10px',
      boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
      width: '100%',
      maxWidth: '500px',
      margin: '20px auto',
      boxSizing: 'border-box',
      textAlign: 'left'
    }}>
      <h2 style={{
        fontFamily: 'Merriweather, serif',
        color: '#222',
        fontSize: '1.8em',
        marginBottom: '20px',
        borderBottom: '2px solid #eee',
        paddingBottom: '10px',
        boxSizing: 'border-box'
      }}>Login</h2>
      <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '15px', boxSizing: 'border-box'}}>
        <div style={{boxSizing: 'border-box'{{>
          <label htmlFor="email" style={{display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555', boxSizing: 'border-box'}}>Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box'}}
          />
        </div>
        <div style={{boxSizing: 'border-box'{{>
          <label htmlFor="password" style={{display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555', boxSizing: 'border-box'}}>Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box'}}
          />
        </div>
        <button type="submit" disabled={loading} style={{
          backgroundColor: loading ? '#ccc' : '#c00',
          color: '#fff',
          padding: '12px 25px',
          border: 'none',
          borderRadius: '8px',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '1em',
          fontWeight: 'bold',
          transition: 'background-color 0.3s ease',
          boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
          boxSizing: 'border-box'
        }}>
          {loading ? 'Logging In...' : 'Login'}
        </button>
      </form>
      {message && (
        <p style={{
          marginTop: '20px',
          color: message.includes('successfully') ? 'green' : 'red',
          fontSize: '1em',
          boxSizing: 'border-box'
        }}>
          {message}
        </p>
      )}
    </div>
    
  );
}

export default Login;