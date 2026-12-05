import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { hash } from 'bcryptjs';
import { PrismaService } from './prisma.service';
import { UserRole } from '../users/user-role';

const sampleBooks = [
  ['The Great Gatsby', 'F. Scott Fitzgerald', 'Classic', 3, '9780743273565'],
  ['1984', 'George Orwell', 'Dystopian', 4, '9780451524935'],
  ['To Kill a Mockingbird', 'Harper Lee', 'Classic', 5, '9780061120084'],
  ['Pride and Prejudice', 'Jane Austen', 'Romance', 2, '9780141439518'],
  ['The Hobbit', 'J.R.R. Tolkien', 'Fantasy', 4, '9780547928227'],
  ['Harry Potter', 'J.K. Rowling', 'Fantasy', 3, '9780590353427'],
  ['Dune', 'Frank Herbert', 'Sci-Fi', 6, '9780441172719'],
  ['The Alchemist', 'Paulo Coelho', 'Fiction', 3, '9780062315007'],
];

async function seed() {
  const prisma = new PrismaService(
    new ConfigService({
      DATABASE_URL: process.env.DATABASE_URL,
      DATABASE_SSL: process.env.DATABASE_SSL,
    }),
  );
  await prisma.$connect();
  try {
    if ((await prisma.book.count()) === 0) {
      await prisma.book.createMany({
        data: sampleBooks.map(([title, author, category, copies, isbn]) => ({
          id: randomUUID(),
          title: String(title),
          author: String(author),
          category: String(category),
          copies: Number(copies),
          coverUrl: `https://covers.openlibrary.org/b/isbn/${String(isbn)}-L.jpg`,
        })),
      });
    }

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!!email !== !!password) {
      throw new Error(
        'Set both ADMIN_EMAIL and ADMIN_PASSWORD to seed an admin.',
      );
    }
    if (email && password) {
      await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          id: randomUUID(),
          name: 'Library Administrator',
          email,
          passwordHash: await hash(password, 12),
          role: UserRole.ADMIN,
        },
      });
    }
  } finally {
    await prisma.$disconnect();
  }
}

void seed().catch((error: unknown) => {
  console.error('Database seeding failed.', error);
  process.exitCode = 1;
});
