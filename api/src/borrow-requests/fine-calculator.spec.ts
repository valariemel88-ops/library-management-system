import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('should return 0 when a book is returned on time', () => {
    const dueDate = new Date('2026-01-10');
    const returnDate = new Date('2026-01-10');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('should calculate a fine of 30 for three overdue days', () => {
    const dueDate = new Date('2026-01-10');
    const returnDate = new Date('2026-01-13');

    expect(calculateFine(dueDate, returnDate)).toBe(30);
  });
});