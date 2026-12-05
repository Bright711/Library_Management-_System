CREATE TABLE IF NOT EXISTS "users" (
  "id" UUID NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "email" VARCHAR(254) NOT NULL,
  "passwordHash" VARCHAR(255) NOT NULL,
  "role" VARCHAR(20) NOT NULL DEFAULT 'USER',
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "users_email_key" UNIQUE ("email"),
  CONSTRAINT "ck_users_role" CHECK ("role" IN ('USER', 'ADMIN'))
);

CREATE TABLE IF NOT EXISTS "books" (
  "id" UUID NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "author" VARCHAR(160) NOT NULL,
  "category" VARCHAR(100) NOT NULL DEFAULT 'General',
  "description" TEXT,
  "coverUrl" TEXT,
  "copies" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "books_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "books_copies_check" CHECK ("copies" >= 0)
);

CREATE TABLE IF NOT EXISTS "borrow_requests" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "bookId" UUID NOT NULL,
  "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "borrow_requests_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "borrow_requests_status_check"
    CHECK ("status" IN ('PENDING', 'APPROVED', 'REJECTED')),
  CONSTRAINT "borrow_requests_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
  CONSTRAINT "borrow_requests_bookId_fkey"
    FOREIGN KEY ("bookId") REFERENCES "books"("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "ix_borrow_requests_book_status"
  ON "borrow_requests" ("bookId", "status");
CREATE UNIQUE INDEX IF NOT EXISTS "uq_borrow_requests_user_active"
  ON "borrow_requests" ("userId", "bookId")
  WHERE "status" IN ('PENDING', 'APPROVED');

CREATE TABLE IF NOT EXISTS "bookings" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "space" VARCHAR(80) NOT NULL,
  "date" DATE NOT NULL,
  "timeSlot" VARCHAR(32) NOT NULL,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "bookings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_bookings_slot" UNIQUE ("space", "date", "timeSlot"),
  CONSTRAINT "bookings_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "reviews" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "bookId" UUID NOT NULL,
  "rating" INTEGER NOT NULL,
  "comment" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "reviews_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_reviews_user_book" UNIQUE ("userId", "bookId"),
  CONSTRAINT "reviews_rating_check" CHECK ("rating" BETWEEN 1 AND 5),
  CONSTRAINT "reviews_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
  CONSTRAINT "reviews_bookId_fkey"
    FOREIGN KEY ("bookId") REFERENCES "books"("id") ON DELETE CASCADE
);
