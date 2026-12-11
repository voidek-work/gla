import { expect, test } from '@playwright/test';

test.describe('UTF-8 prescan, SEO tags, and multilingual rendering', () => {
  const locales = [
    {
      path: '/ru/',
      expectedH1: 'Честный мультибрендовый автосервис в Батуми',
      expectedLang: 'ru',
    },
    {
      path: '/ka/',
      expectedH1: 'პატიოსანი მულტიბრენდული ავტოსერვისი ბათუმში',
      expectedLang: 'ka',
    },
    {
      path: '/en/',
      expectedH1: 'Honest Multibrand Auto Repair in Batumi',
      expectedLang: 'en',
    },
  ];

  for (const loc of locales) {
    test('renders ' + loc.path + ' with <meta charset="UTF-8"> in first 256 bytes and valid SEO', async ({
      page,
      request,
    }) => {
      const rawRes = await request.get(loc.path);
      expect(rawRes.status()).toBe(200);
      const rawHtml = await rawRes.text();

      const charsetPos = rawHtml.toLowerCase().indexOf('charset="utf-8"');
      expect(charsetPos).toBeGreaterThan(-1);
      expect(charsetPos).toBeLessThan(256);
      expect(rawHtml).not.toContain('jivo.ru');
      expect(rawHtml).toContain('AW-17780051605');
      expect(rawHtml).toContain('106242234');
      expect(rawHtml).toContain('1623774355352228');

      await page.goto(loc.path, { waitUntil: 'load' });
      const htmlLang = await page.locator('html').getAttribute('lang');
      expect(htmlLang).toBe(loc.expectedLang);

      const h1Text = (await page.locator('main h1').first().textContent())?.trim();
      expect(h1Text).toBe(loc.expectedH1);

      // Assert zero mojibake markers
      const bodyText = (await page.locator('body').textContent()) || '';
      expect(bodyText).not.toContain('\uFFFD');
      expect(bodyText).not.toContain('Р§Р');
      expect(bodyText).not.toContain('РџР');

      // Check hreflang & JSON-LD
      await expect(page.locator('link[rel="alternate"][hreflang="ka"]')).toHaveCount(1);
      await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
    });
  }
});

test.describe('Responsive layout and navigation', () => {
  test('has no horizontal overflow and header CTA is visible at 1280x800 and 1024x768', async ({ page }) => {
    for (const vp of [
      { width: 1280, height: 800 },
      { width: 1024, height: 768 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/ru/', { waitUntil: 'load' });

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);

      const bookBtn = page.locator('header [data-open-booking="header"]');
      await expect(bookBtn).toBeVisible();
      const box = await bookBtn.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width);

      const locationBar = page.locator('.hero-location-bar');
      await expect(locationBar).toBeVisible();
      await expect(locationBar).toContainText('112 Nevrestan Shashikashvili, Batumi');
      await expect(locationBar.locator('a[href*="maps.app.goo.gl"]')).toBeVisible();
      await expect(locationBar.locator('a[href*="yandex.ru/maps"]')).toBeVisible();
      const locBox = await locationBar.boundingBox();
      expect(locBox).not.toBeNull();
      expect(locBox!.y + locBox!.height).toBeLessThanOrEqual(vp.height);

      const glassDock = page.locator('.hero-glass-dock');
      const dockBox = await glassDock.boundingBox();
      expect(dockBox).not.toBeNull();
      const kpis = glassDock.locator('.hero-kpi');
      const kpiCount = await kpis.count();
      expect(kpiCount).toBe(4);
      for (let i = 0; i < kpiCount; i++) {
        const kpiBox = await kpis.nth(i).boundingBox();
        expect(kpiBox).not.toBeNull();
        expect(kpiBox!.x + kpiBox!.width).toBeLessThanOrEqual(dockBox!.x + dockBox!.width + 1);
      }
    }

    // Verify laptop hero fills 1366x768 viewport cleanly, calculator is sticky, and promo tiles align side-by-side
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/ru/', { waitUntil: 'load' });
    await expect(page.locator('#promotions-list .promo-tile-offer [data-open-booking="promo-card"]')).toBeVisible();

    const layoutMetrics = await page.evaluate(() => {
      const hero = document.querySelector('.hero-section') as HTMLElement | null;
      const header = document.querySelector('.site-header') as HTMLElement | null;
      const calcSummary = document.querySelector('.calc-summary') as HTMLElement | null;
      const priceSection = document.querySelector('#prices') as HTMLElement | null;
      const tiles = Array.from(document.querySelectorAll('#promotions-list .promo-tile')) as HTMLElement[];
      const t0 = tiles[0]?.getBoundingClientRect();
      const t1 = tiles[1]?.getBoundingClientRect();
      return {
        heroBottom: (header?.offsetHeight || 0) + (hero?.offsetHeight || 0),
        calcPosition: calcSummary ? getComputedStyle(calcSummary).position : '',
        priceOverflow: priceSection ? getComputedStyle(priceSection).overflow : '',
        tileCount: tiles.length,
        tile0Top: t0 ? Math.round(t0.top) : -1,
        tile1Top: t1 ? Math.round(t1.top) : -2,
        tile0Height: t0 ? Math.round(t0.height) : 0,
        tile1Height: t1 ? Math.round(t1.height) : -1,
      };
    });
    expect(layoutMetrics.heroBottom).toBeGreaterThanOrEqual(740);
    expect(layoutMetrics.heroBottom).toBeLessThanOrEqual(780);
    expect(layoutMetrics.calcPosition).toBe('sticky');
    expect(layoutMetrics.priceOverflow).not.toBe('hidden');
    expect(layoutMetrics.tileCount).toBeGreaterThanOrEqual(2);
    expect(layoutMetrics.tile0Top).toBe(layoutMetrics.tile1Top);
    expect(layoutMetrics.tile0Height).toBe(layoutMetrics.tile1Height);
    // Check @sto_batumi live Reels showcase renders with Instagram link
    const instaStrip = page.locator('.insta-strip');
    await expect(instaStrip).toBeVisible();
    await expect(instaStrip.locator('a[href="https://www.instagram.com/sto_batumi/"]').first()).toBeVisible();
  });

  test('navigates all Stage 1 hub pages and preserves path on language switch', async ({ page }) => {
    for (const sub of ['services/', 'brands/', 'prices/', 'pre-purchase/']) {
      const res = await page.goto('/ru/' + sub, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('main h1').first()).toBeVisible();
    }

    await page.goto('/ru/prices/', { waitUntil: 'load' });
    await page.locator('.lang-switcher a[data-set-lang="en"]').click();
    await expect(page).toHaveURL(/\/en\/prices\/$/);
    await expect(page.locator('main h1').first()).toContainText('Maintenance & Repair Calculator');
  });

  test('mobile burger menu fits inside header and opens full-height drawer at 320px, 375px, and 390px', async ({
    page,
  }) => {
    const viewports = [
      { width: 320, height: 568 },
      { width: 375, height: 667 },
      { width: 390, height: 844 },
    ];
    for (const lang of ['ru', 'ka', 'en']) {
      await page.goto(`/${lang}/`, { waitUntil: 'domcontentloaded' });
      for (const vp of viewports) {
        await page.setViewportSize(vp);

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);

        const burger = page.locator('#header-burger-btn');
        await expect(burger).toBeVisible();
        const burgerBox = await burger.boundingBox();
        expect(burgerBox).not.toBeNull();
        expect(burgerBox!.x).toBeGreaterThanOrEqual(0);
        expect(burgerBox!.x + burgerBox!.width).toBeLessThanOrEqual(vp.width + 1);
        expect(burgerBox!.width).toBeGreaterThanOrEqual(36);

        const langBox = await page.locator('.lang-switcher').boundingBox();
        const logoBox = await page.locator('.brand-logo').boundingBox();
        const actionsBox = await page.locator('.header-actions').boundingBox();
        expect(langBox).not.toBeNull();
        expect(logoBox).not.toBeNull();
        expect(actionsBox).not.toBeNull();
        expect(langBox!.x + langBox!.width).toBeLessThanOrEqual(burgerBox!.x + 1);
        expect(logoBox!.x + logoBox!.width).toBeLessThanOrEqual(actionsBox!.x + 1);

        await burger.click();
        const drawer = page.locator('#mobile-drawer');
        await expect(drawer).toBeVisible();
        await expect(page.locator('html')).toHaveClass(/drawer-open/);

        const drawerBox = await drawer.boundingBox();
        expect(drawerBox).not.toBeNull();
        expect(drawerBox!.height).toBeGreaterThanOrEqual(vp.height - 80);

        const drawerCta = drawer.locator('[data-open-booking="mobile-drawer"]');
        await expect(drawerCta).toBeVisible();
        const ctaBox = await drawerCta.boundingBox();
        expect(ctaBox).not.toBeNull();
        expect(ctaBox!.x + ctaBox!.width).toBeLessThanOrEqual(vp.width + 1);

        await page.keyboard.press('Escape');
        await expect(drawer).toBeHidden();
        await expect(page.locator('html')).not.toHaveClass(/drawer-open/);
      }
    }

    // Verify scroll lock & sticky header while drawer is open after scrolling down
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/ru/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' as ScrollBehavior }));
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(scrollBefore).toBeGreaterThan(0);

    await page.locator('#header-burger-btn').click();
    const drawer = page.locator('#mobile-drawer');
    await expect(drawer).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/drawer-open/);

    const headerBox = await page.locator('.site-header').boundingBox();
    expect(headerBox).not.toBeNull();
    expect(Math.abs(headerBox!.y)).toBeLessThanOrEqual(1);

    await page.mouse.move(200, 300);
    await page.mouse.wheel(0, 600);
    await page.keyboard.press('PageDown');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(150);
    const scrollWhileOpen = await page.evaluate(() => window.scrollY);
    expect(scrollWhileOpen).toBe(scrollBefore);
    const headerBoxAfterScroll = await page.locator('.site-header').boundingBox();
    expect(headerBoxAfterScroll).not.toBeNull();
    expect(Math.abs(headerBoxAfterScroll!.y)).toBeLessThanOrEqual(1);

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/drawer-open/);
    const scrollAfterClose = await page.evaluate(() => window.scrollY);
    expect(scrollAfterClose).toBe(scrollBefore);
  });
});

test.describe('CRO Interactive Flows & Widgets', () => {
  test('SymptomChecker switches symptoms and opens BookingWidget with context', async ({ page }) => {
    await page.goto('/ru/', { waitUntil: 'load' });

    const heaterTab = page.locator('.symptom-pill', { hasText: 'Плохо греет печка' });
    await heaterTab.click();
    await expect(page.locator('.symptom-result h3')).toContainText('Плохо греет печка');

    await page.locator('.symptom-result button.btn-primary').click();
    const dialog = page.locator('.modal-dialog');
    await expect(dialog).toBeVisible();
  });

  test('PriceCalculator computes total and transfers items to BookingWidget', async ({ page }) => {
    await page.goto('/ru/', { waitUntil: 'load' });

    const calcTotal = page.locator('.calc-total-num');
    await expect(calcTotal).toContainText('40 ₾');

    const chassisCheckbox = page.locator('.calc-item', { hasText: 'Диагностика ходовой части' });
    await chassisCheckbox.click();
    await expect(calcTotal).toContainText('70 ₾');

    await page.locator('.calc-summary button.btn-primary').click();
    await expect(page.locator('.modal-dialog')).toBeVisible();
    await expect(page.locator('.modal-dialog')).toContainText('70 ₾');
  });

  test('BookingWidget completes streamlined 2-step booking flow against backend API', async ({ page }) => {
    await page.goto('/ru/', { waitUntil: 'load' });

    await page.locator('header [data-open-booking="header"]').click();
    const dialog = page.locator('.modal-dialog');
    await expect(dialog).toBeVisible();

    // Step 1: Service & Date/Time slots load directly with localized date pills
    await expect(dialog.locator('text=Загружаем свободное время')).toHaveCount(0);
    const firstDatePill = dialog.locator('[data-booking-date]').first();
    await expect(firstDatePill).toBeVisible();
    const dateLabel = (await firstDatePill.textContent()) || '';
    expect(dateLabel.trim()).not.toMatch(/^\d{2}-\d{2}$/);
    expect(dateLabel).toMatch(/Сегодня|Завтра|Пн|Вт|Ср|Чт|Пт/);

    await dialog.locator('button', { hasText: 'Далее' }).click();

    // Step 2: Vehicle & Contact info on one screen
    await dialog.locator('input[placeholder="Например, Toyota"]').fill('Toyota');
    await dialog.locator('input[placeholder="Например, Prius 2018"]').fill('Prius 2018');
    await dialog.locator('input[placeholder="Александр"]').fill('Дмитрий');
    await dialog.locator('input[type="tel"]').fill('+995591123456');

    await dialog.locator('button', { hasText: 'Подтвердить запись' }).click();
    await expect(dialog).toContainText('Вы записаны!');
    await expect(dialog).toContainText('MOCK-');
    const dialogText = await dialog.innerText();
    expect(dialogText).not.toMatch(/202\d-\d{2}-\d{2}/);
    await expect(dialog.locator('button', { hasText: 'Добавить в календарь' })).toBeVisible();
  });

  test('Shows manager clarification prompt instead of fake slots when slots API is unavailable', async ({ page }) => {
    await page.route('**/api/booking/slots*', (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unavailable' }),
      })
    );

    await page.goto('/ru/', { waitUntil: 'load' });
    await expect(page.locator('#hero-slot-text')).toContainText('уточните у менеджера');

    await page.locator('header [data-open-booking="header"]').click();
    const dialog = page.locator('.modal-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('уточните удобное время у менеджера');
    await expect(dialog.locator('[data-slots-ask-manager]')).toBeVisible();
    await expect(dialog).not.toContainText('Утро (10:00–13:00)');
  });

  test('WhatsAppChatWidget sends message and receives live SSE manager reply', async ({ page }) => {
    await page.goto('/ru/', { waitUntil: 'load' });

    await page.locator('.chat-launcher-btn').click();
    const chatWin = page.locator('.chat-window');
    await expect(chatWin).toBeVisible();

    // Check WhatsApp fallback link
    const waLink = chatWin.locator('a', { hasText: 'Открыть в WhatsApp' });
    await expect(waLink).toHaveAttribute('href', /https:\/\/wa\.me\/995591545105/);

    // Save WhatsApp phone
    await chatWin.locator('input[type="tel"]').fill('+995591555666');
    await chatWin.locator('button', { hasText: 'Сохранить' }).click();
    await expect(chatWin).toContainText('+995591555666');
    await expect(chatWin.locator('[data-edit-chat-phone]')).toBeVisible();

    // Edit phone: test validation on invalid number, then save corrected number
    await chatWin.locator('[data-edit-chat-phone]').click();
    await chatWin.locator('input[type="tel"]').fill('1234');
    await chatWin.locator('button', { hasText: 'Сохранить' }).click();
    await expect(chatWin).toContainText('Укажите корректный номер');

    await chatWin.locator('input[type="tel"]').fill('+995591555777');
    await chatWin.locator('button', { hasText: 'Сохранить' }).click();
    await expect(chatWin).toContainText('+995591555777');
    await expect(chatWin.locator('[data-edit-chat-phone]')).toBeVisible();

    // Send message
    const msgInput = chatWin.locator('textarea[placeholder*="Напишите"]');
    await msgInput.fill('Нужна замена ШРУСа на Prius');
    await chatWin.locator('button[type="submit"]').click();

    await expect(chatWin.locator('.chat-msg.visitor')).toContainText('Нужна замена ШРУСа на Prius');
    // Mock backend pushes simulated manager reply after ~1.8s via SSE
    await expect(chatWin.locator('.chat-msg.manager').nth(1)).toContainText('Приняли ваш запрос', {
      timeout: 7000,
    });
  });

  test('Second Opinion CTA auto-expands chat textarea for long prefilled text', async ({ page }) => {
    await page.goto('/ru/', { waitUntil: 'load' });
    await page.locator('[data-open-chat="second-opinion"]').click();

    const textarea = page.locator('.chat-window textarea');
    await expect(textarea).toBeVisible();
    await expect(textarea).toHaveValue(/Проверить смету/i);
    const box = await textarea.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThan(44);
  });

  test('Mobile Sticky Bar works at 390x844', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/ru/', { waitUntil: 'load' });

    const sticky = page.locator('.sticky-mobile-bar');
    await expect(sticky).toBeVisible();

    await sticky.locator('[data-open-chat="sticky-bar"]').click();
    await expect(page.locator('.chat-window')).toBeVisible();
  });
});

test.describe('Stage 2 SEO Pages (Brands, Services, Targeted Combos)', () => {
  const seoRoutes = [
    { path: '/ru/brands/toyota/', expectedText: 'Toyota' },
    { path: '/ka/brands/toyota/', expectedText: 'Toyota' },
    { path: '/en/brands/toyota/', expectedText: 'Toyota' },
    { path: '/ru/services/cv-joint/', expectedText: 'ШРУС' },
    { path: '/ru/services/cylinder-head/', expectedText: '1200 ₾' },
    { path: '/ru/repair/vag-timing-chain/', expectedText: '800' },
  ];

  for (const route of seoRoutes) {
    test('renders SEO route ' + route.path + ' with charset, FAQPage JSON-LD, and no overflow', async ({
      page,
      request,
    }) => {
      const rawRes = await request.get(route.path);
      expect(rawRes.status()).toBe(200);
      const html = await rawRes.text();
      expect(html.toLowerCase().indexOf('charset="utf-8"')).toBeLessThan(256);
      expect(html).toContain('FAQPage');
      expect(html).toContain('Service');

      await page.goto(route.path, { waitUntil: 'load' });
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.locator('main')).toContainText(route.expectedText);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
      );
      expect(overflow).toBe(true);
    });
  }

  test('brand page prefills BookingWidget with car make and preserves slug across language switch', async ({
    page,
  }) => {
    await page.goto('/ru/brands/toyota/', { waitUntil: 'load' });

    await page.locator('[data-open-booking="brand-page"]').click();
    const dialog = page.locator('.modal-dialog');
    await expect(dialog).toBeVisible();

    // Advance to Step 2 and check Toyota is prefilled
    await dialog.locator('button', { hasText: 'Далее' }).click();
    await expect(dialog.locator('input[placeholder="Например, Toyota"]')).toHaveValue('Toyota');
    await dialog.locator('button[aria-label="Закрыть"]').click();

    // Language switch on service node page preserves exact slug
    await page.goto('/ru/services/cv-joint/', { waitUntil: 'load' });
    await page.locator('.lang-switcher a[data-set-lang="ka"]').click();
    await expect(page).toHaveURL(/\/ka\/services\/cv-joint\/$/);
    await expect(page.locator('main h1').first()).toContainText('ყუმბარის');
  });

  test('preserves brand context when navigating from brand page to dedicated combo or service page', async ({
    page,
  }) => {
    await page.goto('/ru/brands/toyota/', { waitUntil: 'load' });

    await expect(page.locator('main')).toContainText('Востребованные услуги для Toyota');

    // Featured service with a dedicated static SEO combo links straight to /repair/
    const comboLink = page.locator('a[href="/ru/repair/toyota-brakes-service/"]');
    await expect(comboLink).toBeVisible();
    await comboLink.click();

    await expect(page).toHaveURL(/\/ru\/repair\/toyota-brakes-service\/$/);
    const comboCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(comboCanonical).toBe('https://sto-batumi.ge/ru/repair/toyota-brakes-service/');
    await expect(page.locator('main h1').first()).toContainText('Toyota');

    // Featured service without a dedicated combo carries ?brand=toyota to /services/
    await page.goto('/ru/brands/toyota/', { waitUntil: 'load' });
    const svcLink = page.locator('a[href="/ru/services/complex-diagnostics/?brand=toyota"]');
    await expect(svcLink).toBeVisible();
    await svcLink.click();

    await expect(page).toHaveURL(/\/ru\/services\/complex-diagnostics\/\?brand=toyota$/);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe('https://sto-batumi.ge/ru/services/complex-diagnostics/');

    const bar = page.locator('#gla-brand-context-bar');
    await expect(bar).toBeVisible();
    await expect(bar).toContainText('Toyota');
    await expect(bar).toContainText('Prius');
    await expect(page.locator('#gla-service-h1')).toContainText('Toyota');
    await expect(page.locator('#gla-service-breadcrumbs a[href="/ru/brands/toyota/"]')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
    );
    expect(overflow).toBe(true);

    // BookingWidget shows Toyota in Step 1 summary and prefills brand input on Step 2
    await page.locator('[data-open-booking="service-page"]').click();
    const dialog = page.locator('.modal-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Toyota');
    await dialog.locator('button', { hasText: 'Далее' }).click();
    await expect(dialog.locator('input[placeholder="Например, Toyota"]')).toHaveValue('Toyota');
    await dialog.locator('button[aria-label="Закрыть"]').click();

    // WhatsApp VIN chat prefills prompt with Toyota
    await page.locator('[data-open-chat="service-vin"]').click();
    const chatWin = page.locator('.chat-window');
    await expect(chatWin).toBeVisible();
    await expect(chatWin.locator('textarea')).toHaveValue(/Toyota/);
    await chatWin.locator('button[aria-label="Close chat"]').click();

    // Language switch preserves ?brand=toyota
    await page.locator('.lang-switcher a[data-set-lang="en"]').click();
    await expect(page).toHaveURL(/\/en\/services\/complex-diagnostics\/\?brand=toyota$/);
    await expect(page.locator('#gla-service-h1')).toContainText('Toyota');

    // Reset clears brand context cleanly
    await page.locator('#gla-brand-reset-btn').click();
    await expect(page).toHaveURL(/\/en\/services\/complex-diagnostics\/$/);
    await expect(page.locator('#gla-brand-context-bar')).toBeHidden();
    await expect(page.locator('#gla-service-h1')).not.toContainText('Toyota');
  });

  test('renders custom localized 404 page with noindex meta and recovery actions', async ({ page }) => {
    const resRu = await page.goto('/ru/non-existent-route-check/', { waitUntil: 'load' });
    expect(resRu?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('#gla-404-title')).toContainText('Страница не найдена');
    await expect(page.locator('#gla-404-home')).toHaveAttribute('href', '/ru/');

    const resEn = await page.goto('/en/non-existent-route-check/', { waitUntil: 'load' });
    expect(resEn?.status()).toBe(404);
    await expect(page.locator('#gla-404-title')).toContainText('Page Not Found');
    await expect(page.locator('#gla-404-home')).toHaveAttribute('href', '/en/');
    await expect(page.locator('#gla-404-services')).toHaveAttribute('href', '/en/services/');
  });
});
