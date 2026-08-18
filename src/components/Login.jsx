import React, { useState } from 'react';
import { loginUser } from '../firebase/authService';
import { Icon, FontStyles } from './Common';
import { LOGO_FULL } from '../constants/crmConstants';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    setError("");

    const result = await loginUser(email, password);
    setLoading(false);

    if (result.success) {
      onLogin(result.user, result.role, result.displayName);
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="login-app">
      <FontStyles />
      <div className="login">
        <form className="login-card" onSubmit={handleSubmit}>
          <img src={LOGO_FULL} alt="Yimaru Academy Logo" className="login-logo" />
          <h2 className="login-tag">Yimaru Academy CRM</h2>
          
          <div className="login-pw" style={{ marginBottom: '14px' }}>
            <Icon name="users" />
            <input 
              type="email" 
              placeholder="Email address" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoComplete="email"
              required
            />
          </div>

          <div className="login-pw">
            <Icon name="lock" />
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn primary login-btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

          {error && <p className="login-err">{error}</p>}
        </form>
      </div>
    </div>
  );
}
