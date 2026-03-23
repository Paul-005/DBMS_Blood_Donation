import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Search, MapPin } from 'lucide-react';

const KERALA_DISTRICTS = [
  "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam", 
  "Idukki", "Ernakulam", "Thrissur", "Palakkad", "Malappuram", 
  "Kozhikode", "Wayanad", "Kannur", "Kasaragod"
];

const ReceiverDashboard = () => {
  const [bloodGroup, setBloodGroup] = useState('');
  const [location, setLocation] = useState('');
  const [donors, setDonors] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [searchMsg, setSearchMsg] = useState('');

  const fetchMyRequests = async () => {
    try {
      const res = await api.get('/requests/my');
      setMyRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const res = await api.get(`/donors?bloodGroup=${encodeURIComponent(bloodGroup)}&location=${encodeURIComponent(location)}`);
      setDonors(res.data);
      if (res.data.length === 0) {
        setSearchMsg('No donors found matching your criteria.');
      } else {
        setSearchMsg(`Found ${res.data.length} donor(s).`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendRequest = async (donorId) => {
    try {
      await api.post('/requests', { donorId, message: 'Urgent blood requirement. Please help.' });
      alert('Request sent successfully!');
      fetchMyRequests(); // Refresh requests list
    } catch (err) {
      alert(err.response?.data?.message || 'Error sending request');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
      
      {/* Sidebar / My Requests */}
      <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
        <h3>My Requests</h3>
        {myRequests.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>You haven't made any requests.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {myRequests.map(req => (
              <div key={req._id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px' }}>
                <h5 style={{ margin: '0 0 0.5rem 0' }}>Donor: {req.donorDetails[0]?.name}</h5>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {req.donorDetails[0]?.bloodGroup} • {req.donorDetails[0]?.location}
                </p>
                <div className="flex justify-between items-center">
                  <span className={`badge badge-${req.status}`}>{req.status}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(req.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {req.status === 'accepted' && (
                  <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(46, 213, 115, 0.1)', borderRadius: '8px', borderLeft: '3px solid var(--success)' }}>
                    <p style={{ margin: '0', fontSize: '0.85rem', color: 'var(--text)' }}><strong>Contact Donor:</strong></p>
                    <p style={{ margin: '0.25rem 0', fontSize: '0.8rem' }}>📧 {req.donorDetails[0]?.email}</p>
                    {req.donorDetails[0]?.phone && (
                      <p style={{ margin: '0', fontSize: '0.8rem' }}>📞 {req.donorDetails[0]?.phone}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Area / Search */}
      <div>
        <div className="glass-panel mb-4" style={{ padding: '2rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Search size={24} /> Search Donors
          </h2>
          <form onSubmit={handleSearch} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Blood Group</label>
              <select className="form-select" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
                <option value="">Any</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Location (Kerala)</label>
              <select className="form-select" value={location} onChange={e => setLocation(e.target.value)}>
                <option value="">Any District</option>
                {KERALA_DISTRICTS.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ height: '3rem', padding: '0 2rem' }}>Search</button>
          </form>
        </div>

        {searchMsg && <p style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>{searchMsg}</p>}

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {donors.map(donor => (
            <div key={donor._id} className="card glass-panel" style={{ background: 'rgba(30, 39, 46, 0.9)' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)', fontSize: '2rem' }}>{donor.bloodGroup}</h3>
              <h4 style={{ margin: '0 0 0.5rem 0' }}>{donor.name}</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                 <MapPin size={16} /> {donor.location}
              </p>
              <button className="btn btn-primary" onClick={() => sendRequest(donor._id)}>
                Send Request
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default ReceiverDashboard;
