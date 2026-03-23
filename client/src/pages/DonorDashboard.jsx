import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const DonorDashboard = () => {
  const { user, setUser } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [available, setAvailable] = useState(user.available || false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/donors/requests');
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleAvailability = async () => {
    try {
      const newAvailability = !available;
      await api.put('/donors/availability', { available: newAvailability });
      setAvailable(newAvailability);
      
      const updatedUser = { ...user, available: newAvailability };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequest = async (id, status) => {
    try {
      await api.put(`/donors/requests/${id}`, { status });
      fetchRequests();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h1>Donor Dashboard</h1>
        <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>Status: <strong>{available ? 'Available to Donate' : 'Unavailable'}</strong></span>
          <button 
            className={`btn ${available ? 'btn-danger' : 'btn-success'}`}
            onClick={toggleAvailability}
            style={{ padding: '0.4rem 1rem' }}
          >
            {available ? 'Go Offline' : 'Go Online'}
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2>Blood Requests</h2>
        {requests.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No requests received yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {requests.map(req => (
              <div key={req._id} className="card" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <div className="flex justify-between items-center">
                  <div>
                    <h4>{req.receiverDetails[0]?.name}</h4>
                    <p style={{ margin: '0.5rem 0' }}>"{req.message || 'No additional message provided.'}"</p>
                    <span className={`badge badge-${req.status}`}>{req.status}</span>
                    <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Requested on {new Date(req.createdAt).toLocaleDateString()}
                    </p>
                    
                    {req.status === 'accepted' && (
                      <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(46, 213, 115, 0.1)', borderRadius: '8px', borderLeft: '3px solid var(--success)' }}>
                        <p style={{ margin: '0', fontSize: '0.9rem', color: 'var(--text)' }}><strong>Contact Receiver:</strong></p>
                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem' }}>📧 {req.receiverDetails[0]?.email}</p>
                        {req.receiverDetails[0]?.phone && (
                          <p style={{ margin: '0', fontSize: '0.85rem' }}>📞 {req.receiverDetails[0]?.phone}</p>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {req.status === 'pending' && (
                    <div className="flex gap-4">
                      <button className="btn btn-success" onClick={() => handleRequest(req._id, 'accepted')}>Accept</button>
                      <button className="btn btn-danger" onClick={() => handleRequest(req._id, 'declined')}>Decline</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DonorDashboard;
