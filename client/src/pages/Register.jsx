import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const KERALA_DISTRICTS = [
  "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam", 
  "Idukki", "Ernakulam", "Thrissur", "Palakkad", "Malappuram", 
  "Kozhikode", "Wayanad", "Kannur", "Kasaragod"
];

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'receiver',
    bloodGroup: 'A+',
    location: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (role) => {
    setFormData({ ...formData, role });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.role === 'donor' && !formData.location) {
        setError('Location is required for donors');
        return;
    }
    try {
      const res = await api.post('/auth/register', formData);
      const { token, user } = res.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      
      navigate(user.role === 'donor' ? '/donor-dashboard' : '/receiver-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="card glass-panel animate-fade-in" style={{ maxWidth: '500px', margin: '2rem auto' }}>
      <h2 className="text-center">Create Account</h2>
      <p className="text-center" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Join the community to save lives</p>
      
      {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">I want to...</label>
          <div className="role-selection">
            <div 
              className={`role-card ${formData.role === 'receiver' ? 'active' : ''}`}
              onClick={() => handleRoleSelect('receiver')}
            >
              <div className="icon">🏥</div>
              <div className="title">Get Blood</div>
              <div className="desc">View donors and send requests</div>
            </div>
            <div 
              className={`role-card ${formData.role === 'donor' ? 'active' : ''}`}
              onClick={() => handleRoleSelect('donor')}
            >
              <div className="icon">🩸</div>
              <div className="title">Donate Blood</div>
              <div className="desc">Register as a willing donor</div>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Name</label>
          <input type="text" name="name" className="form-input" placeholder="Full Name" required onChange={handleChange} />
        </div>
        
        <div className="form-group">
          <label className="form-label">Email</label>
          <input type="email" name="email" className="form-input" placeholder="email@example.com" required onChange={handleChange} />
        </div>

        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input type="tel" name="phone" className="form-input" placeholder="10-digit mobile number" required onChange={handleChange} />
        </div>
        
        <div className="form-group">
          <label className="form-label">Password</label>
          <input type="password" name="password" className="form-input" placeholder="Min 6 characters" required onChange={handleChange} />
        </div>

        {formData.role === 'donor' && (
          <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select name="bloodGroup" className="form-select" value={formData.bloodGroup} onChange={handleChange}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Location (Kerala)</label>
              <select name="location" className="form-select" required value={formData.location} onChange={handleChange}>
                <option value="">Select District</option>
                {KERALA_DISTRICTS.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem', padding: '1rem' }}>Create Account</button>
      </form>
      <p className="text-center mt-4">
        Already have an account? <a href="/login">Login</a>
      </p>
    </div>
  );
};

export default Register;
