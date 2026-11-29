import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

const ReadingListContext = createContext(null);

function getAccountKey() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    return user?.id ? `readingList_${user.id}` : 'readingList_guest';
  } catch {
    return 'readingList_guest';
  }
}

function getInitialState(accountKey) {
  try {
    const savedList = localStorage.getItem(accountKey);
    return savedList ? JSON.parse(savedList) : [];
  } catch {
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const [accountKey, setAccountKey] = useState(getAccountKey);
  const [readingList, setReadingList] = useState(
    () => getInitialState(accountKey),
  );

  useEffect(() => {
    function handleAccountChange() {
      const newAccountKey = getAccountKey();

      setAccountKey(newAccountKey);
      setReadingList(getInitialState(newAccountKey));
    }

    window.addEventListener(
      'readingListAccountChanged',
      handleAccountChange,
    );

    return () => {
      window.removeEventListener(
        'readingListAccountChanged',
        handleAccountChange,
      );
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(
      accountKey,
      JSON.stringify(readingList),
    );
  }, [accountKey, readingList]);

  function addBook(book) {
    setReadingList((previous) => {
      const alreadyExists = previous.some(
        (item) => item.id === book.id,
      );

      if (alreadyExists) {
        return previous;
      }

      return [...previous, book];
    });
  }

  function removeBook(bookId) {
    setReadingList((previous) =>
      previous.filter((book) => book.id !== bookId),
    );
  }

  function clearList() {
    setReadingList([]);
  }

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        addBook,
        removeBook,
        clearList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      'useReadingList must be used within ReadingListProvider',
    );
  }

  return context;
}