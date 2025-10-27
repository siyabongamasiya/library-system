export interface Book {
  id: number;
  title: string;
  year?: number;
  authorId: number; // foreign key to Author.id
  isbn?: string;
}
