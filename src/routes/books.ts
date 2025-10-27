import { Router, Request, Response, NextFunction } from 'express';
import * as bookService from '../services/bookService';
import * as authorService from '../services/authorService';
import { conflict, notFound } from '../utils/errors';
import { validateBookPayloadForCreate, validateBookPayloadForUpdate } from '../middleware/validate';

const router = Router();

// List all books
router.get('/', (_req: Request, res: Response) => {
  res.json(bookService.list());
});

// Get book by ID
router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const book = bookService.getById(id);
  if (!book) return next(notFound('Book not found'));
  res.json(book);
});

// Create new book
router.post('/', validateBookPayloadForCreate, (req: Request, res: Response, next: NextFunction) => {
  const { title, year, authorId, isbn } = req.body as { title: string; year?: number; authorId: number; isbn?: string };
  if (!authorService.getAuthorById(authorId)) return next(notFound('Author not found'));
  if (bookService.existsDuplicateForAuthor(authorId, title)) return next(conflict('Duplicate book title for this author'));
  const created = bookService.create({ title, year, authorId, isbn });
  if (!created) return next(notFound('Author not found'));
  res.status(201).json(created);
});

// Update book
router.put('/:id', validateBookPayloadForUpdate, (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const { title, year, authorId, isbn } = req.body as { title?: string; year?: number; authorId?: number; isbn?: string };

  // Check author existence if authorId is changing
  if (authorId !== undefined && !authorService.getAuthorById(authorId)) return next(notFound('Author not found'));

  // Conflict: duplicate title for same author
  const existing = bookService.getById(id);
  if (!existing) return next(notFound('Book not found'));
  const finalAuthorId = authorId ?? existing.authorId;
  const finalTitle = title ?? existing.title;
  if (bookService.existsDuplicateForAuthor(finalAuthorId, finalTitle, id)) return next(conflict('Duplicate book title for this author'));

  const updated = bookService.update(id, { title, year, authorId, isbn });
  if (!updated) return next(notFound('Book not found'));
  res.json(updated);
});

// Delete book
router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const ok = bookService.remove(id);
  if (!ok) return next(notFound('Book not found'));
  res.status(204).send();
});

export default router;
