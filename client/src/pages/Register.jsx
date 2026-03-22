import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'receiver',
    bloodGroup: 'A+',
    location: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="card glass-panel animate-fade-in" style={{ maxWidth: '500px', margin: '2rem auto' }}>
      <h2 className="text-center">Create Account</h2>
      {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Name</label>
          <input type="text" name="name" className="form-input" required onChange={handleChange} />
        </div>
        
        <div className="form-group">
          <label className="form-label">Email</label>
          <input type="email" name="email" className="form-input" required onChange={handleChange} />
        </div>
        
        <div className="form-group">
          <label className="form-label">Password</label>
          <input type="password" name="password" className="form-input" required onChange={handleChange} />
        </div>

        <div className="form-group">
          <label className="form-label">Role</label>
          <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
            <option value="receiver">Receiver (Looking for blood)</option>
            <option value="donor">Donor (Wanting to donate)</option>
          </select>
        </div>

        {formData.role === 'donor' && (
          <>
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select name="bloodGroup" className="form-select" value={formData.bloodGroup} onChange={handleChange}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input type="text" name="location" className="form-input" required={formData.role === 'donor'} onChange={handleChange} />
            </div>
          </>
        )}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Register</button>
      </form>
      <p className="text-center mt-4">
        Already have an account? <a href="/login">Login</a>
      </p>
    </div>
  );
};

export default Register;
