INSERT INTO "SiteSettings" ("id", "phone", "telegram", "telegramChannel", "updatedAt")
VALUES ('contacts', '+7 999 169 1202', '@yourprint_kzn', 'https://t.me/yourprintkzn', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO UPDATE SET "phone" = EXCLUDED."phone", "telegram" = EXCLUDED."telegram", "updatedAt" = CURRENT_TIMESTAMP;
