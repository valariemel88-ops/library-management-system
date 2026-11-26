import { useState } from 'react';

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (formData.endTime <= formData.startTime) {
      setMessage('End time must be later than start time.');
      return;
    }

    setMessage(
      'Booking details captured successfully. Booking submission will be connected to the backend.',
    );
  }

  return (
    <main className="space-booking-page">
      <h1>Book a Library Space</h1>
      <p>Select a space and choose your preferred booking time.</p>

      <form onSubmit={handleSubmit} className="auth-form">
        <label htmlFor="spaceId">Select Space</label>
        <select
          id="spaceId"
          name="spaceId"
          value={formData.spaceId}
          onChange={handleChange}
          required
        >
          <option value="">Choose a space</option>
          <option value="study-room">Study Room</option>
          <option value="computer-lab">Computer Lab</option>
          <option value="discussion-room">Discussion Room</option>
        </select>

        <label htmlFor="date">Booking Date</label>
        <input
          id="date"
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          min={new Date().toISOString().split('T')[0]}
          required
        />

        <label htmlFor="startTime">Start Time</label>
        <input
          id="startTime"
          type="time"
          name="startTime"
          value={formData.startTime}
          onChange={handleChange}
          required
        />

        <label htmlFor="endTime">End Time</label>
        <input
          id="endTime"
          type="time"
          name="endTime"
          value={formData.endTime}
          onChange={handleChange}
          required
        />

        {message && <p role="status">{message}</p>}

        <button type="submit">Submit Booking</button>
      </form>
    </main>
  );
}

export default SpaceBookingPage;