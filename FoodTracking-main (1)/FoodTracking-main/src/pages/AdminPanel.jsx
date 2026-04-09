import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './AdminPanel.css';

const API_BASE_URL = 'http://localhost:5000/api';

const AdminPanel = () => {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;

      try {
        const [usersResponse, donationsResponse, requestsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/donations`),
          fetch(`${API_BASE_URL}/requests`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        const usersData = await usersResponse.json();
        const donationsData = await donationsResponse.json();
        const requestsData = await requestsResponse.json();

        if (usersResponse.ok) setUsers(usersData);
        if (donationsResponse.ok) setDonations(donationsData);
        if (requestsResponse.ok) setRequests(requestsData);
      } catch (error) {
        console.error('Failed to load admin data', error);
      }
    };

    fetchData();
  }, [token]);

  const stats = useMemo(
    () => ({
      totalUsers: users.length,
      totalDonors: users.filter((user) => user.role === 'donor').length,
      totalRecipients: users.filter((user) => user.role === 'recipient').length,
      pendingVerifications: requests.filter((request) => request.status === 'pending').length
    }),
    [users, requests]
  );

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1>Admin Panel</h1>
        </div>

        <div className="dashboard-stats">
          <div className="stat-box">
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.totalDonors}</div>
            <div className="stat-label">Donors</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.totalRecipients}</div>
            <div className="stat-label">Recipients</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{stats.pendingVerifications}</div>
            <div className="stat-label">Pending Verifications</div>
          </div>
        </div>

        <div className="admin-tabs">
          <button
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Manage Users
          </button>
          <button
            className={`tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => setActiveTab('listings')}
          >
            Verify Listings
          </button>
          <button
            className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            Reports
          </button>
          <button
            className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            Requests
          </button>
        </div>

        <div className="section-card">
          {activeTab === 'users' && (
            <>
              <h2>User Management</h2>
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Join Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="6">No users found.</td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user._id}>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>
                            <span className="role-badge">{user.role}</span>
                          </td>
                          <td>
                            <span className="status-badge status-active">
                              active
                            </span>
                          </td>
                          <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                          <td>--</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'listings' && (
            <>
              <h2>All Donor Listings</h2>
              <div className="listings-grid">
                {donations.length === 0 ? (
                  <p>No donor listings found.</p>
                ) : (
                  donations.map((listing) => (
                    <div key={listing._id} className="listing-card">
                      <div className="listing-content">
                        <h3>{listing.title}</h3>
                        <p>Expires on {new Date(listing.expiry).toLocaleDateString()}</p>
                        <div className="listing-details">
                          <span>📦 {listing.quantity}</span>
                          <span>📍 {listing.location}</span>
                        </div>
                        <div className="listing-actions">Status: {listing.status}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === 'requests' && (
            <>
              <h2>All Recipient Requests</h2>
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th>Food Item</th>
                      <th>Recipient</th>
                      <th>Donor</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.length === 0 ? (
                      <tr>
                        <td colSpan="5">No requests found.</td>
                      </tr>
                    ) : (
                      requests.map((request) => (
                        <tr key={request._id}>
                          <td>{request.donationId?.title || '-'}</td>
                          <td>{request.recipientId?.name || '-'}</td>
                          <td>{request.donationId?.donorId?.name || '-'}</td>
                          <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                          <td>
                            <span className={`status-badge status-${request.status}`}>
                              {request.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'reports' && (
            <>
              <h2>System Reports</h2>
              <div className="reports-grid">
                <div className="report-card">
                  <h3>User Activity Report</h3>
                  <p>Track user engagement and activity patterns</p>
                  <button className="btn btn-primary">Generate Report</button>
                </div>
                <div className="report-card">
                  <h3>Donation Statistics</h3>
                  <p>Analyze donation trends and patterns</p>
                  <button className="btn btn-primary">Generate Report</button>
                </div>
                <div className="report-card">
                  <h3>Impact Analysis</h3>
                  <p>Measure the overall impact on food waste reduction</p>
                  <button className="btn btn-primary">Generate Report</button>
                </div>
                <div className="report-card">
                  <h3>Financial Overview</h3>
                  <p>Review platform operational metrics</p>
                  <button className="btn btn-primary">Generate Report</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
