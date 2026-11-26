import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  return (
    <main className="reading-list-page">
      <header>
        <h1>My Reading List</h1>
        <p>{readingList.length} book(s) saved</p>
      </header>

      {readingList.length === 0 ? (
        <div className="empty-state">
          <p>Your reading list is empty.</p>
          <Link to="/">Explore the library</Link>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={clearList}
            className="clear-reading-list-button"
          >
            Clear Reading List
          </button>

          <div className="book-grid">
            {readingList.map((book) => (
              <article className="book-card" key={book.id}>
                <div className="book-card-content">
                  <span className="book-genre">
                    {book.genre?.name || 'Uncategorized'}
                  </span>

                  <h3>{book.title}</h3>
                  <p>By {book.author}</p>

                  <Link
                    to={`/books/${book.id}`}
                    className="book-details-link"
                  >
                    View Details
                  </Link>

                  <button
                    type="button"
                    onClick={() => removeBook(book.id)}
                    className="remove-reading-list-button"
                  >
                    Remove
                  </button>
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