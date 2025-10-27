import { Router, Request, Response, NextFunction } from 'express';
import * as authorService from '../services/authorService';
import * as bookService from '../services/bookService';
import { badRequest, notFound } from '../utils/errors';

const router = Router();

// List all authors
router.get('/', (_req: Request, res: Response) => {
  res.json(authorService.getAllAuthors());
});

// Get author by ID
router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const author = authorService.getAuthorById(id);
  if (!author) return next(notFound('Author not found'));
  res.json(author);
});

// Create author
router.post('/', (req: Request, res: Response, next: NextFunction) => {
  const { name, bio } = req.body as { name?: string; bio?: string };
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return next(badRequest('Name is required'));
  }
  const created = authorService.createAuthor({ name: name.trim(), bio });
  res.status(201).json(created);
});

// Update author
router.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const { name, bio } = req.body as { name?: string; bio?: string };
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return next(badRequest('Name is required'));
  }
  const updated = authorService.updateAuthor(id, { name: name.trim(), bio });
  if (!updated) return next(notFound('Author not found'));
  res.json(updated);
});

// Delete author
router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const deleted = authorService.deleteAuthor(id);
  if (!deleted) return next(notFound('Author not found'));
  res.status(204).send();
});

// List books by an author
router.get('/:id/books', (req: Request, res: Response, next: NextFunction) => {
  const authorId = Number(req.params.id);
  const author = authorService.getAuthorById(authorId);
  if (!author) return next(notFound('Author not found'));
  const books = bookService.listByAuthor(authorId);
  res.json(books);
});

export default router;
