# Sınaq qeydləri

- Telegram-Support.json n8n 2.50.9 redaktorunda **Export JSON** əmri ilə endirilib. canvas.png həmin redaktorun tam ekran görüntüsüdür. Node parametrləri build.mjs ilə yaradılıb. Redaktora əlaqəsiz node-lar əlavə edilib və 29 bağlantı brauzer avtomatlaşdırması ilə ayrı-ayrılıqda çəkilib. Bu, tələbənin əl ilə qurduğunu təsdiqləmir.
- Lokal redaktor QuickJS ilə açılıb. İxracdakı bütün əlaqələr source.json ilə üst-üstə düşür. 24 node və 4 qeyd var. Qırmızı işarələr Telegram və PostgreSQL credential-ları seçilmədiyi üçün görünür.
- `node test.mjs Telegram-Support.json` keçdi. Kod və HTTP sorğusunun gövdəsi ayrıca yoxlanılıb. Model və API xətaları sınaq məlumatları ilə yaradılıb.
- PostgreSQL 17 konteynerində schema.sql və verify.sql uğurla işləyib. PGlite ilə ayrıca tarixçə, təkrar qeyd, limit və 60 saniyədən sonra limitin açılması yoxlanılıb.
- Frankfurter-ə ayrıca canlı GET sorğusu 2026-12-11 tarixi üçün 1 EUR = 1.082 USD qaytardı. Workflow hər dəfə yeni sorğu edir.
- BotFather tokeni, webhook, Telegram cavabı, admin bildirişi, n8n-dən PostgreSQL-ə qoşulma, lokal Gemma 4 təsnifatı və modellərin müqayisəsi canlı yoxlanmayıb. Workflow aktiv deyil.
