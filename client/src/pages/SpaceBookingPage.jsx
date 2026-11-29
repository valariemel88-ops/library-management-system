import { useEffect, useState } from 'react';
import axios from 'axios';

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);

  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingSpaces, setLoadingSpaces] = useState(true);

  const token = localStorage.getItem('token');
  const apiUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    async function fetchSpaces() {
      try {
        const response = await axios.get(`${apiUrl}/spaces`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setSpaces(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load library spaces.',
        );
      } finally {
        setLoadingSpaces(false);
      }
    }

    fetchSpaces();
  }, [apiUrl, token]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage('');
    setError('');

    if (formData.endTime <= formData.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setLoading(true);

    try {
      const bookingDate = new Date(
        `${formData.date}T00:00:00`,
      );

      const startDateTime = new Date(
        `${formData.date}T${formData.startTime}:00`,
      );

      const endDateTime = new Date(
        `${formData.date}T${formData.endTime}:00`,
      );

      await axios.post(
        `${apiUrl}/bookings`,
        {
          spaceId: Number(formData.spaceId),
          date: bookingDate.toISOString(),
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setMessage('Your booking request was submitted successfully!');

      setFormData({
        spaceId: '',
        date: '',
        startTime: '',
        endTime: '',
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Booking failed. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="space-booking-page">
      <header className="booking-header">
        <span className="page-eyebrow">LIBRARY FACILITIES</span>
        <h1>Book a Library Space</h1>
        <p>
          Find the right space for studying, research or group discussions.
        </p>
      </header>

      <section className="available-spaces">
        <h2>Our Spaces</h2>

        {loadingSpaces ? (
          <p className="loading-message">Loading available spaces...</p>
        ) : spaces.length === 0 ? (
          <p className="empty-message">
            No library spaces are currently available.
          </p>
        ) : (
          <div className="space-options">
            {spaces.map((space) => (
              <article className="space-option-card" key={space.id}>
                <span className="space-icon">📖</span>
                <h3>{space.name}</h3>
                <p>
                  {space.description || 'A comfortable library space.'}
                </p>
                <span className="space-capacity">
                  Capacity: {space.capacity} people
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      {!loadingSpaces && spaces.length > 0 && (
        <section className="booking-form-card">
          <h2>Make a Reservation</h2>
          <p className="booking-form-intro">
            Complete the details below to submit your booking request.
          </p>

          {message && (
            <p role="status" className="success-message">
              {message}
            </p>
          )}

          {error && (
            <p role="alert" className="error-message">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="booking-form">
            <div className="booking-field">
              <label htmlFor="spaceId">Select Space</label>
              <select
                id="spaceId"
                name="spaceId"
                value={formData.spaceId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a space</option>

                {spaces.map((space) => (
                  <option key={space.id} value={space.id}>
                    {space.name} — Capacity: {space.capacity}
                  </option>
                ))}
              </select>
            </div>

            <div className="booking-field">
              <label htmlFor="date">Booking Date</label>
              <input
                id="date"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                min={new Date().toLocaleDateString('en-CA')}
                required
              />
            </div>

            <div className="booking-time-fields">
              <div className="booking-field">
                <label htmlFor="startTime">Start Time</label>
                <input
                  id="startTime"
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="booking-field">
                <label htmlFor="endTime">End Time</label>
                <input
                  id="endTime"
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="primary-button booking-submit"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Booking Request'}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}

export default SpaceBookingPage;