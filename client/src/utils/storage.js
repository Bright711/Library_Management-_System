export const readStoredJson = (key, fallback) => {
  const value = localStorage.getItem(key);
  if (value === null) return fallback;

  try {
    return JSON.parse(value);
  } catch (error) {
    console.error(`Invalid JSON in localStorage key "${key}".`, error);
    localStorage.removeItem(key);
    return fallback;
  }
};
