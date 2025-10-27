import { Router, Request, Response } from 'express';
import * as authorService from '../services/authorService';

const router = Router();

// List all authors
router.get('/', (_req: Request, res: Response) => {
  res.json(authorService.getAllAuthors());
});

// Get author by ID
router.get('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const author = authorService.getAuthorById(id);
  if (!author) return res.status(404).json({ error: 'Author not found' });
  res.json(author);
});

// Create author
router.post('/', (req: Request, res: Response) => {
  const { name, bio } = req.body as { name?: string; bio?: string };
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const created = authorService.createAuthor({ name: name.trim(), bio });
  res.status(201).json(created);
});

// Update author
router.put('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, bio } = req.body as { name?: string; bio?: string };
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const updated = authorService.updateAuthor(id, { name: name.trim(), bio });
  if (!updated) return res.status(404).json({ error: 'Author not found' });
  res.json(updated);
});

// Delete author
router.delete('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const deleted = authorService.deleteAuthor(id);
  if (!deleted) return res.status(404).json({ error: 'Author not found' });
  res.status(204).send();
});

export default router;
