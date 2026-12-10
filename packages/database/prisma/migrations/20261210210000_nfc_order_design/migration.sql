-- Kart siparişine baskı tasarımı alanları (hepsi opsiyonel)
ALTER TABLE "NfcOrder" ADD COLUMN "designLogoUrl" TEXT;
ALTER TABLE "NfcOrder" ADD COLUMN "designFirstName" TEXT;
ALTER TABLE "NfcOrder" ADD COLUMN "designLastName" TEXT;
ALTER TABLE "NfcOrder" ADD COLUMN "designTitle" TEXT;
