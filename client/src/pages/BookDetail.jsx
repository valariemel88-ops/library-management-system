import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    async function fetchBook() {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books/${id}`,
        );

        if (isActive) {
          setBook(response.data);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.message ||
              'Unable to load book details.',
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchBook();

    return () => {
      isActive = false;
    };
  }, [id]);

  if (loading) {
    return <p className="loading-message">Loading book details...</p>;
  }

  if (error) {
    return (
      <main className="book-detail-page">
        <p className="error-message">{error}</p>
        <Link to="/">Back to catalog</Link>
      </main>
    );
  }

  if (!book) {
    return <p>Book not found.</p>;
  }

  return (
    <main className="book-detail-page">
      <Link to="/" className="back-link">
        ← Back to catalog
      </Link>

      <article className="book-detail-card">
        <span className="book-genre">
          {book.genre?.name || 'Uncategorized'}
        </span>

        <h1>{book.title}</h1>

        <h2>By {book.author}</h2>

        <div className="book-information">
          <p><strong>ISBN:</strong> {book.isbn}</p>

          <p>
            <strong>Published Year:</strong>{' '}
            {book.publishedYear || 'Unknown'}
          </p>

          <p>
            <strong>Total Copies:</strong> {book.totalCopies}
          </p>

          <p>
            <strong>Available Copies:</strong>{' '}
            {book.availableCopies ?? book.totalCopies}
          </p>

          {book.description && (
            <p>
              <strong>Description:</strong> {book.description}
            </p>
          )}
        </div>
      </article>
    </main>
  );
}

export default BookDetail;