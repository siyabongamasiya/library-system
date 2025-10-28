import { Book } from "../models/book";
import { getAuthorById } from "./authorController";

let books: Book[] = [
  {
    id: 1,
    title: "Harry Potter and the Philosopher's Stone",
    year: 1997,
    authorId: 1,
    isbn: "9780747532699",
  },
  {
    id: 2,
    title: "A Game of Thrones",
    year: 1996,
    authorId: 2,
    isbn: "9780553103540",
  },
];

let currentId = books.length > 0 ? Math.max(...books.map((b) => b.id)) : 0;

export const list = (): Book[] => books;

export const getById = (id: number): Book | undefined =>
  books.find((b) => b.id === id);

export const listByAuthor = (authorId: number): Book[] =>
  books.filter((b) => b.authorId === authorId);

export const existsDuplicateForAuthor = (
  authorId: number,
  title: string,
  excludeId?: number
): boolean => {
  const t = title.trim().toLowerCase();
  return books.some(
    (b) =>
      b.authorId === authorId &&
      b.title.trim().toLowerCase() === t &&
      (excludeId ? b.id !== excludeId : true)
  );
};

export const create = (data: Omit<Book, "id">): Book | null => {
  if (!getAuthorById(data.authorId)) return null; 
  const newBook: Book = { id: ++currentId, ...data };
  books.push(newBook);
  return newBook;
};

export const update = (
  id: number,
  data: Partial<Omit<Book, "id">>
): Book | null => {
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  if (data.authorId !== undefined && !getAuthorById(data.authorId)) return null; // invalid FK
  books[idx] = { ...books[idx], ...data };
  return books[idx];
};

export const remove = (id: number): boolean => {
  const before = books.length;
  books = books.filter((b) => b.id !== id);
  return books.length < before;
};
