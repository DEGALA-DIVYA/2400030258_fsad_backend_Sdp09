import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './DonorDashboard.css';

const API_BASE_URL = 'http://localhost:5000/api';

const DonorDashboard = () => {
  const { token } = useAuth();
  const [myDonations, setMyDonations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    quantity: '',
    location: '',
    expiry: ''
  });

  const fetchMyDonations = async () => {
    if (!token) return;
    const response = await fetch(`${API_BASE_URL}/donations/my`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    const data = await response.json();
    if (response.ok) {
      setMyDonations(data);
    }
  };

  useEffect(() => {
    fetchMyDonations();
  }, [token]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      alert('Please login again');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/donations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create donation');
      }

      alert('Food listing created successfully!');
      setShowForm(false);
      setFormData({
        title: '',
        quantity: '',
        location: '',
        expiry: ''
      });
      await fetchMyDonations();
    } catch (error) {
      alert(error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const totalDonations = myDonations.length;
    const activeDonations = myDonations.filter((donation) => donation.status === 'available').length;
    const completedDonations = myDonations.filter((donation) => donation.status !== 'available').length;
    return {
      totalDonations,
      activeDonations,
      completedDonations
    };
  }, [myDonations]);

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1>Donor Dashboard</h1>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : '+ Add Food Listing'}
          </button>
        </div>

        <div className="dashboard-stats">
          <div className="stat-box">
            <div className="stat-value">{stats.totalDonations}</div>
            <div className="stat-label">Total Donations</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.activeDonations}</div>
            <div className="stat-label">Active Listings</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.completedDonations}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.totalDonations}</div>
            <div className="stat-label">Listings Created</div>
          </div>
        </div>

        {showForm && (
          <div className="form-card">
            <h2>Add New Food Listing</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="title">Food Title</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Fresh Vegetables"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="expiry">Expiry Date</label>
                  <input
                    type="date"
                    id="expiry"
                    name="expiry"
                    value={formData.expiry}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="quantity">Quantity</label>
                  <input
                    type="text"
                    id="quantity"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                    placeholder="e.g., 50 kg or 30 items"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="location">Pickup Location</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="Enter pickup address"
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? 'Creating...' : 'Create Listing'}
              </button>
            </form>
          </div>
        )}

        <div className="section-card">
          <h2>My Donations</h2>
          <div className="donations-table">
            <table>
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Quantity</th>
                  <th>Date</th>
                  <th>Recipient</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {myDonations.length === 0 ? (
                  <tr>
                    <td colSpan="5">No donations yet. Add your first listing.</td>
                  </tr>
                ) : (
                  myDonations.map((donation) => (
                    <tr key={donation._id}>
                      <td>{donation.title}</td>
                      <td>{donation.quantity}</td>
                      <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                      <td>--</td>
                      <td>
                        <span className={`status-badge status-${donation.status}`}>
                          {donation.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="impact-card">
          <h2>Your Impact</h2>
          <div className="impact-grid">
            <div className="impact-item">
              <span className="impact-icon">🍽️</span>
              <div>
                <div className="impact-number">1,250</div>
                <div className="impact-text">Meals Provided</div>
              </div>
            </div>
            <div className="impact-item">
              <span className="impact-icon">📦</span>
              <div>
                <div className="impact-number">450 kg</div>
                <div className="impact-text">Food Saved</div>
              </div>
            </div>
            <div className="impact-item">
              <span className="impact-icon">🌍</span>
              <div>
                <div className="impact-number">380 kg</div>
                <div className="impact-text">CO2 Reduced</div>
              </div>
            </div>
            <div className="impact-item">
              <span className="impact-icon">❤️</span>
              <div>
                <div className="impact-number">150</div>
                <div className="impact-text">Lives Impacted</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;
