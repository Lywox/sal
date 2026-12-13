# Telegram dəstək botu

Bot müraciəti PostgreSQL-də saxlayır, sonra cavab verir. Məsələn, “Kartımdan iki dəfə pul çıxılıb” mesajını Gemma 4 ödəniş kimi tanıyarsa, cavabda müraciətin nömrəsi və Frankfurter-in son EUR/USD məzənnəsi görünür. Bu kurs bankın tətbiq etdiyi məzənnədən fərqlənə bilər.

[n8n workflow JSON](Telegram-Support.json) · [Sınaq nəticələri](CHECKS.md) · [PostgreSQL sxemi](schema.sql)

![Yayımlanmış Telegram workflow-unun tam görünüşü](canvas-live.png)

**Demo vəziyyəti** — Telegram Trigger yayımlanıb və Telegram müvəqqəti HTTPS webhook-u qeydiyyata alıb. Gemma 4, PostgreSQL və Frankfurter yerli n8n sınağında ardıcıl işləyib. Botun işləməsi üçün n8n, Ollama, PostgreSQL və tunel açıq qalmalıdır. Öz quraşdırmanda aşağıdakı addımları izlə.

## Demo və təhvil

Canlı demo üçün [@drize_bot](https://t.me/drize_bot) çatını aç və Start düyməsini bas. Ödəniş qolunu yoxlamaq üçün “Kartımdan iki dəfə pul çıxılıb” yaz. Gözlənilən cavabda müraciət nömrəsi, Frankfurter məzənnəsi və məzənnənin tarixi görünür.

- [Aktiv n8n canvas-ının tam ekran görüntüsü](canvas-live.png)
- [n8n-in Export JSON əmri ilə endirilmiş Docker workflow-u](Telegram-Support.json)
- [Canlı və lokal sınaq qeydləri](CHECKS.md)
- [PostgreSQL sxemi](schema.sql) və [Docker Compose](compose.yaml)

Əl ilə qurma şərtini yerinə yetirmək üçün aşağıdakı cədvələ əsasən node-ları n8n-də ayrı-ayrılıqda əlavə et və bağla. Öz canvas şəklini və ixracını təhvil ver. Repo private olduğu müddətdə müəllimə baxış icazəsi vermək lazımdır.

## Lokal quraşdırma

1. Telegram-da rəsmi [@BotFather](https://t.me/BotFather) çatında `/newbot` yaz. Ad və sonu `bot` ilə bitən unikal istifadəçi adı seç. Tokeni yalnız n8n-in **Telegram API** credential sahəsinə yaz. Tokeni JSON-a, repoya və ekran şəklinə salma.
2. Docker Compose olan kompüterdə bu qovluğu aç. Terminalda aşağıdakı əmrləri icra et. İlk sətri yalnız ilk quraşdırmada işlət. Mövcud bazanın şifrəsini sonradan təkcə .env-də dəyişmək kifayət etmir.

```bash
(umask 077; printf 'DB_PASSWORD=%s\n' "$(openssl rand -hex 24)" > .env)
chmod 644 schema.sql
docker compose up -d
docker compose exec ollama ollama pull gemma4
docker compose exec ollama ollama run gemma4 "Salam"
```

Yaddaş azdırsa, son iki əmrdə `gemma4:e2b` istifadə et və hər iki HTTP node-un JSON gövdəsində model adını dəyiş. Alternativ olaraq təmiz quraşdırmada `docker compose exec ollama ollama cp gemma4:e2b gemma4` ilə lokal ad ver. Workflow konteyner şəbəkəsində `http://ollama:11434/api/chat` ünvanına qoşulur. Ollama portunu internetə açma.

3. [Lokal n8n](http://localhost:5678) səhifəsində sahib hesabı yarat. Sonra ayrı terminalda `ngrok http 5678` başladıb verilən HTTPS ünvanını .env faylına ikinci sətir kimi əlavə et. Məsələn, `WEBHOOK_URL=https://example.ngrok-free.app/`. Ünvan dəyişəndə də aşağıdakı əmri təkrarla və workflow-u yenidən dərc et. Tunel n8n giriş səhifəsini də açır. Güclü şifrə seç və sınaqdan sonra tuneli bağla.

```bash
docker compose up -d --force-recreate n8n
```

4. Aşağıdakı cədvəllə workflow-u qur. Hazır ixracı ayrıca yoxlamaq üçün yeni workflow açıb **… → Import from File** ilə `Telegram-Support.json` seçə bilərsən. Telegram, Reply və Notify admin üçün eyni **Telegram API** credential seç. Check access və Save ticket üçün **Postgres** credential yarat. Host `db`, port `5432`, database və user `support`, şifrə .env-dəki DB_PASSWORD, SSL lokal Compose şəbəkəsində disable. Bazanın portu hosta açılmır. Sxem boş volume yaradılarkən avtomatik qurulur. Əvvəlki volume üçün `docker compose exec -T db psql -U support -v ON_ERROR_STOP=1 < schema.sql` işlət.
5. İstəyə görə Input kodunda `admin:''` sahəsinə öz chat ID-ni mətn kimi yaz. Admin əvvəlcə botu açıb Start düyməsini basmalıdır. ID-ni Telegram Trigger testinin message.chat.id sahəsindən götür. Adminə yalnız texniki müraciətin nömrəsi gedir.
6. **Publish** düyməsini bas. Telegram Trigger webhook-u özü qeydiyyatdan keçirir. Eyni tokenlə test və production webhook-larını paralel işlətmə. Aktiv statusu yoxla, şəxsi çatdan test mesajı göndər və cavabdakı nömrəni bazadakı ID ilə tutuşdur.

```bash
docker compose exec db psql -U support -c 'SELECT id,created_at,user_id,username,category,original_message,language,reason FROM tickets ORDER BY id DESC LIMIT 5'
```

## Node-ları özün qurmaq üçün

Hər sətrə uyğun node-ları ayrıca əlavə et. Parametrlər və Code mətnləri source.json daxilində müvafiq adın parameters hissəsindədir. Hazır icma şablonundan istifadə edilməyib. Tapşırıq əl ilə qurma tələb etdiyi üçün təqdimatdan əvvəl öz n8n hesabında qrafı qur, sına və öz nəticəni ixrac et.

| Başlanğıc | Davamı |
|---|---|
| Telegram Trigger · message | Input → Check access → Request → Action |
| Action · classify | Gemma 4 → Validate → Retry |
| Retry · retry | Strict prompt → Final check → Save ticket |
| Retry · extra | Save ticket |
| Action · empty | No text → Save ticket |
| Action · extra | Commands → Localize |
| Save ticket | Receipt → Category |
| Category · billing | EUR to USD → Billing → Localize |
| Category · technical | Technical → Localize və ayrıca Technical → Admin enabled → Notify admin |
| Category · general | General → Localize |
| Category · extra | Clarify → Localize |
| Localize | Reply |

Hər Switch üçün **Fallback Output → Extra Output** seç. Category node-u `{{ $json.category }}` oxuyur. HTTP və Postgres xətalarında **On Error → Continue** lazımdır. HTTP node-larında **Always Output Data** aktivdir. Model üçün 45 saniyə, məzənnə üçün 6 saniyə gözlənilir. Yanlış JSON və ya etibarsız sahə olduqda ikinci cəhd edilir. Aydın olmayan sorğu və 0,70-dən aşağı bal birbaşa fallback-ə gedir. Dil alınmayanda Telegram profilinin dili, o da uyğun deyilsə ingilis dili seçilir.

## Canlı yoxlama

| Mesaj və ya hadisə | Gözlənilən nəticə |
|---|---|
| Kartımdan iki dəfə pul çıxılıb | billing, bilet nömrəsi və kursun tarixi |
| I get error 500 when signing in | technical, ingiliscə cavab və aktivdirsə admin bildirişi |
| В какие часы вы работаете? | general, rusca cavab |
| ??? və ya yazısız foto | fallback, əlavə məlumat istəyi |
| /history | Həmin çatda öz son 5 müraciətin |
| 60 saniyədə 6 mesaj | Altıncı sorğu modelə getmir |
| docker compose stop ollama | Növbəti mətn fallback kimi saxlanılır. Sonra docker compose start ollama işlət |
| EUR to USD ünvanını test nüsxəsində müvəqqəti işləməyən ünvana dəyiş | Ödəniş qeydi qalır, kursun əlçatan olmadığı göstərilir |

Limitə düşən mesajlar və /history bilet sayılmır. Foto üçün yalnız caption saxlanılır. Mesajların mətni bazada açıq saxlanılır. Sınaqda həqiqi kart məlumatlarından istifadə etmə. Baza dayanarsa bot yenidən cəhd etməyi xahiş edir, həmin sorğu avtomatik bərpa edilmir. Telegram özü əlçatan deyilsə cavabın çatması təmin edilmir.

## Təkrar sınaq və ölçmə

```bash
node test.mjs
docker compose exec -T db psql -U support -v ON_ERROR_STOP=1 < verify.sql
# İstəyə görə yalnız ayrıca test bazasında
npm install --no-save @electric-sql/pglite
node test-db.mjs
```

verify.sql test əməliyyatını geri qaytarır. ID ardıcıllığında boşluq yarana bilər. build.mjs yalnız mənbə JSON-u yenidən yaradır. test.mjs real Telegram və model əvəzinə sınaq məlumatları işlədir.

Hər iki modelə yer və RAM kifayətdirsə, onları əvvəlcədən Ollama ilə yüklə və `python3 benchmark.py gemma4:e2b gemma4:26b` işlət. Skript hər model üçün ilk sorğunu ayrıca ölçür, sonra 12 sorğu üzrə düzgün kateqoriya sayını və median vaxtı göstərir. CPU, RAM, GPU, model teqi və nəticələri birlikdə yaz. Bu kiçik dəst ümumi dəqiqliyi sübut etmir.

Son təqdimat üçün canvas-da **Fit to view** seç, bütün qrafın ekran şəklini çək və yuxarı sağdakı **… → Export JSON** (köhnə versiyalarda **Download**) ilə JSON-u endir. Canlı testdə şəxsi məlumatları gizlət.
