import { useEffect, useState } from 'react';
import api from '../../services/api';

const emptyBook = {
  title: '',
  author: '',
  category: '',
  description: '',
  coverUrl: '',
  copies: 1,
};

const AdminBooks = () => {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyBook);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/books')
      .then(({ data }) => setBooks(data))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Could not load books.'))
      .finally(() => setIsLoading(false));
  }, []);

  const openForm = (book = null) => {
    setError('');
    setEditingId(book?.id || null);
    setFormData(book ? {
      title: book.title,
      author: book.author,
      category: book.category || '',
      description: book.description || '',
      coverUrl: book.coverUrl || '',
      copies: book.copies,
    } : emptyBook);
    setFormOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    const payload = {
      ...formData,
      coverUrl: formData.coverUrl || undefined,
      copies: Number(formData.copies),
    };
    try {
      const { data } = editingId
        ? await api.patch(`/books/${editingId}`, payload)
        : await api.post('/books', payload);
      setBooks((current) => editingId
        ? current.map((book) => book.id === editingId ? data : book)
        : [data, ...current]);
      setFormOpen(false);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save this book.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    setError('');
    try {
      await api.delete(`/books/${id}`);
      setBooks((current) => current.filter((book) => book.id !== id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to delete book.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Manage Books</h1>
        <button onClick={() => openForm()} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition">
          + Add New Book
        </button>
      </div>

      {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}

      {formOpen && (
        <form onSubmit={handleSave} className="mb-8 grid gap-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:grid-cols-2">
          <h2 className="text-xl font-bold sm:col-span-2">{editingId ? 'Edit Book' : 'Add Book'}</h2>
          <input required maxLength="200" placeholder="Title" value={formData.title} onChange={(event) => setFormData({ ...formData, title: event.target.value })} className="rounded-lg border border-gray-300 px-3 py-2" />
          <input required maxLength="160" placeholder="Author" value={formData.author} onChange={(event) => setFormData({ ...formData, author: event.target.value })} className="rounded-lg border border-gray-300 px-3 py-2" />
          <input maxLength="100" placeholder="Category" value={formData.category} onChange={(event) => setFormData({ ...formData, category: event.target.value })} className="rounded-lg border border-gray-300 px-3 py-2" />
          <input type="number" min="0" max="100000" required placeholder="Copies" value={formData.copies} onChange={(event) => setFormData({ ...formData, copies: event.target.value })} className="rounded-lg border border-gray-300 px-3 py-2" />
          <input type="url" maxLength="2048" placeholder="Cover image URL" value={formData.coverUrl} onChange={(event) => setFormData({ ...formData, coverUrl: event.target.value })} className="rounded-lg border border-gray-300 px-3 py-2 sm:col-span-2" />
          <textarea maxLength="10000" placeholder="Description" value={formData.description} onChange={(event) => setFormData({ ...formData, description: event.target.value })} className="rounded-lg border border-gray-300 px-3 py-2 sm:col-span-2" rows="3" />
          <div className="flex gap-3 sm:col-span-2">
            <button disabled={isSaving} className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white disabled:opacity-50">{isSaving ? 'Saving...' : 'Save Book'}</button>
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg bg-gray-100 px-4 py-2 font-medium text-gray-700">Cancel</button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div></div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Title</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Author</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Copies</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {books.map((book) => (
                <tr key={book.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{book.title}</td>
                  <td className="px-6 py-4 text-gray-600">{book.author}</td>
                  <td className="px-6 py-4 text-gray-600">{book.availableCopies} available / {book.copies} total</td>
                  <td className="space-x-2 px-6 py-4 text-right">
                    <button onClick={() => openForm(book)} className="rounded bg-blue-50 px-3 py-1 text-sm text-blue-600 hover:bg-blue-100">Edit</button>
                    <button onClick={() => handleDelete(book.id)} className="rounded bg-red-50 px-3 py-1 text-sm text-red-600 hover:bg-red-100">Delete</button>
                  </td>
                </tr>
              ))}
              {!books.length && <tr><td className="px-6 py-8 text-center text-gray-500" colSpan="4">No books in the catalog.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminBooks;
