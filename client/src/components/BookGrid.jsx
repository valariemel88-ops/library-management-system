import { useEffect, useState } from 'react';
import axios from 'axios';
import BookCard from './BookCard';

function BookGrid({ search, genreId }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    async function fetchBooks() {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books`,
          {
            params: {
              search: search || undefined,
              genreId: genreId || undefined,
            },
          },
        );

        if (isActive) {
          setBooks(response.data.data || []);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.message ||
              'Unable to load books. Please try again.',
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => {
      isActive = false;
    };
  }, [search, genreId]);

  if (loading) {
    return <p className="loading-message">Loading books...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (books.length === 0) {
    return <p className="empty-message">No books found.</p>;
  }

  return (
    <section className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  );
}

export default BookGrid;