import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';

function HomePage() {
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');

  const handleSearch = useCallback((searchTerm) => {
    setSearch(searchTerm);
  }, []);

  useEffect(() => {
    async function fetchGenres() {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/genres`,
        );

        setGenres(response.data);
      } catch (error) {
        console.error('Failed to load genres:', error);
        setGenreError('Unable to load genres.');
      }
    }

    fetchGenres();
  }, []);

  return (
    <main className="home-page">
      <header className="catalog-header">
        <h1>Library Catalog</h1>
        <p>Discover your next great read.</p>
      </header>

      <section className="catalog-controls">
        <SearchBar onSearch={handleSearch} />

        <GenreFilter
          genres={genres}
          selectedGenre={selectedGenre}
          onGenreChange={setSelectedGenre}
        />
      </section>

      {genreError && (
        <p className="error-message">{genreError}</p>
      )}

      <BookGrid search={search} genreId={selectedGenre} />
    </main>
  );
}

export default HomePage;