ALTER TABLE "SiteSettings" ADD COLUMN "telegramChannel" TEXT NOT NULL DEFAULT '';
INSERT INTO "SiteSettings" ("id", "phone", "telegram", "telegramChannel", "updatedAt")
VALUES ('contacts', '+7 995 287 7721', '@olyaisa21', 'https://t.me/yourprintkzn', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO UPDATE SET "phone" = EXCLUDED."phone", "telegram" = EXCLUDED."telegram", "telegramChannel" = EXCLUDED."telegramChannel", "updatedAt" = CURRENT_TIMESTAMP;
