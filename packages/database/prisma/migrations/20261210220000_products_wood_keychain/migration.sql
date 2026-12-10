-- Ürün adları: Klasik → PVC Kart, Metal → Metal Kart (yalnızca hâlâ eski adı taşıyorsa)
UPDATE "PricingPlan" SET "displayName" = 'PVC Kart', "ctaText" = 'PVC Kartı Seç' WHERE "slug" = 'klasik' AND "displayName" = 'Klasik';
UPDATE "PricingPlan" SET "displayName" = 'Metal Kart', "ctaText" = 'Metal Kartı Seç' WHERE "slug" = 'metal' AND "displayName" = 'Metal';

-- Kurumsal teklif seçeneği listenin sonuna
UPDATE "PricingPlan" SET "sortOrder" = 4 WHERE "slug" = 'kurumsal' AND "sortOrder" = 2;

-- Yeni ürünler: fiyatı yönetici "Fiyatlar" sayfasından girip açana kadar gizli
INSERT INTO "PricingPlan" ("id", "slug", "displayName", "tagline", "price", "priceLabel", "currency", "period", "featured", "features", "ctaText", "sortOrder", "isActive")
VALUES
  ('plan_ahsap', 'ahsap', 'Ahşap Kart', 'Doğal ahşap gövde, lazer kazıma. Sıcak ve akılda kalır.', NULL, NULL, '₺', 'tek seferlik', false,
   '["Doğal ahşap gövde","Lazer kazıma logo + isim","Ücretsiz dijital profil","Sınırsız güncelleme"]', 'Ahşap Kartı Seç', 2, false),
  ('plan_anahtarlik', 'anahtarlik', 'Logolu Anahtarlık', 'Logonu taşıyan NFC anahtarlık. Anahtarının yanında hep hazır.', NULL, NULL, '₺', 'tek seferlik', false,
   '["Logo baskılı NFC anahtarlık","Telefona dokundur, profil açılsın","Ücretsiz dijital profil","Sınırsız güncelleme"]', 'Anahtarlığı Seç', 3, false)
ON CONFLICT ("slug") DO NOTHING;

-- Siparişte teslimat telefonu (kargo için)
ALTER TABLE "NfcOrder" ADD COLUMN "phone" TEXT;
