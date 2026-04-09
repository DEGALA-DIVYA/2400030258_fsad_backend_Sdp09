import { useEffect, useMemo, useState } from 'react';
import FoodCard from '../components/FoodCard';
import { useAuth } from '../contexts/AuthContext';
import './RecipientDashboard.css';

const API_BASE_URL = 'http://localhost:5000/api';

const RecipientDashboard = () => {
  const { token } = useAuth();
  const [availableDonations, setAvailableDonations] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const [donationsResponse, requestsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/donations`),
        fetch(`${API_BASE_URL}/requests/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
      ]);

      const donationsData = await donationsResponse.json();
      const requestsData = await requestsResponse.json();

      if (donationsResponse.ok) {
        setAvailableDonations(donationsData);
      }

      if (requestsResponse.ok) {
        setMyRequests(requestsData);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleRequest = async (food) => {
    if (!token) {
      alert('Please login again');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ donationId: food.id })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create request');
      }

      alert(`Request sent for ${food.title}`);
      await fetchData();
    } catch (error) {
      alert(error.message || 'Failed to request donation');
    }
  };

  const normalizedListings = useMemo(
    () =>
      availableDonations.map((donation) => ({
        id: donation._id,
        title: donation.title,
        description: `Expires on ${new Date(donation.expiry).toLocaleDateString()}`,
        quantity: donation.quantity,
        location: donation.location,
        donor: donation.donorId?.name || 'Donor',
        expiryTime: new Date(donation.expiry).toLocaleDateString(),
        status: donation.status
      })),
    [availableDonations]
  );

  const filteredListings = normalizedListings.filter((food) => {
    const matchesSearch = food.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      food.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const stats = useMemo(() => {
    const approved = myRequests.filter((item) => item.status === 'accepted').length;
    const pending = myRequests.filter((item) => item.status === 'pending').length;
    const meals = myRequests.reduce((total, item) => {
      const quantity = parseInt(item.donationId?.quantity, 10);
      return Number.isNaN(quantity) ? total : total + quantity;
    }, 0);

    return {
      totalRequests: myRequests.length,
      approvedRequests: approved,
      pendingRequests: pending,
      mealsReceived: meals
    };
  }, [myRequests]);

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1>Recipient Dashboard</h1>
        </div>

        <div className="dashboard-stats">
          <div className="stat-box">
            <div className="stat-value">{stats.totalRequests}</div>
            <div className="stat-label">Total Requests</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.approvedRequests}</div>
            <div className="stat-label">Approved</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.pendingRequests}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.mealsReceived}</div>
            <div className="stat-label">Meals Received</div>
          </div>
        </div>

        <div className="section-card">
          <h2>Browse Available Food</h2>

          <div className="filter-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search food items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {loading && <p>Loading data...</p>}
          </div>

          <div className="food-grid">
            {filteredListings.length === 0 ? (
              <p>No donations available right now.</p>
            ) : (
              filteredListings.map((food) => (
                <FoodCard
                  key={food.id}
                  food={food}
                  onRequest={handleRequest}
                  showRequestButton={true}
                />
              ))
            )}
          </div>
        </div>

        <div className="section-card">
          <h2>My Requests</h2>
          <div className="requests-table">
            <table>
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Quantity</th>
                  <th>Date</th>
                  <th>Donor</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {myRequests.length === 0 ? (
                  <tr>
                    <td colSpan="6">No requests yet.</td>
                  </tr>
                ) : (
                  myRequests.map((request) => (
                    <tr key={request._id}>
                      <td>{request.donationId?.title || '-'}</td>
                      <td>{request.donationId?.quantity || '-'}</td>
                      <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                      <td>{request.donationId?.donorId?.name || '-'}</td>
                      <td>
                        <span className={`status-badge status-${request.status}`}>
                          {request.status}
                        </span>
                      </td>
                      <td>
                        {request.status === 'accepted' && (
                          <button className="btn-small btn-primary">
                            Track
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipientDashboard;
