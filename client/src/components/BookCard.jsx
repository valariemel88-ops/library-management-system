import { Link } from 'react-router-dom';

function BookCard({ book }) {
  return (
    <article className="book-card">
      <div className="book-card-content">
        <span className="book-genre">
          {book.genre?.name || 'Uncategorized'}
        </span>

        <h3>{book.title}</h3>

        <p>By {book.author}</p>

        <p>
          Published: {book.publishedYear || 'Unknown'}
        </p>

        <p>
          Available copies: {book.availableCopies ?? book.totalCopies}
        </p>

        <Link to={`/books/${book.id}`} className="book-details-link">
          View Details
        </Link>
      </div>
    </article>
  );
}

export default BookCard;