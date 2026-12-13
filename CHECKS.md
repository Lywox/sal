# Sınaq qeydləri

- Telegram-Support.json yenilənmiş təsnifat təlimatı ilə n8n 2.50.9 redaktorundan **Export JSON** əmri ilə yenidən endirilib. Parametrlər və 29 bağlantı əvvəlki yoxlanmış versiya ilə müqayisə edilib. İxracda credential yoxdur. canvas.png həmin redaktorun tam ekran görüntüsüdür. Node parametrləri build.mjs ilə yaradılıb. Redaktora əlaqəsiz node-lar əlavə edilib və 29 bağlantı brauzer avtomatlaşdırması ilə ayrı-ayrılıqda çəkilib. Bu, tələbənin əl ilə qurduğunu təsdiqləmir.
- Lokal redaktor QuickJS ilə açılıb. İxracdakı bütün əlaqələr source.json ilə üst-üstə düşür. 24 node və 4 qeyd var. Qırmızı işarələr Telegram və PostgreSQL credential-ları seçilmədiyi üçün görünür.
- `node test.mjs Telegram-Support.json` keçdi. Kod və HTTP sorğusunun gövdəsi ayrıca yoxlanılıb. Model və API xətaları sınaq məlumatları ilə yaradılıb.
- PostgreSQL 17 konteynerində schema.sql və verify.sql uğurla işləyib. PGlite ilə ayrıca tarixçə, təkrar qeyd, limit və 60 saniyədən sonra limitin açılması yoxlanılıb.
- Frankfurter-ə ayrıca canlı GET sorğusu 2026-12-11 tarixi üçün 1 EUR = 1.082 USD qaytardı. Workflow hər dəfə yeni sorğu edir.
- Telegram Bot API tokeni qəbul edib. Polling sınağında Telegram-dan gələn mesaj `general` kimi qeydə alındı və Telegram cavabı qəbul etdi. Sonra webhook rejimi aktivləşdirildi. `getWebhookInfo` düzgün HTTPS ünvanının Telegram-da qeydiyyatını təsdiqlədi. Açıq keçid yalnız Telegram webhook yolunu ötürür və səhv secret ilə sorğu 403 cavabı aldı. `canvas-live.png` yayımlanmış workflow-u göstərir. Admin bildirişi canlı yoxlanmayıb.
- n8n 2.50.9 sınaq nüsxəsi, Ollama 0.40.22 və lokal Gemma 4 E2B Q3_K_S ilə ödəniş sorğusunu `billing` kimi təsnif etdi. Model sorğusu ilk sınaqda 15,05 saniyə çəkdi. Switch ödəniş qolunu seçdi, n8n `#7` müraciətini PostgreSQL-də saxladı və Frankfurter-in canlı nəticəsini cavaba əlavə etdi. Sınaq nüsxəsində giriş nümunə məlumatla verildi və Telegram göndərişi söndürüldü.
- Ayrı n8n sınağında təsnifat sorğusu işləməyəndə bilet `fallback` kimi saxlanıldı və müvəqqəti nasazlıq barədə cavab hazırlandı. Model ölçülərinin müqayisəsi aparılmayıb.
- Gemma 4 düzgün olaraq Azərbaycan dilində tətbiq xətasını `technical`, rus dilində iş saatı sualını `general` kimi tanıdı. İlk model sınağında `???` səhvən `general` oldu. Giriş yoxlaması boş və yalnız durğu işarəsi olan mətnləri modelə göndərmədən aydınlaşdırma qoluna yönəldir. n8n-in təkrar sınağında `???` üçün `#8` müraciəti yaradıldı və əlavə məlumatı xahiş edən cavab hazırlandı.
- Telegram-dan gələn ayrıca mesaj yayımlanmış Telegram Trigger-ə HTTPS webhook ilə çatdı. n8n mesajı `general` kimi təsnif etdi, PostgreSQL-də `#11` biletini yaratdı və Telegram API cavabı uğurla qəbul etdi. Ödəniş qolu və məzənnəli cavab ayrıca lokal n8n sınağında yoxlanılıb.
- Canlı sınaqda Azərbaycan dilində ödəniş müraciəti yanlışlıqla `general` kimi təsnif edilmişdi. Modelin təlimatında kartdan ikiqat çıxarış nümunələri və ödəniş xətasının kateqoriyası dəqiqləşdirildi. Eyni mətn təkrar Ollama sınağında `billing` və `az` qaytardı. Düzəliş olan workflow versiyası n8n-də yayımlandı.

## Tələblərin son yoxlanışı

- Aktiv Telegram Trigger versiyası, HTTPS tunelinin cavabı və əvvəllər webhook ilə qəbul edilmiş canlı Telegram mesajı təsdiqləndi. Canlı `#11` icrasında PostgreSQL yazısı və Telegram API-nin cavab göndərişini qəbul etməsi yoxlanıldı.
- Eyni workflow-un ayrıca n8n nüsxəsində 11 sınaq keçdi. Ödəniş, texniki və ümumi sorğular real lokal Gemma 4 ilə təsnif edildi. Ödəniş qolu Frankfurter-ə real sorğu göndərdi. Sınaq nüsxəsi Telegram-a mesaj göndərmədən cavab mətnini yoxladı.
- Ayrı sınaqlar boş və yalnız durğu işarələrindən ibarət mesajları, naməlum kateqoriyanı, aşağı etibar balını, səhv kateqoriyadan sonra təkrar sorğunu, iki düzgün olmayan JSON cavabını, Ollama bağlantısı kəsilən halı və məzənnə API bağlantısı kəsilən halı yoxladı.
- `/history` düzgün sıra ilə müraciətləri qaytardı. Bir dəqiqədə altıncı mesaj Gemma 4-ə getmədi və bilet yaratmadı. PostgreSQL sınaqları tarixçənin son beş müraciətini və istifadəçi/çat üzrə ayrılmasını da yoxladı.
- Admin qolu sınaq nüsxəsində seçildi. Həqiqi admin çat ID-si qoşulmayıb. Daha böyük model müqayisəsi aparılmayıb.
- Şagirdin şəxsən əl ilə qurması bu auditlə təsdiqlənmir. İxrac faylında credential saxlanılmır. Demo HTTPS keçidi müvəqqətidir.
