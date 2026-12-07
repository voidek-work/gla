# ТЗ на генерацию видео-сцен для `sto-batumi.ge`

Документ содержит сценарии, технические требования, безопасные зоны под текст и готовые промпты для генерации **5 видео-сцен** (Runway Gen-3 / Kling / Veo / Luma).

---

## 1. Единая визуальная эстетика и техтребования

- **Стиль:** современный чистый европейский автосервис в сумерках, глубокий тёмный графит (`#0F1115`), холодный верхний студийный LED-свет и деликатные красные рефлексы (`#AD2424`). Никакой «гаражной грязи», хаоса, случайного текста или чужих логотипов.
- **Форматы доставки в веб (на каждую сцену):**
  1. `scene-X.mp4` — H.264 (High Profile, `yuv420p`, без аудио, `-movflags +faststart`).
  2. `scene-X.webm` — VP9 (для лёгкого стриминга в Chrome/Firefox).
  3. `scene-X-poster.webp` — первый кадр в `.webp` (`< 80 КБ`) для мгновенной отрисовки до загрузки видео.
- **Целевой вес:** Hero — до `3.5–5 МБ`; баннеры — до `2–3 МБ`; вертикальный видеоотчёт — до `1 МБ`.

---

## 2. Сцена 1 — Главный Hero-фон (Первый экран)

- **Куда вставляется:** `<VideoBackground data-video-slot="hero" />` в `HeroVideo.astro` (`/public/video/hero.mp4`, `/public/video/hero-mobile.mp4`).
- **Формат:** `16:9` (1920×1080, Desktop) + `9:16` (1080×1920, Mobile), **6–8 сек**, плавный slow-motion.
- **Композиция и безопасная зона:**
  - Автомобиль на гидравлическом подъёмнике и мастер смещены в **правую треть** кадра (на мобильной версии — в **среднюю/нижнюю часть**).
  - **Левая половина** (и верхняя часть на мобильном) уходит в мягкую тёмную расфокусировку (боке) — здесь располагаются H1, живой бейдж свободного окна и кнопки CTA.
- **Промпт (EN):**
  `Cinematic slow-motion shot inside a spotless modern high-end European auto repair shop at dusk. Dark graphite walls, clean concrete floor, cool overhead studio LED strip lights with subtle deep crimson red accent lighting in the background. On the right side of the frame, a sleek dark sedan is elevated on a modern hydraulic lift while a focused mechanic in clean dark workwear inspects the wheel suspension with an inspection lamp. Smooth slow camera dolly movement, shallow depth of field, left side of frame softly darkened for text space, photorealistic, 35mm lens, anamorphic bokeh, ultra clean atmosphere, no text, no logos.`

---

## 3. Сцена 2 — Баннер «Диагностика и проверка авто перед покупкой»

- **Куда вставляется:** `PrePurchaseBanner.astro` и шапка страницы `/{lang}/pre-purchase/` (`data-video-slot="diagnostics"`, `/public/video/diagnostics.mp4`).
- **Формат:** `21:9` или `16:9` (1920×1080), **5–6 сек**.
- **Сюжет:** Крупный план: современный диагностический планшет в руках мастера в чистых чёрных нитриловых перчатках рядом с открытым капотом чистого моторного отсека. На экране планшета мягко светятся графики осциллограммы / телеметрии (красно-белые акценты). Плавный перевод фокуса (rack focus) с планшета на двигатель.
- **Промпт (EN):**
  `Close-up cinematic video of a skilled automotive technician holding a sleek modern diagnostic tablet next to an open hood of a clean modern car engine bay. Subtle glowing UI graphs and red-white telemetry data reflected softly on the mechanic's gloved hands. Moody dark workshop lighting, crisp metallic reflections on engine components, smooth rack focus from tablet screen to the engine, high-tech precision feel, 4k photorealistic, slow motion, no readable text.`

---

## 4. Сцена 3 — Баннер «Точный подбор запчастей по VIN» (под сайт запчастей)

- **Куда вставляется:** `VinPartsBanner.astro` (`data-video-slot="vin-parts"`, `/public/video/vin-parts.mp4`).
- **Формат:** `16:9` (1920×1080), **5–6 сек**.
- **Сюжет:** Студийный макро-пролёт (slider shot) над идеально выложенными на тёмном матовом верстаке новыми блестящими деталями: вентилируемый тормозной диск, алюминиевый рычаг подвески, новый ШРУС, комплект роликов/ремня ГРМ, масляный фильтр. Контрастный контровой свет и тонкий красный рефлекс на гранях металла. Левая/нижняя часть слегка затемнена под текст.
- **Промпт (EN):**
  `Studio macro cinematic slider shot gliding smoothly over brand-new gleaming automotive replacement parts neatly arranged on a dark matte charcoal workbench: ventilated brake rotor, metallic suspension control arm, precision CV joint, timing belt kit, and oil filter. Dramatic rim lighting with subtle deep red specular highlights on machined steel edges, shallow depth of field, luxury commercial automotive aesthetic, ultra sharp textures, slow motion, no brand logos.`

---

## 5. Сцена 4 — Баннер «Сложный ремонт и оборудование»

- **Куда вставляется:** `EquipmentAndProcess.astro` (`data-video-slot="equipment"`, `/public/video/equipment.mp4`).
- **Формат:** `16:9` (1920×1080), **5–6 сек**.
- **Вариант А (инженерная точность — рекомендуется для основного фона):**
  `Cinematic slow-motion close-up of mechanic hands in clean black nitrile gloves precisely tightening bolts on a spotless aluminum car engine cylinder head using a chrome torque wrench. Dark moody modern garage background, crisp directional key light catching polished metal and precision tools, slight atmospheric depth, feeling of engineering mastery and cleanliness, 35mm lens, photorealistic.`
- **Вариант Б (эффектный акцент — сварка выхлопа):**
  `Ultra slow-motion cinematic shot of precision MIG welding on a stainless steel car exhaust pipe in a dark modern workshop. Dramatic warm golden-red sparks cascading slowly across a deep charcoal #0F1115 dark background, bright welding arc illuminating a professional helmet visor, high contrast commercial cinematography, shallow depth of field.`

---

## 6. Сцена 5 — Вертикальное видео «Видеоотчёт с подъёмника в WhatsApp»

- **Куда вставляется:** внутрь интерактивного макета смартфона в `TransparentRepair.astro` (`data-video-slot="whatsapp-report"`, `/public/video/report.mp4`).
- **Формат:** `9:16` (540×960, до `1 МБ`), **4–5 сек**.
- **Сюжет:** От первого лица (POV со смартфона мастера): мастер в перчатках подсвечивает маленьким LED-фонариком новый блестящий рычаг/сайлентблок на подъёмнике и плавно переводит камеру на собранный тормозной узел — эффект живого отчёта клиенту в WhatsApp.
- **Промпт (EN):**
  `Authentic first-person smartphone POV video inside a bright clean car service bay underneath a car on a lift. A mechanic's gloved hand points a small LED flashlight at a brand-new shiny aluminum suspension control arm and brake assembly just installed, gently panning to show spotless workmanship. Realistic handheld natural motion, crisp focus, genuine trustworthy car inspection report look.`

---

## 7. Команды оптимизации через `ffmpeg` (для Этапа 3)

```bash
# MP4 (H.264, без звука, 720p/1080p, быстрый старт)
ffmpeg -i input.mp4 -an -c:v libx264 -profile:v high -crf 25 -preset slow -pix_fmt yuv420p -movflags +faststart -vf "scale='min(1920,iw)':-2" output.mp4

# WebM (VP9, без звука)
ffmpeg -i input.mp4 -an -c:v libvpx-vp9 -crf 33 -b:v 0 -vf "scale='min(1920,iw)':-2" output.webm

# Постер WebP (1-й кадр)
ffmpeg -i input.mp4 -vframes 1 -q:v 80 output-poster.webp
```
