-- CreateTable
CREATE TABLE "Order" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "queueNumber" INTEGER NOT NULL,
    "ticketLabel" TEXT NOT NULL,
    "items" TEXT NOT NULL,
    "totalAmount" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PLACED',
    "assignedCounter" TEXT,
    "orderType" TEXT NOT NULL DEFAULT 'DINE_IN',
    "placedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readyAt" DATETIME,
    "collectedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "storeName" TEXT NOT NULL DEFAULT 'FastFood QMS',
    "counters" TEXT NOT NULL DEFAULT '["Counter 1","Counter 2","Counter 3"]',
    "voiceEnabled" BOOLEAN NOT NULL DEFAULT true,
    "voiceLang" TEXT NOT NULL DEFAULT 'en-US',
    "avgPrepMinutes" INTEGER NOT NULL DEFAULT 5,
    "autoCallEnabled" BOOLEAN NOT NULL DEFAULT true
);
