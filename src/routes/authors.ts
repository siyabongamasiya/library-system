import { Router, Request, Response, NextFunction } from "express";
import * as authorService from "../controllers/authorController";
import * as bookService from "../controllers/bookService";
import { badRequest, notFound } from "../utils/errors";
import {
  parseIntParam,
  parsePagination,
  paginate,
  parseSort,
} from "../utils/query";

const router = Router();

// List all authors
router.get("/", (_req: Request, res: Response) => {
  res.json(authorService.getAllAuthors());
});

// Get author by ID
router.get("/:id", (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const author = authorService.getAuthorById(id);
  if (!author) return next(notFound("Author not found"));
  res.json(author);
});

// Create author
router.post("/", (req: Request, res: Response, next: NextFunction) => {
  const { name, bio } = req.body as { name?: string; bio?: string };
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return next(badRequest("Name is required"));
  }
  const created = authorService.createAuthor({ name: name.trim(), bio });
  res.status(201).json(created);
});

// Update author
router.put("/:id", (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const { name, bio } = req.body as { name?: string; bio?: string };
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return next(badRequest("Name is required"));
  }
  const updated = authorService.updateAuthor(id, { name: name.trim(), bio });
  if (!updated) return next(notFound("Author not found"));
  res.json(updated);
});

// Delete author
router.delete("/:id", (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const deleted = authorService.deleteAuthor(id);
  if (!deleted) return next(notFound("Author not found"));
  res.status(204).send();
});

// List books by an author with filters/sort/pagination
router.get("/:id/books", (req: Request, res: Response, next: NextFunction) => {
  const authorId = Number(req.params.id);
  const author = authorService.getAuthorById(authorId);
  if (!author) return next(notFound("Author not found"));

  const qp = req.query as Record<string, unknown>;
  const all = bookService.listByAuthor(authorId);

  const rawText =
    typeof qp.title === "string"
      ? qp.title
      : typeof qp.q === "string"
      ? qp.q
      : undefined;
  const text: string | undefined = rawText ? String(rawText) : undefined;
  const yearEq = parseIntParam(qp.year);
  const yMin = parseIntParam(qp.yearMin);
  const yMax = parseIntParam(qp.yearMax);

  let filtered = all.filter((b) => {
    if (text && !b.title.toLowerCase().includes(text.toLowerCase()))
      return false;
    if (yearEq !== undefined && b.year !== yearEq) return false;
    if (yMin !== undefined && (b.year ?? Number.MIN_SAFE_INTEGER) < yMin)
      return false;
    if (yMax !== undefined && (b.year ?? Number.MAX_SAFE_INTEGER) > yMax)
      return false;
    return true;
  });

  const { by, order } = parseSort(qp.sortBy, qp.sortOrder, [
    "id",
    "title",
    "year",
  ]);
  filtered = filtered.sort((a, b) => {
    const va = (a as Record<string, any>)[by] ?? "";
    const vb = (b as Record<string, any>)[by] ?? "";
    if (va < vb) return order === "asc" ? -1 : 1;
    if (va > vb) return order === "asc" ? 1 : -1;
    return 0;
  });

  const p = parsePagination(qp.page, qp.pageSize);
  const result = paginate(filtered, p);
  res.json(result);
});

export default router;
