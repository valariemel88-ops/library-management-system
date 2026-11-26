import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { readingList, addBook } = useReadingList();

  const isAdded = readingList.some(
    (item) => item.id === book.id,
  );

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

        <button
          type="button"
          onClick={() => addBook(book)}
          disabled={isAdded}
          className="add-reading-list-button"
        >
          {isAdded ? 'Added to Reading List' : 'Add to Reading List'}
        </button>
      </div>
    </article>
  );
}

export default BookCard;