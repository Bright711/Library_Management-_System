import { createContext, useState, useContext, useEffect } from 'react';
import { readStoredJson } from '../utils/storage';

const ReadingListContext = createContext();

export const ReadingListProvider = ({ children }) => {
  // Load the saved list from localStorage when the app starts
  const [readingList, setReadingList] = useState(() => {
    const saved = readStoredJson('readingList', []);
    return Array.isArray(saved) ? saved : [];
  });

  // Save the list to localStorage every time it changes
  useEffect(() => {
    localStorage.setItem('readingList', JSON.stringify(readingList));
  }, [readingList]);

  const addToReadingList = (book) => {
    setReadingList((prev) => {
      // Prevent duplicates
      if (prev.find((b) => b.id === book.id)) return prev;
      return [...prev, book];
    });
  };

  const removeFromReadingList = (bookId) => {
    setReadingList((prev) => prev.filter((b) => b.id !== bookId));
  };

  return (
    <ReadingListContext.Provider
      value={{ readingList, addToReadingList, removeFromReadingList }}
    >
      {children}
    </ReadingListContext.Provider>
  );
};

// Custom hook so other components can use the context easily
export const useReadingList = () => useContext(ReadingListContext);