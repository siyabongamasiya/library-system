import { Router, Request, Response, NextFunction } from "express";
import * as bookService from "../controllers/bookController";
import * as authorService from "../controllers/authorController";
import { conflict, notFound } from "../utils/errors";
import {
  validateBookPayloadForCreate,
  validateBookPayloadForUpdate,
} from "../middleware/validate";
import {
  parseIntParam,
  parsePagination,
  paginate,
  parseSort,
} from "../utils/query";

const router = Router();

// List all books
router.get("/", (req: Request, res: Response) => {
  const qp = req.query as Record<string, unknown>;
  const all = bookService.list();

  // Filtering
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

  // Filter by author name (substring)
  if (typeof qp.author === "string" && qp.author.trim() !== "") {
    const term = qp.author.toLowerCase();
    const authors = authorService
      .getAllAuthors()
      .filter((a) => a.name.toLowerCase().includes(term))
      .map((a) => a.id);
    filtered = filtered.filter((b) => authors.includes(b.authorId));
  }

  // Sorting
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

  // Pagination
  const p = parsePagination(qp.page, qp.pageSize);
  const result = paginate(filtered, p);
  res.json(result);
});

// Get book by ID
router.get("/:id", (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const book = bookService.getById(id);
  if (!book) return next(notFound("Book not found"));
  res.json(book);
});

// Create new book
router.post(
  "/",
  validateBookPayloadForCreate,
  (req: Request, res: Response, next: NextFunction) => {
    const { title, year, authorId, isbn } = req.body as {
      title: string;
      year?: number;
      authorId: number;
      isbn?: string;
    };
    if (!authorService.getAuthorById(authorId))
      return next(notFound("Author not found"));
    if (bookService.existsDuplicateForAuthor(authorId, title))
      return next(conflict("Duplicate book title for this author"));
    const created = bookService.create({ title, year, authorId, isbn });
    if (!created) return next(notFound("Author not found"));
    res.status(201).json(created);
  }
);

// Update book
router.put(
  "/:id",
  validateBookPayloadForUpdate,
  (req: Request, res: Response, next: NextFunction) => {
    const id = Number(req.params.id);
    const { title, year, authorId, isbn } = req.body as {
      title?: string;
      year?: number;
      authorId?: number;
      isbn?: string;
    };

    // Check author existence if authorId is changing
    if (authorId !== undefined && !authorService.getAuthorById(authorId))
      return next(notFound("Author not found"));

    // Conflict: duplicate title for same author
    const existing = bookService.getById(id);
    if (!existing) return next(notFound("Book not found"));
    const finalAuthorId = authorId ?? existing.authorId;
    const finalTitle = title ?? existing.title;
    if (bookService.existsDuplicateForAuthor(finalAuthorId, finalTitle, id))
      return next(conflict("Duplicate book title for this author"));

    const updated = bookService.update(id, { title, year, authorId, isbn });
    if (!updated) return next(notFound("Book not found"));
    res.json(updated);
  }
);

// Delete book
router.delete("/:id", (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const ok = bookService.remove(id);
  if (!ok) return next(notFound("Book not found"));
  res.status(204).send();
});

export default router;
