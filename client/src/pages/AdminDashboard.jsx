import { useEffect, useState } from 'react';
import axios from 'axios';

function AdminDashboard() {
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const apiUrl = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem('token');

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [borrowResponse, bookingResponse] = await Promise.all([
          axios.get(`${apiUrl}/admin/borrow-requests`, { headers }),
          axios.get(`${apiUrl}/admin/bookings`, { headers }),
        ]);

        setBorrowRequests(borrowResponse.data);
        setBookings(bookingResponse.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load dashboard information.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [apiUrl, token]);

  async function updateBorrowStatus(id, status) {
    setError('');
    setMessage('');

    try {
      const response = await axios.patch(
        `${apiUrl}/borrow-requests/${id}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setBorrowRequests((previous) =>
        previous.map((request) =>
          request.id === id ? response.data : request,
        ),
      );

      setMessage('Borrow request updated successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to update borrow request.',
      );
    }
  }

  if (loading) {
    return <main className="admin-page">Loading dashboard...</main>;
  }

  return (
    <main className="admin-page">
      <header>
        <span className="page-eyebrow">LIBRARY MANAGEMENT</span>
        <h1>Librarian Dashboard</h1>
        <p>Manage borrowing requests and library space reservations.</p>
      </header>

      {message && (
        <p role="status" className="success-message">{message}</p>
      )}

      {error && (
        <p role="alert" className="error-message">{error}</p>
      )}

      <section>
        <h2>Overview</h2>

        <div className="dashboard-stats">
          <article className="space-option-card">
            <h3>{borrowRequests.length}</h3>
            <p>Total Borrow Requests</p>
          </article>

          <article className="space-option-card">
            <h3>
              {borrowRequests.filter(
                (item) => item.status === 'REQUESTED',
              ).length}
            </h3>
            <p>Pending Requests</p>
          </article>

          <article className="space-option-card">
            <h3>{bookings.length}</h3>
            <p>Space Bookings</p>
          </article>
        </div>
      </section>

      <section>
        <h2>Borrow Requests</h2>

        {borrowRequests.length === 0 ? (
          <p>No borrow requests found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Patron</th>
                <th>Request Date</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {borrowRequests.map((request) => (
                <tr key={request.id}>
                  <td>
                    <strong>{request.bookTitle}</strong>
                    <br />
                    {request.bookAuthor}
                  </td>
                  <td>
                    {request.user?.name || 'Unknown'}
                    <br />
                    {request.user?.email}
                  </td>
                  <td>
                    {new Date(request.requestDate).toLocaleDateString()}
                  </td>
                  <td>
                    <span className={`status-badge ${request.status.toLowerCase()}`}>
                      {request.status}
                    </span>
                  </td>
                  <td>
                    <select
                      value={request.status}
                      onChange={(event) =>
                        updateBorrowStatus(request.id, event.target.value)
                      }
                    >
                      <option value="REQUESTED">Requested</option>
                      <option value="APPROVED">Approved</option>
                      <option value="BORROWED">Borrowed</option>
                      <option value="RETURNED">Returned</option>
                      <option value="OVERDUE">Overdue</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section style={{ marginTop: '45px' }}>
        <h2>Space Bookings</h2>

        {bookings.length === 0 ? (
          <p>No space bookings found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Patron</th>
                <th>Space</th>
                <th>Date</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    {booking.user?.name}
                    <br />
                    {booking.user?.email}
                  </td>
                  <td>{booking.space?.name}</td>
                  <td>
                    {new Date(booking.date).toLocaleDateString()}
                  </td>
                  <td>
                    {new Date(booking.startTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td>
                    {new Date(booking.endTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td>
                    <span className={`status-badge ${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;