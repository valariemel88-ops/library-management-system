import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useReadingList } from '../context/ReadingListContext';

function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleBorrowRequest() {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in before requesting to borrow books.');
      return;
    }

    if (readingList.length === 0) {
      return;
    }

    setLoading(true);
    setMessage('');
    setError('');

    const apiUrl = import.meta.env.VITE_API_URL;

    try {
      await Promise.all(
        readingList.map((book) =>
          axios.post(
            `${apiUrl}/borrow-requests`,
            { bookId: Number(book.id) },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          ),
        ),
      );

      setMessage(
        `Successfully submitted ${readingList.length} borrow request(s)!`,
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to submit borrow requests. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="reading-list-page">
      <header className="reading-list-header">
        <div>
          <span className="page-eyebrow">YOUR COLLECTION</span>
          <h1>My Reading List</h1>
          <p>
            Keep track of the books you love and want to read.
          </p>
        </div>

        <div className="reading-list-total">
          <strong>{readingList.length}</strong>
          <span>Saved Books</span>
        </div>
      </header>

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

      {readingList.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <h2>Your reading list is empty</h2>
          <p>
            Discover interesting books and save them here for later.
          </p>
          <Link to="/" className="primary-button">
            Explore the Library
          </Link>
        </div>
      ) : (
        <>
          <div className="reading-list-actions">
            <button
              type="button"
              onClick={handleBorrowRequest}
              disabled={loading}
              className="borrow-request-button"
            >
              {loading ? 'Submitting Requests...' : 'Request to Borrow'}
            </button>

            <button
              type="button"
              onClick={() => {
                clearList();
                setMessage('');
                setError('');
              }}
              className="clear-reading-list-button"
            >
              Clear Reading List
            </button>
          </div>

          <div className="book-grid">
            {readingList.map((book) => (
              <article className="book-card" key={book.id}>
                <div className="book-card-content">
                  <span className="book-genre">
                    {book.genre?.name || 'Uncategorized'}
                  </span>

                  <h3>{book.title}</h3>
                  <p>By {book.author}</p>

                  <div className="reading-book-actions">
                    <Link
                      to={`/books/${book.id}`}
                      className="book-details-link"
                    >
                      View Details →
                    </Link>

                    <button
                      type="button"
                      onClick={() => removeBook(book.id)}
                      className="remove-reading-list-button"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default ReadingListPage;