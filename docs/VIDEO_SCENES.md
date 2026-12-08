# ТЗ на видео-сцены и живой контент в стиле `@sto_batumi`

Документ полностью переработан под реальный визуал вашего Instagram `@sto_batumi` (`5 000+` подписчиков): **без стерильного «глянцевого дилерского центра»**. В кадре — честная батумская мастерская, бетонный бокс с реальной фактурой стен и пола, фирменные красные акценты (красные ворота, стойка, подъёмник), реальные мастера в чёрных футболках/бордовых худи и чёрных нитриловых перчатках, настоящие искры сварки, диагностический планшет и пайка проводки.

> [!TIP]
> **Вариант 1 — использовать реальные Reels из `@sto_batumi` (самый живой и убедительный вариант):**
> На вашем скриншоте Reels уже есть идеальные кадры без воды: сварщик со снопом искр, автоэлектрик за столом с планшетом/пайкой, мастер у красной стойки под машиной на подъёмнике, работа с мультиметром/разъёмами, подбор деталей по VIN на ноутбуке и выкладка запчастей. Если у вас есть исходники этих роликов **без текстовых плашек** (4–7 сек), их можно сразу положить в `raw-video/` и прогнать `npm run media:optimize`.
>
> **Вариант 2 — сгенерировать в AI (Kling / Veo 3 / Runway / Hailuo):**
> Ниже — переписанные промпты в стиле **documentary workshop cinema**, чтобы сгенерированное видео выглядело как ваш реальный бокс, а не пластиковый 3D-рендер.

---

## 1. Реальная визуальная библия `@sto_batumi` (единый стиль для всех сцен)

- **Интерьер и фактура:** настоящий рабочий автосервис в Батуми — крашеные бетонно-блочные стены и ровный матовый рабочий пол (реальная фактура бетона и потёртостей, **без зеркального «мокрого» глянцевого CGI-пола**). Фирменные красные акценты бренда `#AD2424`: красные элементы подъёмника, красная трансмиссионная стойка, приоткрытые красные ворота бокса.
- **Люди в кадре:** живые мастера в повседневной рабочей одежде — чёрная футболка / лонгслив или тёмно-бордовое худи, **чёрные нитриловые перчатки**, естественные рабочие позы.
- **Свет:** естественный свет открытых ворот + потолочные линейные LED-лампы (`5000–5600K`) + переносная инспекционная лампа или вспышка дуги сварки/пайки. Натуральная глубина резкости, без искусственного кислотного неона.
- **Автомобили:** популярные в Батуми марки (Toyota Prius / Camry, BMW, Mercedes, Honda, Mitsubishi, Subaru, Ford) — без читаемых госномеров и без посторонних наклеек на весь кадр.
- **Табу:** стерильные белые автосалоны с зеркальным полом, глянцевая 3D-пластиковость, встроенный в видео текст/водяные знаки нейросети, читаемые номера машин.

---

## 2. Имена файлов, форматы и безопасные зоны

| Сцена | Куда идёт | Файл-исходник в `raw-video/` | Лучший кадр из реальных съёмок `@sto_batumi` | Безопасная зона под текст UI |
| :--- | :--- | :--- | :--- | :--- |
| **1A. Hero (Desktop)** | Первый экран ([HeroVideo.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/HeroVideo.astro)) | `raw-video/hero.mp4` | Машина на подъёмнике + мастер с красной стойкой/инструментом в правой части кадра | **Левые 55%** уходят в полутень под `H1`, бейдж окна, кнопки, адрес и KPI |
| **1B. Hero (Mobile)** | Первый экран на `< 768px` | `raw-video/hero-mobile.mp4` | Вертикальный кадр подъёмника с машиной внизу и затемнённым потолком вверху | **Верхние 60%** — спокойная тень под заголовок и кнопки |
| **2. Диагностика** | [PrePurchaseBanner.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/PrePurchaseBanner.astro) и `/{lang}/pre-purchase/` | `raw-video/diagnostics.mp4` | Автоэлектрик с диагностическим планшетом в салоне/у стола или осмотр на подъёмнике | Левые **55%** темнее под заголовок и 4 пункта чек-листа |
| **3. Запчасти по VIN** | [VinPartsBanner.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/VinPartsBanner.astro) (на всех страницах) | `raw-video/vin-parts.mp4` | Выкладка новых запчастей (тормозной диск, колодки, фильтры, масло, генератор) на чёрном столе + ноутбук подбора | Левая половина затемнена под заголовок и буллиты |
| **4. Оборудование** | [EquipmentAndProcess.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/EquipmentAndProcess.astro) | `raw-video/equipment.mp4` | Реальная сварка полуавтоматом с яркими искрами или автоэлектрик за пайкой проводки/блока | Ровная спокойная экспозиция (сверху стоят 4×карточки и 5 шагов) |
| **5. Видеоотчёт WhatsApp** | Смартфон в [TransparentRepair.astro](file:///c:/Users/voidek/projects/gla/src/components/sections/TransparentRepair.astro) | `raw-video/whatsapp-report.mp4` | Снятие отчёта от 1-го лица под машиной на подъёмнике: осмотр ходовой, тормозов и замененных деталей | Центральная зона без резких скачков кадра |

---

## 3. Сцена 1A — Главный Hero-фон (Desktop `16:9`, 6–8 сек)

- **Опорный постер для Image-to-Video:** [hero-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/hero-poster.jpg)
- **Идея кадра (живая, как в Reels):** рабочий бокс Georgia Like Auto в Батуми: справа на подъёмнике висит тёмный кроссовер или седан, рядом на бетонном полу стоит красная гидравлическая стойка / подъёмник, мастер в чёрной футболке и чёрных перчатках спокойно проверяет узел подвески с переноской. Слева — спокойная притемнённая зона мастерской с приглушённым светом.
- **Промпт Text-to-Video (EN — documentary realism):**
  `Authentic documentary-style cinematic shot inside a real working independent auto repair garage in Batumi, Georgia. Textured grey painted concrete-block walls, realistic matte weathered workshop concrete floor (NOT shiny, NOT sterile luxury showroom), overhead cool white LED tube fixtures, dark red hydraulic lift posts and subtle red workshop details in the background. Composition rule: the left 55% of the frame is shadowed dim workshop interior negative space for legible white website text overlay; on the right third of the frame, a mid-2010s sedan sits elevated on a hydraulic lift while a real mechanic in a plain black t-shirt and black nitrile gloves calmly inspects the front control arm and brake assembly using a handheld LED inspection lamp. Natural slow camera drift right, 35mm documentary lens, realistic grain and skin texture, authentic garage atmosphere, no text, no brand logos, no readable license plates.`
- **Промпт Image-to-Video от реального постера (EN):**
  `Animate this real auto workshop photo smoothly over 6 seconds: gentle natural handheld stabilizer push-in toward the car bay on the right while keeping the left side dark and calm. The mechanic slowly moves the inspection work light under the fender, subtle natural air and ambient light play in the garage doorway, realistic non-glossy workshop texture.`
- **Negative Prompt (EN):**
  `sterile luxury dealership, mirror floor, glossy 3D CGI, showroom, bright white clinical walls, plastic look, text, watermark, Instagram captions, brand logo, readable license plate, shaky extreme jitter, fast cuts`

---

## 4. Сцена 1B — Главный Hero-фон (Mobile `9:16`, 6–8 сек)

- **Идея кадра:** вертикальная съёмка в том же реальном боксе (как ваши вертикальные Reels с мастером на фоне подъёмника). Верхние 60% — спокойный приглушённый верх бокса (тёмный потолок/проём), внизу — автомобиль на подъёмнике и мастер с инструментом.
- **Промпт Text-to-Video (EN):**
  `Vertical 9:16 authentic documentary shot inside a real independent auto repair garage in Batumi. The top 60% of the frame is dimly lit textured garage ceiling and upper wall shadows reserved for website UI text overlay. In the lower 40% of the frame, an everyday car sits elevated on a dark red two-post hydraulic lift while a mechanic in a plain black t-shirt and black nitrile gloves checks the lower suspension alongside a red hydraulic transmission jack on the worn matte concrete floor. Natural overhead LED lighting, slight calm camera glide, realistic candid workshop look, 35mm lens, zero text, zero logos, zero license plates.`
- **Negative Prompt (EN):**
  `sterile dealership, glossy mirror floor, neon pink, CGI look, text, captions, watermark, license plate`

---

## 5. Сцена 2 — Баннер «Диагностика и автоэлектрика» (`16:9`, 5–6 сек)

- **Опорный постер для Image-to-Video:** [diagnostics-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/diagnostics-poster.jpg)
- **Идея кадра (как ваш популярный Reel «Автоэлектрик в Batumi» с 139 тыс. просмотров):** справа диагност-автоэлектрик в чёрной футболке и перчатках сидит в салоне авто или у рабочего стола с осциллографом/ноутбуком и профессиональным OBD-сканером в прорезиненном красно-чёрном корпусе, проверяет живые графики и контакты.
- **Промпт Text-to-Video (EN):**
  `Authentic candid documentary close-up inside a real Batumi auto electrical & diagnostics bay. Left 55% of the frame is dark out-of-focus workshop background for text readability. On the right side, an experienced automotive electrician in a plain black t-shirt and black nitrile gloves holds a rugged red-and-black OBD diagnostic tablet next to an open car door / engine bay, examining glowing live telemetry graphs (abstract curves only, zero readable words) while checking a wiring connector. Natural warm work lamp mixed with cool overhead LED garage light, authentic slightly gritty workshop atmosphere, gentle smooth rack focus from tablet to engine wiring, 35mm documentary style, no text, no logos.`
- **Промпт Image-to-Video от постера (EN):**
  `Animate smoothly over 5 seconds: calm gentle camera drift while the technician taps the diagnostic tablet screen and glances toward the engine bay, subtle natural focus shift and soft workshop light reflection on gloved hands and dashboard trim.`
- **Negative Prompt (EN):**
  `sci-fi hologram, sterile white laboratory, readable text on tablet, brand names, cartoon fingers, mirror floor`

---

## 6. Сцена 3 — Баннер «Запчасти по VIN — заказ и подбор» (`16:9`, 5–6 сек)

- **Опорный постер для Image-to-Video:** [parts-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/parts-poster.jpg)
- **Идея кадра (как ваш пост «Автозапчасти — заказ и подбор»):** тёмный рабочий прилавок/верстак реального СТО: слева полутень, справа — новый вентилируемый тормозной диск, ступица/ШРУС, воздушный фильтр, ролик/ремень, генератор и канистры/коробки нейтральных цветов. Без яркого рекламного глянца, естественный свет приёмки/бокса.
- **Промпт Text-to-Video (EN):**
  `Authentic natural studio-style slider shot across a real dark matte auto parts counter inside an independent service shop. Left side foreground falls into soft shadow for white text legibility. On the right side, crisp brand-new mechanical replacement parts are arranged cleanly on the bench: a steel brake rotor, brake pads, an alternator, suspension control arm, new timing belt kit, and orange pleated air filter. Balanced overhead workshop lighting with a subtle warm deep crimson #AD2424 rim reflection from the shop sign off-camera. Ultra-smooth low slider motion left-to-right, shallow depth of field, tactile real steel and rubber textures, no brand labels, no readable barcodes or text.`
- **Промпт Image-to-Video от постера (EN):**
  `Calm 5-second motorized slider glide across the arranged brake disc, alternator, and suspension parts on the dark counter; soft natural specular highlights glide slowly across brushed steel edges, photorealistic real shop atmosphere.`
- **Negative Prompt (EN):**
  `readable brand names, Bosch logo, Mahle logo, text stickers, cardboard mess, cheap CGI, neon blue`

---

## 7. Сцена 4 — Баннер «Сварка, пресс и сложная механика» (`16:9`, 5–6 сек)

- **Опорный постер для Image-to-Video:** [equipment-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/equipment-poster.jpg)
- **Идея кадра (прямо из ваших Reels со сваркой и пайкой жгутов):** два варианта реальной мужской работы в боксе (оба выглядят максимально честно и живо, хорошо читаются белые карточки поверх тёмного фона):
  - **Вариант А (Сварка полуавтоматом в полутьме — очень живой кадр из вашей ленты):** мастер в сварочной маске и перчатках варит выхлоп/металл под машиной или на верстаке в бетонном боксе, мягкий сноп оранжево-красных искр уходит вниз на тёмный бетонный пол.
  - **Вариант Б (Точная механика / пайка / пресс):** мастер в чёрных перчатках крупным планом работает с гидравлическим прессом / проводкой разъёма при локальном свете фонаря.
- **Промпт Text-to-Video — Вариант А (Сварка, EN):**
  `Documentary slow-motion shot inside a dark real concrete-walled Batumi repair bay. A mechanic wearing dark workwear, welding gloves, and a protective helmet is MIG welding a stainless exhaust pipe under a vehicle on a lift. Warm golden-amber welding arc illuminates the steel pipe, textured garage wall, and shower of sparks drifting cleanly downward onto the dark floor. Even moody dark exposure across the frame so overlaid white text cards stay crisp and easy to read. Calm slight dolly push, 35mm real-camera look, zero logos, zero text.`
- **Промпт Image-to-Video от постера (EN):**
  `Animate the workshop equipment scene over 5 seconds with gentle slow-motion camera drift; warm spark light / workshop lamp shimmers naturally on steel tools and hydraulic press frame while keeping exposure dark and even.`
- **Negative Prompt (EN):**
  `bright white overexposed flare in center, clean sterile white studio, text, watermark, distorted helmet or hands`

---

## 8. Сцена 5 — Вертикальное видео «Видеоотчёт в WhatsApp с подъёмника» (`9:16`, 4–5 сек)

- **Опорный постер для Image-to-Video:** [report-poster.jpg](file:///c:/Users/voidek/projects/gla/public/img/posters/report-poster.jpg)
- **Идея кадра (живой Reels / отчёт клиенту):** вид с камеры смартфона мастера снизу вверх под автомобилем на подъёмнике: рука в чёрной нитриловой перчатке с маленьким фонариком показывает на новый рычаг/сайлентблок и переходит на суппорт и тормозной диск. **Никакого киношного лоска** — честная съёмка «как сняли на телефон и сразу скинули клиенту».
- **Промпт Text-to-Video (EN):**
  `Authentic vertical 9:16 first-person smartphone POV clip recorded underneath a regular passenger car raised on a lift inside a real busy auto service bay. A mechanic's hand in a black nitrile glove holds a compact LED flashlight, pointing at a newly fitted aluminum control arm and clean ball joint bolted into a realistic everyday underbody (normal dusty wheel well, realistic bolts), then calmly pans slightly to the new brake rotor and caliper assembly. Genuine slight natural handheld camera feel without jarring shake, realistic smartphone dynamic range, zero text, zero WhatsApp UI stickers.`
- **Промпт Image-to-Video от постера (EN):**
  `Animate as a natural 4-second handheld smartphone inspection video from under the lift: subtle realistic hand movement and LED flashlight sweep from the new control arm bushing over to the brake rotor and caliper.`
- **Negative Prompt (EN):**
  `hollywood color grade, sterile CGI underbody, WhatsApp overlay icons, text captions, extreme motion blur, watermark`

---

## 9. Как залить клипы (из Reels или AI) на сайт за 1 команду

1. Положите 1 или несколько файлов в папку `raw-video/` в корне проекта:
   - `raw-video/hero.mp4`
   - `raw-video/hero-mobile.mp4`
   - `raw-video/diagnostics.mp4`
   - `raw-video/vin-parts.mp4`
   - `raw-video/equipment.mp4`
   - `raw-video/whatsapp-report.mp4`
   *(Если берёте готовый Reels без текста с длительностью 15+ сек — предварительно обрежьте нужные 5–7 сек; звук вырезается автоматически при оптимизации).*
2. Запустите:
   ```bash
   npm run media:optimize
   ```
   Скрипт [optimize-media.mjs](file:///c:/Users/voidek/projects/gla/scripts/optimize-media.mjs) сам создаст оптимизированные `.mp4` (H.264, `faststart`), `.webm` (VP9) и `-poster.webp` в `public/video/`, а сайт подключит их автоматически.
