import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Register from './pages/Register';
import Login from './pages/Login';
import DonorDashboard from './pages/DonorDashboard';
import ReceiverDashboard from './pages/ReceiverDashboard';

const PrivateRoute = ({ children, allowedRole }) => {
  const { user, loading } = useContext(AuthContext);
  
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" />; // Or unauthorized page
  }
  return children;
};

const App = () => {
  const { user } = useContext(AuthContext);

  return (
    <Router>
      <div className="navbar">
        <div className="navbar-brand">
          <span style={{ color: 'var(--danger)' }}>❤</span> BloodConnect
        </div>
        <div className="navbar-links">
          {user ? (
            <>
              <span style={{ color: 'var(--text-muted)' }}>Hello, {user.name}</span>
              <a href="#" onClick={(e) => {
                e.preventDefault();
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
              }}>Logout</a>
            </>
          ) : (
            <>
              <a href="/login">Login</a>
              <a href="/register" className="btn btn-primary" style={{ padding: '0.4rem 1rem' }}>Register</a>
            </>
          )}
        </div>
      </div>
      
      <div className="container animate-fade-in">
        <Routes>
          <Route path="/" element={<Navigate to={user ? (user.role === 'donor' ? '/donor-dashboard' : '/receiver-dashboard') : '/login'} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          
          <Route path="/donor-dashboard" element={
            <PrivateRoute allowedRole="donor">
              <DonorDashboard />
            </PrivateRoute>
          } />
          <Route path="/receiver-dashboard" element={
            <PrivateRoute allowedRole="receiver">
              <ReceiverDashboard />
            </PrivateRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
