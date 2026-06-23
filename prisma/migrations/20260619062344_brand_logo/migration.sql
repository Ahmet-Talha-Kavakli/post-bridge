-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Brand" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "handle" TEXT,
    "tagline" TEXT,
    "colors" TEXT NOT NULL DEFAULT '[]',
    "voice" TEXT NOT NULL DEFAULT '{}',
    "logoUrl" TEXT,
    "fonts" TEXT NOT NULL DEFAULT '{}',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Brand_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Brand" ("colors", "createdAt", "handle", "id", "name", "tagline", "userId", "voice") SELECT "colors", "createdAt", "handle", "id", "name", "tagline", "userId", "voice" FROM "Brand";
DROP TABLE "Brand";
ALTER TABLE "new_Brand" RENAME TO "Brand";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
