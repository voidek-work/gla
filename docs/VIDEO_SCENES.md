# ТЗ и производственный пайплайн для генерации видео-сцен (`sto-batumi.ge`)

Документ описывает **5 видео-сцен** (6 файлов с учётом вертикальной мобильной версии Hero), визуальную библию бренда, безопасные зоны под текст, раскадровки и готовые промпты (**Text-to-Video**, **Image-to-Video** на базе готовых постеров и **Negative Prompt**) для Kling 1.6 / 2.0, Google Veo 3, Runway Gen-3/Gen-4, Hailuo и Sora.

> [!TIP]
> Сайт уже умеет подхватывать видео **автоматически** без правки кода: просто положите исходники в папку `raw-video/` с нужными именами и выполните `npm run media:optimize`. Скрипт сконвертирует ролики в `.mp4` + `.webm` + `-poster.webp` в `public/video/`, и компоненты `VideoBackground.astro` и `TransparentRepair.astro` сами начнут показывать их с ленивой загрузкой.

---

## 1. Визуальная библия бренда (держать одинаковой во всех сценах)

- **Локация и цвет:** современный, стерильно чистый европейский автосервис в вечерних сумерках. Основные тона: глубокий графит (`#0F1115`) и холодный металл, нейтральный верхний LED-свет (`5600K`), тонкие красные контровые акценты (`#AD2424`) на стенах или гранях инструмента.
- **Чистота и люди:** ровный тёмный полированный бетон без масляных луж и мусора. Мастер в тёмной чистой спецодежде без логотипов и в **чёрных нитриловых перчатках**.
- **Табу (никогда не допускать в кадре):**
  - любой читаемый текст, номера телефонов, рекламные плакаты на стенах, водяные знаки;
  - узнаваемые эмблемы сторонних брендов на инструментах или одежде (допустимы нейтральные автомобили и запчасти без акцента на шильдик);
  - читаемые госномера автомобилей (камеры под углом, сбоку или без номера в кадре);
  - резкие скачки камеры, быстрый монтаж, кислотный неон (только благородный тёмно-красный и холодный белый).
- **Движение:** медленный кинематографичный темп (slow-motion / плавный dolly / slider), без тряски, желательно плавный зацикливаемый характер движения (никаких резких поворотов на 180° в конце клипа).

---

## 2. Имена файлов, форматы и безопасные зоны

| Сцена | Куда идёт | Исходник положить в `raw-video/` | Формат и разрешение | Длительность | Целевой вес после оптимизации | Безопасная зона под текст UI |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1A. Hero (Desktop)** | Первый экран ([HeroVideo.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/HeroVideo.astro)) | `raw-video/hero.mp4` | `16:9` (`1920×1080`, 24/30 fps) | 6–8 сек | `<= 4.5 МБ` | **Левые 55% кадра** затемнены в мягкое боке — там стоят `H1`, бейдж окна, кнопки, адрес и KPI |
| **1B. Hero (Mobile)** | Первый экран на `< 768px` | `raw-video/hero-mobile.mp4` | `9:16` (`1080×1920`, 24/30 fps) | 6–8 сек | `<= 2.5 МБ` | **Верхние 60% кадра** уходят в тёмное боке; подъёмник и авто — в нижней трети |
| **2. Диагностика** | Секция [PrePurchaseBanner.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/PrePurchaseBanner.astro) и шапка `/{lang}/pre-purchase/` | `raw-video/diagnostics.mp4` | `16:9` (`1920×1080`, 24/30 fps) | 5–6 сек | `<= 2.5 МБ` | Левые **55–60%** темнее под заголовок и чек-лист |
| **3. Запчасти по VIN** | Баннер [VinPartsBanner.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/VinPartsBanner.astro) (на всех страницах) | `raw-video/vin-parts.mp4` | `16:9` (`1920×1080`, 24/30 fps) | 5–6 сек | `<= 2.5 МБ` | Левая половина и нижний левый угол приглушены под список и кнопки |
| **4. Оборудование** | Секция [EquipmentAndProcess.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/EquipmentAndProcess.astro) | `raw-video/equipment.mp4` | `16:9` (`1920×1080`, 24/30 fps) | 5–6 сек | `<= 2.5 МБ` | Ровная средняя экспозиция без ярких белых пятен по центру (поверх лежит сетка 4×карточек) |
| **5. Видеоотчёт WhatsApp** | Смартфон в [TransparentRepair.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/TransparentRepair.astro) | `raw-video/whatsapp-report.mp4` | `9:16` (`540×960` / `720×1280`) | 4–5 сек | `<= 1.0 МБ` | Центральная зона с новой деталью; минимум резкого строба |

---

## 3. Сцена 1A — Главный Hero-фон (Desktop `16:9`)

- **Опорный постер для Image-to-Video:** [hero-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/hero-poster.jpg)
- **Раскадровка (6–8 сек):**
  - `0–2 сек`: плавный медленный наезд (dolly-in + чуть вправо) через тёмную мастерскую. Левая часть — глубокая тень и мягкий расфокус, справа виден силуэт современного седана/кроссовера на чистом двухстоечном подъёмнике.
  - `2–5 сек`: мастер в тёмной униформе и чёрных перчатках подсвечивает переднюю подвеску/суппорт инспекционным LED-фонарём. Мягкий блик на тормозном диске и рычаге.
  - `5–8 сек`: камера продолжает плавное почти невесомое скольжение, вдали заметны деликатные тёпло-красные (`#AD2424`) настенные акценты на графитовом фоне. Без резкой остановки.
- **Промпт Text-to-Video (EN):**
  `Cinematic slow-motion wide shot inside a spotless high-end European auto repair bay at dusk. Deep graphite #0F1115 walls, mirror-clean dark concrete floor, cool overhead studio LED strip lights, and subtle deep crimson red ambient accent glow in the far background. Composition rule: the left 55% of the frame is softly darkened out-of-focus bokeh negative space for website text overlay; on the right third of the frame, a sleek dark metallic car sits elevated on a modern hydraulic two-post lift while a focused mechanic in clean dark workwear and black nitrile gloves calmly inspects the front suspension with a slim inspection work light. Smooth ultra-slow steadycam dolly push-in, 35mm anamorphic lens, shallow depth of field, photorealistic commercial cinematography, no text, no logos, no license plates.`
- **Промпт Image-to-Video от постера (EN):**
  `Animate this exact workshop frame smoothly over 6 seconds: ultra-slow steadycam dolly push toward the car on the lift while preserving dark out-of-focus negative space on the left half. The mechanic calmly sweeps the inspection work light beam across the wheel hub and suspension arm, dust motes subtly drift in the overhead LED beam, crisp metallic reflections, seamless calm slow motion, keep lighting dark and moody.`
- **Negative Prompt (EN):**
  `text, watermark, logo, brand badge, readable license plate, dirty floor, clutter, grease stains, shaky camera, fast motion, cartoon, CGI look, neon pink, bright daylight, crowded garage, multiple cars overlapping`
- **Параметры генератора:** Motion `Low / 0.3–0.4`, Camera `Slow Dolly In / Pan Right`, FPS `24` или `30`, Sound `Off`.

---

## 4. Сцена 1B — Главный Hero-фон (Mobile `9:16`)

- **Зачем отдельно:** на телефоне `16:9` обрезается по краям и автомобиль с мастером часто вылетают за экран. Отдельное вертикальное видео сохраняет воздух вверху под `H1` + CTA и показывает подъёмник ровно в нижней половине кадра.
- **Раскадровка (6–8 сек):**
  - `0–3 сек`: вертикальный кадр `9:16`. Верхние 55% — тёмный потолок с мягкими LED-линиями в сильном расфокусе (под заголовок).
  - `3–8 сек`: в нижней трети виден автомобиль на подъёмнике и мастер с инспекционной лампой, осматривающий колесо/подвеску. Камера очень медленно поднимается на 5–10 см вверх/вперёд.
- **Промпт Text-to-Video (EN):**
  `Vertical 9:16 cinematic slow-motion shot inside a clean dark modern auto repair studio at dusk. The top 60% of the frame is dark softly out-of-focus studio ceiling and dim overhead LED strip bokeh reserved for UI text overlay. In the lower third of the frame, a dark sedan on a modern hydraulic lift is calmly inspected by a mechanic in clean dark clothes and black nitrile gloves holding an LED inspection lamp near the front wheel arch. Deep charcoal #0F1115 palette with subtle deep crimson accent rim light, ultra-smooth slow camera glide, 35mm lens, photorealistic, no text, no logos, no license plates.`
- **Negative Prompt (EN):**
  `text, logo, watermark, license plate, cluttered ceiling, bright walls, shaky camera, rapid cuts, distorted hands`

---

## 5. Сцена 2 — Баннер «Диагностика и проверка авто перед покупкой» (`16:9`)

- **Опорный постер для Image-to-Video:** [diagnostics-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/diagnostics-poster.jpg)
- **Раскадровка (5–6 сек):**
  - `0–2 сек`: крупный план с правой стороны кадра — руки диагноста в чёрных нитриловых перчатках держат тонкий промышленный диагностический планшет рядом с открытым чистым подкапотным пространством. На экране мягкие графики осциллограммы (без читаемых букв) с красно-белыми линиями.
  - `2–6 сек`: плавный перевод фокуса (rack focus) с экрана планшета на металлические элементы современного двигателя и обратно, лёгкое движение руки по экрану.
- **Промпт Text-to-Video (EN):**
  `Close-up cinematic slow-motion shot in a dark modern automotive diagnostic bay. Left half of frame has dark negative space for text overlay. On the right half, a technician wearing clean black nitrile gloves holds a sleek rugged diagnostic tablet next to the open hood of a spotless modern engine bay. Subtle glowing red and crisp white waveform graphs (abstract telemetry lines, zero readable text) reflect softly on the black gloves and aluminum engine cover. Smooth optical rack focus from the tablet screen to the engine components with subtle slow horizontal drift, shallow depth of field, moody cool workshop key light with deep crimson rim reflection, 4k photorealistic.`
- **Промпт Image-to-Video от постера (EN):**
  `Gentle slow-motion focus pull from the diagnostic tablet screen to the open engine bay behind it, subtle realistic movement of gloved technician's hand and slight ambient light shimmer on metallic intake manifold, keep left side dark for text contrast.`
- **Negative Prompt (EN):**
  `readable text, brand logo, car badge, dirty engine, oil grime, shaky handheld camera, morphing fingers, cartoonish UI`

---

## 6. Сцена 3 — Баннер «Подбор запчастей по VIN» (`16:9`)

- **Опорный постер для Image-to-Video:** [parts-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/parts-poster.jpg)
- **Раскадровка (5–6 сек):**
  - `0–6 сек`: гладкий макро-пролёт слайдера (camera slider) слева направо на уровне 20–30° над тёмно-графитовым матовым верстаком, где аккуратно разложены новые блестящие запчасти: перфорированный/вентилируемый тормозной диск, алюминиевый рычаг подвески, новый ШРУС в чёрном пыльнике, ролик ГРМ и масляный фильтр. По полированным граням скользят белый студийный свет и тонкий алый рефлекс `#AD2424`.
- **Промпт Text-to-Video (EN):**
  `Studio macro cinematic slider shot gliding smoothly from left to right at a low 25-degree angle over brand-new gleaming automotive spare parts neatly laid out on a dark matte charcoal workbench: ventilated steel brake rotor, machined aluminum suspension control arm, new CV joint axle, timing belt tensioner pulleys, and clean oil filter. Dramatic white studio rim light with subtle deep crimson red #AD2424 specular edge highlights on brushed steel. Left and bottom foreground softly shadowed for website typography, ultra-sharp metallic micro-textures, shallow depth of field, luxury commercial look, slow steady motion, zero text, zero brand logos.`
- **Промпт Image-to-Video от постера (EN):**
  `Ultra-smooth motorized camera slider glide across the neatly arranged new brake rotor, control arm, and CV joint on the dark workbench; soft specular light glides slowly along machined metal chamfers, shallow depth of field, photorealistic commercial macro.`
- **Negative Prompt (EN):**
  `text, embossed part numbers, logos, stickers, rust, scratches, messy table, cardboard boxes, distorted metal geometry`

---

## 7. Сцена 4 — Баннер «Оборудование и точная механика» (`16:9`)

- **Опорный постер для Image-to-Video:** [equipment-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/equipment-poster.jpg)
- **Раскадровка (5–6 сек) — Вариант А (инженерная точность, основной):**
  - `0–3 сек`: средний крупный план в тёмном освещённом боксе: механик в чистых чёрных перчатках аккуратно затягивает болты чистой алюминиевой ГБЦ хромированным цифровым динамометрическим ключом.
  - `3–6 сек`: плавный поворот руки до мягкого «клика» динамометрического ключа, рядом в расфокусе — чистая инструментальная тележка и стойки гидравлического пресса.
- **Промпт Text-to-Video — Вариант А (EN):**
  `Cinematic slow-motion medium close-up of a mechanic in clean black nitrile gloves precisely tightening bolts on a spotless machined aluminum car engine cylinder head using a gleaming chrome torque wrench. Background softly out of focus dark #0F1115 modern European workshop with clean hydraulic press silhouette and subtle cool LED + warm red accent bokeh. Even balanced dark exposure across frame so white grid cards remain legible on top, crisp directional rim lighting on metal, smooth camera arc left, 35mm lens, photorealistic, no text, no logos.`
- **Промпт Text-to-Video — Вариант Б (эффектная сварка выхлопа, альтернатива, EN):**
  `Ultra slow-motion cinematic shot of precision TIG/MIG welding on a clean stainless steel car exhaust pipe inside a dark modern workshop. Dramatic warm golden-red embers falling slowly against deep charcoal #0F1115 darkness, clean welding arc glow on mechanic helmet visor, shallow depth of field, balanced dark exposure suitable for white text overlay, no logos.`
- **Промпт Image-to-Video от постера (EN):**
  `Animate calmly over 5 seconds: smooth slight camera arc while gloved hands steadily turn the chrome torque wrench on the clean aluminum cylinder head; soft studio reflections shift naturally on polished metal surfaces, dark clean background.`
- **Negative Prompt (EN):**
  `bright white glare across center, dirty hands, oily rags, tool brand logos, text, morphing wrench geometry, frantic movement`

---

## 8. Сцена 5 — Вертикальное видео «Видеоотчёт с подъёмника в WhatsApp» (`9:16`)

- **Опорный постер для Image-to-Video:** [report-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/report-poster.jpg)
- **Раскадровка (4–5 сек):**
  - `0–2.5 сек`: вертикальная съёмка `9:16` «с телефона мастера от первого лица» под машиной на подъёмнике. Механик одной рукой в чёрной перчатке подсвечивает карманным LED-фонариком новый блестящий алюминиевый рычаг/стойку стабилизатора, установленный на чистый поворотный кулак.
  - `2.5–5 сек`: камера естественно и плавно переводится чуть в сторону на новый вентилируемый тормозной диск и чистый суппорт. Должно выглядеть максимально аутентично и честно — как реальный отчёт клиенту в WhatsApp.
- **Промпт Text-to-Video (EN):**
  `Authentic vertical 9:16 first-person smartphone POV video filmed underneath a car on a bright clean hydraulic lift inside a modern repair bay. A technician's gloved hand points a crisp small LED inspection flashlight onto a newly installed shiny aluminum suspension control arm and fresh stabilizer link bolted cleanly to the wheel hub, then gently pans right to show a spotless new brake rotor and clean caliper assembly. Realistic gentle natural handheld smartphone motion (not shaky), crisp focus, trustworthy honest WhatsApp service report aesthetic, zero text, zero UI overlays.`
- **Промпт Image-to-Video от постера (EN):**
  `Animate as a calm 4-second handheld smartphone inspection clip from under the lift: slight natural micro-movement as the LED work light sweeps smoothly from the new suspension bushing across the clean brake disc and caliper, sharp focus, realistic lighting.`
- **Negative Prompt (EN):**
  `cinematic movie color grading, UI overlays, WhatsApp icons, text, watermark, shaky extreme blur, dirty muddy underbody`

---

## 9. Как добавить готовые ролики на сайт (1 команда)

1. Сохраните сгенерированные видео в папку `raw-video/` в корне проекта (папка добавлена в `.gitignore`):
   - `raw-video/hero.mp4`
   - `raw-video/hero-mobile.mp4`
   - `raw-video/diagnostics.mp4`
   - `raw-video/vin-parts.mp4`
   - `raw-video/equipment.mp4`
   - `raw-video/whatsapp-report.mp4`
2. Запустите автоматическую оптимизацию (`ffmpeg` должен быть установлен в системе):
   ```bash
   npm run media:optimize
   ```
   Скрипт [optimize-media.mjs](file:///c:/Users/voidek/projects/gla/scripts/optimize-media.mjs) сам:
   - перекодирует каждый клип в оптимальный **MP4 (H.264, без звука, `-movflags +faststart`)** и **WebM (VP9)** в `public/video/`;
   - снимет первый кадр в легчайший **WebP-постер** `public/video/{slot}-poster.webp`;
   - дополнительно сожмёт существующие `public/img/posters/*.jpg` в `*.webp`.
3. Компоненты [VideoBackground.astro](file:///c:/Users/voidek/projects/gla/src/components/common/VideoBackground.astro) и [TransparentRepair.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/TransparentRepair.astro) при сборке/разработке **автоматически обнаружат** файлы в `public/video/`, подставят постеры и запустят ленивую загрузку (кроме `hero`, который стартует сразу) с уважением `prefers-reduced-motion` и экономии трафика.

---

## 10. Чек-лист приёмки видео перед заливкой

- [ ] В первых 50–55% слева (Desktop Hero/Diagnostics/Parts) или вверху (Mobile Hero) нет ярких белых пятен — белый заголовок читается идеально.
- [ ] На кадре нет искажённых пальцев, «поплывшего» инструмента, случайных букв, водяных знаков нейросети и чужих логотипов.
- [ ] Конец ролика не дёргается при зацикливании (`loop`), движение ровное.
- [ ] Вес после `npm run media:optimize`: Hero Desktop `<= 4.5 МБ`, Mobile Hero `<= 2.5 МБ`, баннеры `<= 2.5 МБ`, отчёт WhatsApp `<= 1 МБ`.
