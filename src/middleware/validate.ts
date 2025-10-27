import { Request, Response, NextFunction } from 'express';
import { badRequest } from '../utils/errors';

export const validateAuthorPayload = (req: Request, _res: Response, next: NextFunction) => {
  const { name, bio } = req.body as { name?: unknown; bio?: unknown };
  if (typeof name !== 'string' || name.trim().length === 0) return next(badRequest('Name is required'));
  if (bio !== undefined && typeof bio !== 'string') return next(badRequest('Bio must be a string'));
  req.body.name = name.trim();
  next();
};

export const validateBookPayloadForCreate = (req: Request, _res: Response, next: NextFunction) => {
  const { title, year, authorId, isbn } = req.body as { title?: unknown; year?: unknown; authorId?: unknown; isbn?: unknown };
  if (typeof title !== 'string' || title.trim().length === 0) return next(badRequest('Title is required'));
  if (authorId === undefined || typeof authorId !== 'number' || !Number.isInteger(authorId) || authorId <= 0) return next(badRequest('authorId must be a positive integer'));
  if (year !== undefined && (typeof year !== 'number' || !Number.isInteger(year))) return next(badRequest('year must be an integer'));
  if (isbn !== undefined && typeof isbn !== 'string') return next(badRequest('isbn must be a string'));
  req.body.title = title.trim();
  next();
};

export const validateBookPayloadForUpdate = (req: Request, _res: Response, next: NextFunction) => {
  const { title, year, authorId, isbn } = req.body as { title?: unknown; year?: unknown; authorId?: unknown; isbn?: unknown };
  if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) return next(badRequest('title, if provided, must be non-empty string'));
  if (authorId !== undefined && (typeof authorId !== 'number' || !Number.isInteger(authorId) || authorId <= 0)) return next(badRequest('authorId, if provided, must be a positive integer'));
  if (year !== undefined && (typeof year !== 'number' || !Number.isInteger(year))) return next(badRequest('year, if provided, must be an integer'));
  if (isbn !== undefined && typeof isbn !== 'string') return next(badRequest('isbn, if provided, must be a string'));
  if (typeof title === 'string') req.body.title = title.trim();
  next();
};
