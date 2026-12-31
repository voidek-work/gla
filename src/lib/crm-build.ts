import type { Lang, PriceCatalog, PriceItem, SiteSettings, SiteVacanciesPayload } from './types';

const MOCK_VACANCIES: SiteVacanciesPayload = {
  enabled: true,
  hrPhone: '+995 591 545 105',
  hrWhatsappNumber: '995591545105',
  hrTelegram: 'sto_batumi',
  items: [
    {
      id: 37,
      slug: 'avtomekhanik-motorist-v-sovremennyy-avtoservis-georgia-like-auto-batumi',
      title: 'Автомеханик-моторист в современный автосервис «Georgia Like Auto» (Батуми)',
      department: 'Ремзона',
      salary: 'Прозрачная выработка',
      schedule: '10:00 – 19:00',
      location: 'Батуми · район аэропорта',
      summary: 'Диагностика ДВС, ГРМ, ГБЦ, ремонт турбин и сварочные работы. Светлая ремзона, 3 подъёмника, кран 1.5 т, пресс 20 т.',
      blocks: [
        { type: 'heading', text: 'Что предстоит делать' },
        {
          type: 'list',
          items: [
            'Комплексная диагностика ДВС, замер компрессии, проверка дымогенератором и тест CO2.',
            'Замена ремней и цепей ГРМ, замена прокладок ГБЦ.',
            'Капитальный ремонт двигателей и ремонт турбин.',
          ],
        },
        { type: 'heading', text: 'Мы предлагаем' },
        {
          type: 'list',
          items: [
            'Прозрачный расчёт на основе выработки и официальное сотрудничество.',
            'Светлая ремзона, диагностические сканеры, специнструмент.',
          ],
        },
      ],
      updatedAt: '2026-12-13T10:00:00.000Z',
    },
    {
      id: 38,
      slug: 'avtomekhanik-khodovshchik-v-sovremennyy-avtoservis-georgia-like-auto-batumi',
      title: 'Автомеханик-ходовщик в современный автосервис «Georgia Like Auto» (Батуми)',
      department: 'Ремзона',
      salary: 'Прозрачная выработка',
      schedule: '10:00 – 19:00',
      location: 'Батуми · район аэропорта',
      summary: 'Диагностика подвески, замена амортизаторов, рычагов, рулевых реек, ШРУСов, перепрессовка сайлентблоков, тормозная система и ТО.',
      blocks: [
        { type: 'heading', text: 'Что предстоит делать' },
        {
          type: 'list',
          items: [
            'Комплексная диагностика подвески на подъёмнике.',
            'Замена узлов ходовой части и обслуживание тормозных систем.',
            'Плановое ТО и замена технических жидкостей.',
          ],
        },
      ],
      updatedAt: '2026-12-13T10:00:00.000Z',
    },
    {
      id: 47,
      slug: 'menedzher-po-podboru-avtozapchastey-zapchastist-v-avtoservis-georgia-like-auto-batumi',
      title: 'Менеджер по подбору автозапчастей / Запчастист',
      department: 'Запчасти и склад',
      salary: '1300 GEL + 8–10% от маржи',
      schedule: 'пн–пт с 10:00 до 19:00',
      location: 'Батуми · район аэропорта',
      summary: 'Подбор запчастей по VIN, работа с поставщиками и авторазборами, управление складом и снабжение ремзоны.',
      blocks: [
        { type: 'heading', text: 'Основные задачи' },
        {
          type: 'list',
          items: [
            'Снабжение механиков запчастями и расходниками.',
            'Подбор деталей по VIN, заказы у поставщиков и контроль доставки.',
            'Учёт и поддержание порядка на складе.',
          ],
        },
      ],
      updatedAt: '2026-12-13T10:00:00.000Z',
    },
  ],
};

let cachedBuildData: { settings: SiteSettings; prices: PriceCatalog } | null = null;
let cachedBuildPromise: Promise<{ settings: SiteSettings; prices: PriceCatalog }> | null = null;

const MOCK_SETTINGS: SiteSettings = {
  hourlyRateGel: 50,
  phone: '+995 591 545 105',
  whatsappNumber: '995591545105',
  address: '112 Nevrestan Shashikashvili, Batumi',
  partsSiteUrl: 'https://parts.sto-batumi.ge',
  mapsUrl: 'https://maps.app.goo.gl/8kb6Kq7EQt6SVVVCA',
  workingHours: {
    timezone: 'Asia/Tbilisi',
    days: [1, 2, 3, 4, 5],
    open: '10:00',
    close: '19:00',
    label: {
      ru: 'пн-пт с 10:00 до 19:00',
      ka: 'ორშ-პარ 10:00-19:00',
      en: 'Mon-Fri 10:00 - 19:00',
    },
  },
  stats: {
    repairsCount: 10000,
    liftsCount: 3,
    warrantyMonths: 6,
    cashbackMaxPercent: 7,
  },
  portal: {
    enabled: true,
    path: '/portal',
    publicUrl: 'https://sto-batumi.ge/portal',
  },
  booking: {
    slotStepMinutes: 60,
    defaultDurationMinutes: 60,
    minLeadMinutes: 60,
    quickServiceIds: [
      'complex_diagnostics',
      'chassis_diagnostics',
      'computer_diagnostics',
      'oil_change_engine',
    ],
  },
  vacancies: MOCK_VACANCIES,
};

const MOCK_PRICE_ITEMS: PriceItem[] = [
  // Diagnostics
  {
    id: 'complex_diagnostics',
    category: 'diagnostics',
    name: {
      ru: 'Комплексная диагностика (Ходовая + Компьютер + Осмотр)',
      ka: 'კომპლექსური დიაგნოსტიკა (სავალი + კომპიუტერი + დათვალიერება)',
      en: 'Complex Diagnostics (Chassis + Computer + Inspection)',
    },
    priceMin: 120,
    priceMax: 120,
    priceType: 'fixed',
    durationMinutes: 60,
    isPopular: true,
    inCalculator: true,
  },
  {
    id: 'chassis_diagnostics',
    category: 'diagnostics',
    name: {
      ru: 'Диагностика ходовой части (осмотр на подъёмнике)',
      ka: 'სავალი ნაწილის დიაგნოსტიკა (ამწეზე დათვალიერება)',
      en: 'Chassis Diagnostics (Lift Inspection)',
    },
    priceMin: 30,
    priceMax: 30,
    priceType: 'fixed',
    durationMinutes: 30,
    isPopular: true,
    inCalculator: true,
  },
  {
    id: 'computer_diagnostics',
    category: 'diagnostics',
    name: {
      ru: 'Компьютерная диагностика (чтение и сброс ошибок)',
      ka: 'კომპიუტერული დიაგნოსტიკა (შეცდომების წაკითხვა)',
      en: 'Computer Diagnostics (OBD Scan & Reset)',
    },
    priceMin: 30,
    priceMax: 30,
    priceType: 'from',
    durationMinutes: 30,
    isPopular: true,
    inCalculator: true,
  },
  {
    id: 'diagnostics_deep',
    category: 'diagnostics',
    name: {
      ru: 'Углублённая диагностика и поиск неисправности',
      ka: 'სიღრმისეული დიაგნოსტიკა და გაუმართაობის ძიება',
      en: 'In-depth Diagnostics & Troubleshooting',
    },
    priceMin: 50,
    priceMax: 50,
    priceType: 'per_hour',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'cooling_system_diagnostics',
    category: 'diagnostics',
    name: {
      ru: 'Диагностика системы охлаждения (утечки, тест CO₂)',
      ka: 'გაგრილების სისტემის დიაგნოსტიკა (გაჟონვა, CO₂ ტესტი)',
      en: 'Cooling System Diagnostics (Leaks & CO₂ Test)',
    },
    priceMin: 30,
    priceMax: 60,
    priceType: 'range',
    durationMinutes: 45,
    isPopular: false,
    inCalculator: true,
  },
  {
    id: 'compression_test',
    category: 'diagnostics',
    name: {
      ru: 'Замер компрессии ДВС (4-цил.)',
      ka: 'ძრავში კომპრესიის გაზომვა (4-ცილ.)',
      en: 'Engine Compression Test (4-cyl)',
    },
    priceMin: 100,
    priceMax: 100,
    priceType: 'from',
    durationMinutes: 45,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'onsite_diagnostics',
    category: 'diagnostics',
    name: {
      ru: 'Выездная диагностика по Батуми',
      ka: 'გასვლითი დიაგნოსტიკა ბათუმში',
      en: 'On-site Mobile Diagnostics in Batumi',
    },
    priceMin: 50,
    priceMax: 80,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },

  // Maintenance
  {
    id: 'oil_change_engine',
    category: 'maintenance',
    name: {
      ru: 'Замена масла и масляного фильтра ДВС',
      ka: 'ძრავის ზეთის და ფილტრის შეცვლა',
      en: 'Engine Oil & Filter Change',
    },
    priceMin: 40,
    priceMax: 40,
    priceType: 'from',
    durationMinutes: 30,
    isPopular: true,
    inCalculator: true,
  },
  {
    id: 'air_filter',
    category: 'maintenance',
    name: {
      ru: 'Замена воздушного фильтра',
      ka: 'ჰაერის ფილტრის შეცვლა',
      en: 'Air Filter Replacement',
    },
    priceMin: 10,
    priceMax: 20,
    priceType: 'range',
    durationMinutes: 15,
    isPopular: false,
    inCalculator: true,
  },
  {
    id: 'cabin_filter',
    category: 'maintenance',
    name: {
      ru: 'Замена салонного фильтра',
      ka: 'სალონის ფილტრის შეცვლა',
      en: 'Cabin Filter Replacement',
    },
    priceMin: 10,
    priceMax: 30,
    priceType: 'range',
    durationMinutes: 20,
    isPopular: false,
    inCalculator: true,
  },
  {
    id: 'fuel_filter',
    category: 'maintenance',
    name: {
      ru: 'Замена топливного фильтра',
      ka: 'საწვავის ფილტრის შეცვლა',
      en: 'Fuel Filter Replacement',
    },
    priceMin: 30,
    priceMax: 120,
    priceType: 'range',
    durationMinutes: 45,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'atf_change_partial',
    category: 'maintenance',
    name: {
      ru: 'Замена масла АКПП / CVT / DSG (частичная)',
      ka: 'ავტომატური კოლოფის/CVT ზეთის შეცვლა (ნაწილობრივი)',
      en: 'ATF / CVT / DSG Fluid Change (Partial)',
    },
    priceMin: 80,
    priceMax: 150,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: true,
    inCalculator: true,
  },
  {
    id: 'mt_diff_oil',
    category: 'maintenance',
    name: {
      ru: 'Замена масла в МКПП / редукторе',
      ka: 'მექანიკურ კოლოფში / რედუქტორში ზეთის შეცვლა',
      en: 'Manual Transmission / Differential Oil Change',
    },
    priceMin: 40,
    priceMax: 40,
    priceType: 'fixed',
    durationMinutes: 30,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'transfer_case_oil',
    category: 'maintenance',
    name: {
      ru: 'Замена масла в раздаточной коробке',
      ka: 'რაზდატკაში ზეთის შეცვლა',
      en: 'Transfer Case Oil Change',
    },
    priceMin: 40,
    priceMax: 60,
    priceType: 'range',
    durationMinutes: 30,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'antifreeze_change',
    category: 'maintenance',
    name: {
      ru: 'Замена антифриза (охлаждающей жидкости)',
      ka: 'ანტიფრიზის შეცვლა',
      en: 'Coolant / Antifreeze Replacement',
    },
    priceMin: 80,
    priceMax: 150,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: true,
  },
  {
    id: 'brake_fluid_change',
    category: 'maintenance',
    name: {
      ru: 'Замена тормозной жидкости с прокачкой',
      ka: 'სამუხრუჭე სითხის შეცვლა',
      en: 'Brake Fluid Flush & Replacement',
    },
    priceMin: 60,
    priceMax: 100,
    priceType: 'range',
    durationMinutes: 45,
    isPopular: false,
    inCalculator: true,
  },
  {
    id: 'power_steering_fluid',
    category: 'maintenance',
    name: {
      ru: 'Замена жидкости ГУР',
      ka: 'ჰიდრავლიკის სითხის შეცვლა',
      en: 'Power Steering Fluid Change',
    },
    priceMin: 60,
    priceMax: 80,
    priceType: 'range',
    durationMinutes: 40,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'throttle_body_cleaning',
    category: 'maintenance',
    name: {
      ru: 'Чистка дроссельной заслонки с адаптацией',
      ka: 'დროსელის გაწმენდა ადაპტაციით',
      en: 'Throttle Body Cleaning & Adaptation',
    },
    priceMin: 50,
    priceMax: 50,
    priceType: 'from',
    durationMinutes: 45,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'radiator_cleaning',
    category: 'maintenance',
    name: {
      ru: 'Промывка радиаторов со снятием',
      ka: 'რადიატორების გარეცხვა მოხსნით',
      en: 'Radiator Cleaning (With Removal)',
    },
    priceMin: 90,
    priceMax: 280,
    priceType: 'range',
    durationMinutes: 120,
    isPopular: false,
    inCalculator: false,
  },

  // Engine
  {
    id: 'timing_belt',
    category: 'engine',
    name: {
      ru: 'Замена ремня ГРМ',
      ka: 'ГРМ ღვედის შეცვლა',
      en: 'Timing Belt Replacement',
    },
    priceMin: 300,
    priceMax: 300,
    priceType: 'from',
    durationMinutes: 240,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'timing_chain',
    category: 'engine',
    name: {
      ru: 'Замена цепи ГРМ (VAG TSI 800–1000 ₾)',
      ka: 'ГРМ ჯაჭვის შეცვლა (VAG TSI 800–1000 ₾)',
      en: 'Timing Chain Replacement',
    },
    priceMin: 450,
    priceMax: 450,
    priceType: 'from',
    durationMinutes: 360,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'cylinder_head_4cyl',
    category: 'engine',
    name: {
      ru: 'Снятие / установка ГБЦ (4-цил. ДВС)',
      ka: 'ცილინდრების თავის (ГБЦ) მოხსნა/დაყენება',
      en: 'Cylinder Head Removal / Installation (4-cyl)',
    },
    priceMin: 1200,
    priceMax: 1200,
    priceType: 'from',
    durationMinutes: 420,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'engine_swap',
    category: 'engine',
    name: {
      ru: 'Снятие / установка ДВС в сборе',
      ka: 'ძრავის მოხსნა/დაყენება',
      en: 'Engine Removal & Installation',
    },
    priceMin: 2500,
    priceMax: 2500,
    priceType: 'from',
    durationMinutes: 720,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'turbo_swap',
    category: 'engine',
    name: {
      ru: 'Снятие / установка турбины',
      ka: 'ტურბინის მოხსნა/დაყენება',
      en: 'Turbocharger Removal / Installation',
    },
    priceMin: 400,
    priceMax: 400,
    priceType: 'from',
    durationMinutes: 240,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'turbo_rebuild',
    category: 'engine',
    name: {
      ru: 'Переборка турбины (на снятом агрегате)',
      ka: 'ტურბინის აღდგენა (მოხსნილზე)',
      en: 'Turbocharger Rebuild (Off Vehicle)',
    },
    priceMin: 300,
    priceMax: 500,
    priceType: 'range',
    durationMinutes: 180,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'engine_overhaul',
    category: 'engine',
    name: {
      ru: 'Капитальный ремонт / дефектовка ДВС',
      ka: 'ძრავის კაპიტალური რემონტი / დეფექტოვკა',
      en: 'Engine Overhaul & Inspection',
    },
    priceMin: 1500,
    priceMax: 1500,
    priceType: 'from',
    durationMinutes: 1440,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'valve_cover_gasket',
    category: 'engine',
    name: {
      ru: 'Замена прокладки клапанной крышки',
      ka: 'სარქველების თავსახურის პრაკლადკის შეცვლა',
      en: 'Valve Cover Gasket Replacement',
    },
    priceMin: 60,
    priceMax: 200,
    priceType: 'range',
    durationMinutes: 90,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'engine_mounts',
    category: 'engine',
    name: {
      ru: 'Замена опор / подушек двигателя',
      ka: 'ძრავის ბალიშების შეცვლა',
      en: 'Engine Mounts Replacement',
    },
    priceMin: 40,
    priceMax: 250,
    priceType: 'range',
    durationMinutes: 90,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'water_pump',
    category: 'engine',
    name: {
      ru: 'Замена помпы (водяного насоса)',
      ka: 'წყლის ტუმბოს (პომპის) შეცვლა',
      en: 'Water Pump Replacement',
    },
    priceMin: 80,
    priceMax: 300,
    priceType: 'range',
    durationMinutes: 120,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'drive_belt',
    category: 'engine',
    name: {
      ru: 'Замена приводного ремня',
      ka: 'ამძრავი ღვედის შეცვლა',
      en: 'Drive Belt Replacement',
    },
    priceMin: 50,
    priceMax: 120,
    priceType: 'range',
    durationMinutes: 45,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'spark_plugs_4cyl',
    category: 'engine',
    name: {
      ru: 'Замена свечей зажигания (4-цил. ДВС)',
      ka: 'ანთების სანთლების შეცვლა (4-ცილ.)',
      en: 'Spark Plugs Replacement (4-cyl)',
    },
    priceMin: 60,
    priceMax: 60,
    priceType: 'fixed',
    durationMinutes: 45,
    isPopular: true,
    inCalculator: true,
  },
  {
    id: 'radiator_swap',
    category: 'engine',
    name: {
      ru: 'Замена радиатора охлаждения',
      ka: 'გაგრილების რადიატორის შეცვლა',
      en: 'Cooling Radiator Replacement',
    },
    priceMin: 150,
    priceMax: 550,
    priceType: 'range',
    durationMinutes: 150,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'thermostat',
    category: 'engine',
    name: {
      ru: 'Замена термостата',
      ka: 'თერმოსტატის შეცვლა',
      en: 'Thermostat Replacement',
    },
    priceMin: 60,
    priceMax: 300,
    priceType: 'range',
    durationMinutes: 90,
    isPopular: false,
    inCalculator: false,
  },

  // Suspension
  {
    id: 'shock_absorbers',
    category: 'suspension',
    name: {
      ru: 'Замена амортизаторов / стоек (шт.)',
      ka: 'ამორტიზატორების შეცვლა (ცალი)',
      en: 'Shock Absorbers / Struts Replacement (pc.)',
    },
    priceMin: 50,
    priceMax: 120,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'suspension_arm',
    category: 'suspension',
    name: {
      ru: 'Замена рычага подвески (шт.)',
      ka: 'სავალი ნაწილის ბერკეტის შეცვლა (ცალი)',
      en: 'Suspension Control Arm Replacement (pc.)',
    },
    priceMin: 40,
    priceMax: 80,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'stabilizer_links',
    category: 'suspension',
    name: {
      ru: 'Замена стоек стабилизатора (пара)',
      ka: 'სტაბილიზატორის სტერჟნების შეცვლა (წყვილი)',
      en: 'Stabilizer Links Replacement (Pair)',
    },
    priceMin: 60,
    priceMax: 60,
    priceType: 'fixed',
    durationMinutes: 40,
    isPopular: true,
    inCalculator: true,
  },
  {
    id: 'steering_rack',
    category: 'suspension',
    name: {
      ru: 'Замена рулевой рейки',
      ka: 'საჭის რეიკის შეცვლა',
      en: 'Steering Rack Replacement',
    },
    priceMin: 250,
    priceMax: 350,
    priceType: 'range',
    durationMinutes: 180,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'steering_rod',
    category: 'suspension',
    name: {
      ru: 'Замена рулевой тяги и наконечника (сторона)',
      ka: 'საჭის წევის და ნაკონეჩნიკის შეცვლა (მხარე)',
      en: 'Tie Rod & End Replacement (Per Side)',
    },
    priceMin: 60,
    priceMax: 80,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'ball_joint',
    category: 'suspension',
    name: {
      ru: 'Замена шаровой опоры',
      ka: 'შარავოის შეცვლა',
      en: 'Ball Joint Replacement',
    },
    priceMin: 40,
    priceMax: 80,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'bushing_press',
    category: 'suspension',
    name: {
      ru: 'Перепрессовка сайлентблока (на снятом рычаге)',
      ka: 'საილენტბლოკის გადაპრესვა (მოხსნილზე)',
      en: 'Bushing Pressing (On Removed Arm)',
    },
    priceMin: 20,
    priceMax: 20,
    priceType: 'fixed',
    durationMinutes: 25,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'wheel_bearing',
    category: 'suspension',
    name: {
      ru: 'Замена ступичного подшипника / ступицы',
      ka: 'სტუპიცის საკისრის / სტუპიცის შეცვლა',
      en: 'Wheel Bearing / Hub Replacement',
    },
    priceMin: 80,
    priceMax: 240,
    priceType: 'range',
    durationMinutes: 90,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'cv_joint',
    category: 'suspension',
    name: {
      ru: 'Замена ШРУСа (гранаты)',
      ka: 'ყუმბარის (შრუსის) შეცვლა',
      en: 'CV Joint Replacement',
    },
    priceMin: 120,
    priceMax: 150,
    priceType: 'range',
    durationMinutes: 90,
    isPopular: false,
    inCalculator: true,
  },
  {
    id: 'drive_shaft',
    category: 'suspension',
    name: {
      ru: 'Снятие / установка приводного вала',
      ka: 'ამძრავი ლილვის მოხსნა/დაყენება',
      en: 'Drive Shaft Removal / Installation',
    },
    priceMin: 90,
    priceMax: 150,
    priceType: 'range',
    durationMinutes: 75,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'driveshaft_prop',
    category: 'suspension',
    name: {
      ru: 'Снятие / установка карданного вала',
      ka: 'კარდანის ლილვის მოხსნა/დაყენება',
      en: 'Propeller Shaft Removal / Installation',
    },
    priceMin: 60,
    priceMax: 150,
    priceType: 'range',
    durationMinutes: 75,
    isPopular: false,
    inCalculator: false,
  },
  // Transmission
  {
    id: 'clutch_mt',
    category: 'transmission',
    name: {
      ru: 'Замена сцепления МКПП',
      ka: 'გადაბმულობის (ცეპლენიის) შეცვლა (მექანიკა)',
      en: 'Manual Clutch Replacement',
    },
    priceMin: 350,
    priceMax: 700,
    priceType: 'range',
    durationMinutes: 300,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'transmission_swap',
    category: 'transmission',
    name: {
      ru: 'Снятие / установка АКПП / CVT',
      ka: 'ავტომატური კოლოფის/CVT მოხსნა/დაყენება',
      en: 'AT / CVT Transmission Removal & Installation',
    },
    priceMin: 600,
    priceMax: 600,
    priceType: 'from',
    durationMinutes: 420,
    isPopular: false,
    inCalculator: false,
  },

  // Brakes
  {
    id: 'brake_discs_pads',
    category: 'brakes',
    name: {
      ru: 'Замена тормозных дисков и колодок (1 ось)',
      ka: 'სამუხრუჭე დისკების და ხუნდების შეცვლა (1 ღერძი)',
      en: 'Brake Discs & Pads Replacement (Per Axle)',
    },
    priceMin: 90,
    priceMax: 120,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: true,
    inCalculator: true,
  },
  {
    id: 'brake_pads_only',
    category: 'brakes',
    name: {
      ru: 'Замена тормозных колодок (без дисков)',
      ka: 'სამუხრუჭე ხუნდების შეცვლა (დისკების გარეშე)',
      en: 'Brake Pads Replacement (Pads Only)',
    },
    priceMin: 60,
    priceMax: 60,
    priceType: 'from',
    durationMinutes: 40,
    isPopular: false,
    inCalculator: true,
  },
  {
    id: 'caliper_guide_cleaning',
    category: 'brakes',
    name: {
      ru: 'Чистка направляющих суппорта (при замене)',
      ka: 'სუპორტის მიმმართველების გაწმენდა',
      en: 'Caliper Guide Pin Service',
    },
    priceMin: 20,
    priceMax: 20,
    priceType: 'fixed',
    durationMinutes: 20,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'caliper_rebuild',
    category: 'brakes',
    name: {
      ru: 'Переборка тормозного суппорта (1 поршень)',
      ka: 'სუპორტის აღდგენა (1 დგუში)',
      en: 'Brake Caliper Rebuild (1 Piston)',
    },
    priceMin: 50,
    priceMax: 80,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'handbrake_shoes',
    category: 'brakes',
    name: {
      ru: 'Замена колодок ручника (барабанных, за колесо)',
      ka: 'ხელის მუხრუჭის ხუნდების შეცვლა (ბორბალი)',
      en: 'Handbrake Shoes Replacement (Per Wheel)',
    },
    priceMin: 80,
    priceMax: 80,
    priceType: 'fixed',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },

  // Electric
  {
    id: 'battery_swap',
    category: 'electric',
    name: {
      ru: 'Замена АКБ (аккумулятора)',
      ka: 'აკუმულატორის შეცვლა',
      en: 'Battery Replacement',
    },
    priceMin: 20,
    priceMax: 60,
    priceType: 'range',
    durationMinutes: 20,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'alternator_starter',
    category: 'electric',
    name: {
      ru: 'Снятие / установка генератора или стартера',
      ka: 'გენერატორის / სტარტერის მოხსნა/დაყენება',
      en: 'Alternator / Starter Replacement',
    },
    priceMin: 80,
    priceMax: 200,
    priceType: 'range',
    durationMinutes: 90,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'sensors_swap',
    category: 'electric',
    name: {
      ru: 'Замена датчиков (ABS, коленвала и др.)',
      ka: 'სენსორების (ABS, კოლენვალის და სხვ.) შეცვლა',
      en: 'Sensor Replacement (ABS, Crankshaft, etc.)',
    },
    priceMin: 30,
    priceMax: 150,
    priceType: 'range',
    durationMinutes: 45,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'bulbs_swap',
    category: 'electric',
    name: {
      ru: 'Замена лампочек',
      ka: 'ნათურების შეცვლა',
      en: 'Headlight / Bulb Replacement',
    },
    priceMin: 5,
    priceMax: 70,
    priceType: 'range',
    durationMinutes: 20,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'wiring_repair',
    category: 'electric',
    name: {
      ru: 'Ремонт электропроводки / поиск неисправности',
      ka: 'ელექტროგაყვანილობის შეკეთება',
      en: 'Auto Electrician & Wiring Repair',
    },
    priceMin: 50,
    priceMax: 50,
    priceType: 'per_hour',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'extra_equipment',
    category: 'electric',
    name: {
      ru: 'Установка доп. оборудования (камеры, парктроники)',
      ka: 'დამატებითი აღჭურვილობის დაყენება',
      en: 'Additional Equipment Installation (Cameras, Sensors)',
    },
    priceMin: 100,
    priceMax: 100,
    priceType: 'from',
    durationMinutes: 120,
    isPopular: false,
    inCalculator: false,
  },

  // Body / Interior / Other
  {
    id: 'windshield_swap',
    category: 'body_interior',
    name: {
      ru: 'Замена лобового стекла',
      ka: 'საქარე მინის შეცვლა',
      en: 'Windshield Replacement',
    },
    priceMin: 100,
    priceMax: 100,
    priceType: 'from',
    durationMinutes: 120,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'heater_core',
    category: 'body_interior',
    name: {
      ru: 'Замена радиатора печки (отопителя)',
      ka: 'ღუმელის (ფეჩის) რადიატორის შეცვლა',
      en: 'Heater Core Replacement',
    },
    priceMin: 250,
    priceMax: 700,
    priceType: 'range',
    durationMinutes: 300,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'bumper_swap',
    category: 'body_interior',
    name: {
      ru: 'Снятие / установка бампера',
      ka: 'ბამპერის მოხსნა/დაყენება',
      en: 'Bumper Removal / Installation',
    },
    priceMin: 50,
    priceMax: 150,
    priceType: 'range',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'cabin_leak',
    category: 'body_interior',
    name: {
      ru: 'Поиск и устранение течи воды в салон',
      ka: 'სალონში წყლის ჩასვლის ძიება და აღმოფხვრა',
      en: 'Cabin Water Leak Troubleshooting & Repair',
    },
    priceMin: 100,
    priceMax: 300,
    priceType: 'range',
    durationMinutes: 120,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'interior_assembly',
    category: 'body_interior',
    name: {
      ru: 'Разбор / сборка элементов салона',
      ka: 'სალონის ელემენტების დაშლა/აწყობა',
      en: 'Interior Trim Disassembly / Assembly',
    },
    priceMin: 40,
    priceMax: 40,
    priceType: 'from',
    durationMinutes: 45,
    isPopular: false,
    inCalculator: false,
  },
  {
    id: 'metal_works',
    category: 'body_interior',
    name: {
      ru: 'Слесарные и сварочные работы',
      ka: 'ზეინკალური და სადუღებო სამუშაოები',
      en: 'Metal & Welding Works',
    },
    priceMin: 0,
    priceMax: 0,
    priceType: 'negotiable',
    durationMinutes: 60,
    isPopular: false,
    inCalculator: false,
  },
];

async function fetchJsonStrict<T>(url: string, apiKey: string): Promise<T> {
  const timeoutMs = Number(readEnv('CRM_FETCH_TIMEOUT_MS')) || 20000;
  const maxAttempts = Number(readEnv('CRM_FETCH_MAX_ATTEMPTS')) || 3;
  const baseDelayMs = Number(readEnv('CRM_FETCH_RETRY_DELAY_MS')) || 1500;

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let shouldRetry = false;
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: 'Bearer ' + apiKey,
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) {
        shouldRetry = res.status >= 500 || res.status === 429;
        throw new Error('CRM build fetch failed (' + res.status + ' ' + res.statusText + ') for ' + url);
      }
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isHttpError = msg.startsWith('CRM build fetch failed (');
      const retryable = isHttpError ? shouldRetry : true;
      if (!retryable || attempt >= maxAttempts) {
        throw err;
      }
      const delay = baseDelayMs * attempt;
      console.warn(
        '[crm-build] Attempt ' +
          attempt +
          '/' +
          maxAttempts +
          ' failed for ' +
          url +
          ': ' +
          msg +
          '. Retrying in ' +
          delay +
          'ms...'
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

function validateSettings(data: unknown): asserts data is SiteSettings {
  if (!data || typeof data !== 'object') {
    throw new Error('CRM settings response is not an object');
  }
  const s = data as Partial<SiteSettings>;
  if (typeof s.phone !== 'string' || typeof s.whatsappNumber !== 'string' || !s.workingHours) {
    throw new Error('CRM settings response is missing required fields (phone, whatsappNumber, workingHours)');
  }
}

function validatePrices(data: unknown): asserts data is PriceCatalog {
  if (!data || typeof data !== 'object') {
    throw new Error('CRM prices response is not an object');
  }
  const p = data as Partial<PriceCatalog>;
  if (!Array.isArray(p.items) || p.items.length === 0) {
    throw new Error('CRM prices response has empty or invalid items array');
  }
}

function readEnv(key: string): string | undefined {
  if (process.env[key] !== undefined) {
    return process.env[key];
  }
  if (!process.env.VITEST) {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    if (metaEnv && metaEnv[key] !== undefined) {
      return metaEnv[key];
    }
  }
  return undefined;
}

export async function getBuildData(): Promise<{ settings: SiteSettings; prices: PriceCatalog }> {
  if (cachedBuildData) {
    return cachedBuildData;
  }
  if (cachedBuildPromise) {
    return cachedBuildPromise;
  }

  cachedBuildPromise = (async () => {
    const useMock = readEnv('CRM_MOCK') === 'true';

    if (useMock) {
      cachedBuildData = {
        settings: MOCK_SETTINGS,
        prices: {
          updatedAt: new Date().toISOString(),
          currency: 'GEL',
          items: MOCK_PRICE_ITEMS,
        },
      };
      return cachedBuildData;
    }

    const rawApiUrl = readEnv('CRM_API_URL');
    const crmApiUrl = rawApiUrl ? rawApiUrl.replace(/\/+$/, '') : '';
    const crmApiKey = readEnv('CRM_API_KEY') || '';

    if (!crmApiUrl) {
      throw new Error(
        'PRODUCTION BUILD ABORTED: CRM_API_URL is not set and CRM_MOCK is not "true". ' +
          'Production builds must fetch live settings and prices from CRM so stale prices are never shipped. ' +
          'For local mock builds, run "npm run build:mock".'
      );
    }

    const [settings, prices] = await Promise.all([
      fetchJsonStrict<SiteSettings>(crmApiUrl + '/site/settings', crmApiKey),
      fetchJsonStrict<PriceCatalog>(crmApiUrl + '/site/prices', crmApiKey),
    ]);

    validateSettings(settings);
    validatePrices(prices);

    cachedBuildData = { settings, prices };
    return cachedBuildData;
  })();

  try {
    return await cachedBuildPromise;
  } finally {
    cachedBuildPromise = null;
  }
}

export function formatPrice(item: PriceItem, lang: Lang): string {
  const fromWord = lang === 'ka' ? 'დან ' : lang === 'en' ? 'from ' : 'от ';
  const perHourWord = lang === 'ka' ? '/სთ' : lang === 'en' ? '/hr' : '/час';
  const negotiableWord = lang === 'ka' ? 'შეთანხმებით' : lang === 'en' ? 'Negotiable' : 'Договорная';

  switch (item.priceType) {
    case 'fixed':
      return item.priceMin + ' ₾';
    case 'from':
      return lang === 'ka' ? item.priceMin + ' ₾-' + fromWord.trim() : fromWord + item.priceMin + ' ₾';
    case 'range':
      return item.priceMin + ' – ' + item.priceMax + ' ₾';
    case 'per_hour':
      return (lang === 'ka' ? item.priceMin + ' ₾' + perHourWord + '-დან' : fromWord + item.priceMin + ' ₾' + perHourWord);
    case 'negotiable':
      return negotiableWord;
    default:
      return item.priceMin + ' ₾';
  }
}
