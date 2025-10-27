import { Author } from '../models/author';

let authors: Author[] = [
  { id: 1, name: 'J.K. Rowling', bio: 'Author of Harry Potter series' },
  { id: 2, name: 'George R.R. Martin', bio: 'Author of A Song of Ice and Fire' },
];

let currentId = authors.length > 0 ? Math.max(...authors.map(a => a.id)) : 0;

export const getAllAuthors = (): Author[] => authors;

export const getAuthorById = (id: number): Author | undefined =>
  authors.find(a => a.id === id);

export const createAuthor = (data: Omit<Author, 'id'>): Author => {
  const newAuthor: Author = { id: ++currentId, ...data };
  authors.push(newAuthor);
  return newAuthor;
};

export const updateAuthor = (id: number, data: Partial<Omit<Author, 'id'>>): Author | null => {
  const idx = authors.findIndex(a => a.id === id);
  if (idx === -1) return null;
  authors[idx] = { ...authors[idx], ...data };
  return authors[idx];
};

export const deleteAuthor = (id: number): boolean => {
  const before = authors.length;
  authors = authors.filter(a => a.id !== id);
  return authors.length < before;
};
