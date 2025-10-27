import express, { Request, Response } from 'express';
import authorsRouter from './routes/authors';
import { logger } from './middleware/logger';

const app = express();
const PORT = process.env.PORT || 3000;

// Core middleware
app.use(express.json());
app.use(logger);

// Health/root
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Welcome to the Library API' });
});

// Routes
app.use('/authors', authorsRouter);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;
