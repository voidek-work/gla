import type { BrandItem, CaseStudy, ReviewItem, ServiceCluster, SymptomItem } from './types';

export const SYMPTOMS: SymptomItem[] = [
  {
    id: 'knock',
    label: {
      ru: 'Стук или скрип в подвеске',
      ka: 'კაკუნი ან ჭრიჭინი სავალ ნაწილში',
      en: 'Knocking or creaking in suspension',
    },
    causes: [
      {
        ru: 'Износ шаровой опоры или сайлентблоков рычага',
        ka: 'შარავოის ან ბერკეტის საილენტბლოკების ცვეთა',
        en: 'Worn ball joint or control arm bushings',
      },
      {
        ru: 'Люфт стоек стабилизатора или рулевых наконечников',
        ka: 'სტაბილიზატორის სტერჟნების ან ნაკონეჩნიკების ფოლხვა',
        en: 'Loose stabilizer links or tie rod ends',
      },
      {
        ru: 'Хруст наружного ШРУСа при вывороте руля',
        ka: 'გარე ყუმბარის (შრუსის) ხრაშუნი მოხვევისას',
        en: 'Clicking outer CV joint when turning',
      },
    ],
    recommendedDiagnostic: {
      ru: 'Диагностика ходовой на подъёмнике (0 ₾ при ремонте у нас)',
      ka: 'სავალი ნაწილის დიაგნოსტიკა ამწეზე (0 ₾ ჩვენთან შეკეთებისას)',
      en: 'Lift chassis diagnostics (0 ₾ when repaired with us)',
    },
    priceIds: ['chassis_diagnostics', 'stabilizer_links', 'suspension_arm', 'cv_joint'],
    serviceSlug: 'suspension',
  },
  {
    id: 'hum',
    label: {
      ru: 'Гул или вой на скорости',
      ka: 'გუგუნი ან ზუზუნი სიჩქარეზე',
      en: 'Humming or droning at speed',
    },
    causes: [
      {
        ru: 'Износ ступичного подшипника (усиливается на поворотах)',
        ka: 'სტუპიცის საკისრის ცვეთა',
        en: 'Worn wheel hub bearing',
      },
      {
        ru: 'Дисбаланс или износ подвесного подшипника кардана',
        ka: 'კარდანის საკისრის ან ლილვის პრობლემა',
        en: 'Driveshaft center bearing wear',
      },
      {
        ru: 'Нехватка или старое масло в редукторе / МКПП',
        ka: 'ზეთის ნაკლებობა რედუქტორში ან კოლოფში',
        en: 'Low or degraded differential / gearbox oil',
      },
    ],
    recommendedDiagnostic: {
      ru: 'Осмотр ходовой и проверка люфтов ступиц на подъёмнике',
      ka: 'სავალი ნაწილის და სტუპიცების შემოწმება ამწეზე',
      en: 'Lift check of bearings and drivetrain',
    },
    priceIds: ['chassis_diagnostics', 'wheel_bearing', 'mt_diff_oil'],
    serviceSlug: 'suspension',
  },
  {
    id: 'check_engine',
    label: {
      ru: 'Горит Check Engine / потеря тяги',
      ka: 'ანთია Check Engine / ძალის დაკარგვა',
      en: 'Check Engine light / loss of power',
    },
    causes: [
      {
        ru: 'Пропуски зажигания (свечи, катушки, подсос воздуха)',
        ka: 'ანთების გამოტოვება (სანთლები, კოჭები, ჰაერის შეწოვა)',
        en: 'Misfires (spark plugs, coils, vacuum leak)',
      },
      {
        ru: 'Неисправность датчиков (лямбда-зонд, ДМРВ, коленвал)',
        ka: 'სენსორების გაუმართაობა',
        en: 'Faulty sensors (O2, MAF, crankshaft)',
      },
      {
        ru: 'Проблемы с турбиной или растяжение цепи ГРМ',
        ka: 'ტურბინის ან ГРМ ჯაჭვის პრობლემა',
        en: 'Turbocharger boost issue or stretched timing chain',
      },
    ],
    recommendedDiagnostic: {
      ru: 'Компьютерная диагностика + проверка дымогенератором',
      ka: 'კომპიუტერული დიაგნოსტიკა + ბოლის გენერატორით შემოწმება',
      en: 'OBD computer scan + smoke leak test',
    },
    priceIds: ['computer_diagnostics', 'diagnostics_deep', 'spark_plugs_4cyl'],
    serviceSlug: 'diagnostics',
  },
  {
    id: 'heater_overheat',
    label: {
      ru: 'Плохо греет печка или греется ДВС',
      ka: 'ფეჩი არ ათბობს ან ძრავა ხურდება',
      en: 'Weak cabin heater or overheating',
    },
    causes: [
      {
        ru: 'Забит радиатор печки или основной радиатор охлаждения',
        ka: 'გაჭედილია ფეჩის ან გაგრილების რადიატორი',
        en: 'Clogged heater core or main radiator',
      },
      {
        ru: 'Заклинил термостат или течь помпы',
        ka: 'გაჭედილი თერმოსტატი ან პომპის გაჟონვა',
        en: 'Stuck thermostat or leaking water pump',
      },
      {
        ru: 'Прорыв выхлопных газов (пробита прокладка ГБЦ)',
        ka: 'აირების მოხვედრა სისტემაში (ГБЦ პრაკლადკა)',
        en: 'Combustion leak into coolant (head gasket)',
      },
    ],
    recommendedDiagnostic: {
      ru: 'Диагностика системы охлаждения + тест на CO₂ в антифризе',
      ka: 'გაგრილების სისტემის დიაგნოსტიკა + CO₂ ტესტი',
      en: 'Cooling pressure & CO₂ test',
    },
    priceIds: ['cooling_system_diagnostics', 'heater_core', 'thermostat', 'water_pump'],
    serviceSlug: 'engine',
  },
  {
    id: 'leak',
    label: {
      ru: 'Течь масла, антифриза или воды в салон',
      ka: 'ზეთის, ანტიფრიზის ან სალონში წყლის გაჟონვა',
      en: 'Oil, coolant, or cabin water leak',
    },
    causes: [
      {
        ru: 'Течь прокладки клапанной крышки, сальников или поддона',
        ka: 'თავსახურის პრაკლადკის ან სალნიკების გაჟონვა',
        en: 'Valve cover gasket, seal, or oil pan leak',
      },
      {
        ru: 'Трещина патрубка или радиатора охлаждения',
        ka: 'მილაკის ან რადიატორის ბზარი',
        en: 'Cracked coolant hose or radiator seam',
      },
      {
        ru: 'Забиты дренажи люка/лобового или уплотнители дверей',
        ka: 'გაჭედილი ლუქის/საქარე მინის დრენაჟები',
        en: 'Clogged sunroof/cowl drains or door seals',
      },
    ],
    recommendedDiagnostic: {
      ru: 'Осмотр на подъёмнике / поиск течи в салоне',
      ka: 'დათვალიერება ამწეზე / სალონში წყლის ძიება',
      en: 'Lift leak inspection / cabin water leak trace',
    },
    priceIds: ['chassis_diagnostics', 'valve_cover_gasket', 'cabin_leak'],
    serviceSlug: 'body_interior',
  },
  {
    id: 'brakes_vibration',
    label: {
      ru: 'Биение руля или скрип при торможении',
      ka: 'საჭის ვიბრაცია ან წრიპინი დამუხრუჭებისას',
      en: 'Vibration or squealing when braking',
    },
    causes: [
      {
        ru: 'Поведённые тормозные диски или критический износ колодок',
        ka: 'დეფორმირებული დისკები ან გაცვეთილი ხუნდები',
        en: 'Warped brake rotors or worn brake pads',
      },
      {
        ru: 'Заклинили направляющие или поршень тормозного суппорта',
        ka: 'გაჭედილი სუპორტის მიმმართველები ან დგუში',
        en: 'Seized caliper guide pins or piston',
      },
    ],
    recommendedDiagnostic: {
      ru: 'Осмотр тормозной системы и проверка суппортов на подъёмнике',
      ka: 'სამუხრუჭე სისტემის და სუპორტების შემოწმება',
      en: 'Brake & caliper inspection on lift',
    },
    priceIds: ['brake_discs_pads', 'caliper_rebuild', 'brake_fluid_change'],
    serviceSlug: 'brakes',
  },
  {
    id: 'misfire',
    label: {
      ru: 'Троит, плавают обороты, плохо заводится',
      ka: 'ძრავა კანკალებს, ბრუნები ცურავს, ცუდად იქოქება',
      en: 'Rough idle, misfire, or hard start',
    },
    causes: [
      {
        ru: 'Износ свечей зажигания или катушек',
        ka: 'ანთების სანთლების ან კოჭების ცვეთა',
        en: 'Worn spark plugs or ignition coils',
      },
      {
        ru: 'Загрязнение дроссельной заслонки или подсос воздуха',
        ka: 'დაბინძურებული დროსელი ან ჰაერის შეწოვა',
        en: 'Dirty throttle body or intake air leak',
      },
      {
        ru: 'Снижение компрессии или севший АКБ / стартер',
        ka: 'დაბალი კომპრესია ან სუსტი აკუმულატორი/სტარტერი',
        en: 'Low compression or weak battery/starter',
      },
    ],
    recommendedDiagnostic: {
      ru: 'Компьютерная диагностика + дымогенератор + замер компрессии',
      ka: 'კომპიუტერული დიაგნოსტიკა + ბოლის გენერატორი + კომპრესია',
      en: 'Computer scan + smoke test + compression check',
    },
    priceIds: ['computer_diagnostics', 'spark_plugs_4cyl', 'throttle_body_cleaning', 'compression_test'],
    serviceSlug: 'engine',
  },
  {
    id: 'pulling',
    label: {
      ru: 'Уводит в сторону / неровный износ шин',
      ka: 'მანქანას გვერდზე მიაქვს / საბურავების ცვეთა',
      en: 'Car pulls to one side / uneven tire wear',
    },
    causes: [
      {
        ru: 'Люфт в рулевых тягах, наконечниках или шаровых опорах',
        ka: 'ფოლხვა საჭის წევებში, ნაკონეჩნიკებში ან შარავოიში',
        en: 'Play in tie rods, rod ends, or ball joints',
      },
      {
        ru: 'Износ сайлентблоков рычагов или подрамника',
        ka: 'ბერკეტების საილენტბლოკების ცვეთა',
        en: 'Worn control arm or subframe bushings',
      },
      {
        ru: 'Подклинивание тормозного суппорта (тянет при торможении или накате)',
        ka: 'სუპორტის დაჭერა დამუხრუჭებისას ან სვლისას',
        en: 'Dragging brake caliper causing pull to one side',
      },
    ],
    recommendedDiagnostic: {
      ru: 'Диагностика ходовой на подъёмнике и устранение люфтов перед поездкой на развал-схождение',
      ka: 'სავალი ნაწილის დიაგნოსტიკა ამწეზე რაზვალზე წასვლამდე',
      en: 'Lift suspension inspection to fix play before wheel alignment',
    },
    priceIds: ['chassis_diagnostics', 'steering_rod', 'suspension_arm', 'steering_rack'],
    serviceSlug: 'suspension',
  },
];

export const BRANDS_LIST: BrandItem[] = [
  // Japan
  { slug: 'toyota', name: 'Toyota', region: 'japan', popularModels: ['Prius', 'Camry', 'RAV4', 'Corolla', 'Highlander', 'C-HR'] },
  { slug: 'lexus', name: 'Lexus', region: 'japan', popularModels: ['RX', 'NX', 'ES', 'IS', 'CT200h', 'GX'] },
  { slug: 'honda', name: 'Honda', region: 'japan', popularModels: ['Civic', 'CR-V', 'Accord', 'Fit', 'HR-V'] },
  { slug: 'subaru', name: 'Subaru', region: 'japan', popularModels: ['Forester', 'Outback', 'Crosstrek', 'Impreza', 'Legacy'] },
  { slug: 'mazda', name: 'Mazda', region: 'japan', popularModels: ['Mazda 3', 'Mazda 6', 'CX-5', 'CX-3', 'CX-9'] },
  { slug: 'nissan', name: 'Nissan', region: 'japan', popularModels: ['Rogue / X-Trail', 'Qashqai', 'Altima', 'Juke', 'Sentra'] },
  { slug: 'mitsubishi', name: 'Mitsubishi', region: 'japan', popularModels: ['Outlander', 'ASX', 'Pajero', 'Lancer'] },
  { slug: 'suzuki', name: 'Suzuki', region: 'japan', popularModels: ['Vitara', 'SX4', 'Swift', 'Jimny'] },
  { slug: 'infiniti', name: 'Infiniti', region: 'japan', popularModels: ['QX50', 'QX60', 'Q50', 'FX35'] },

  // Germany / VAG
  { slug: 'volkswagen', name: 'Volkswagen', region: 'germany', popularModels: ['Passat', 'Jetta', 'Tiguan', 'Golf', 'Touareg'] },
  { slug: 'audi', name: 'Audi', region: 'germany', popularModels: ['A4', 'A6', 'Q5', 'Q7', 'Q3'] },
  { slug: 'skoda', name: 'Skoda', region: 'germany', popularModels: ['Octavia', 'Superb', 'Kodiaq', 'Fabia'] },
  { slug: 'mercedes-benz', name: 'Mercedes-Benz', region: 'germany', popularModels: ['C-Class', 'E-Class', 'GLA', 'GLC', 'GLE'] },
  { slug: 'bmw', name: 'BMW', region: 'germany', popularModels: ['3 Series', '5 Series', 'X3', 'X5', 'X1'] },
  { slug: 'opel', name: 'Opel', region: 'germany', popularModels: ['Astra', 'Zafira', 'Corsa', 'Insignia'] },
  { slug: 'porsche', name: 'Porsche', region: 'germany', popularModels: ['Cayenne', 'Macan', 'Panamera'] },
  { slug: 'mini', name: 'MINI', region: 'germany', popularModels: ['Cooper', 'Countryman', 'Clubman'] },

  // Korea
  { slug: 'hyundai', name: 'Hyundai', region: 'korea', popularModels: ['Elantra', 'Tucson', 'Santa Fe', 'Sonata', 'Kona'] },
  { slug: 'kia', name: 'Kia', region: 'korea', popularModels: ['Optima / K5', 'Sportage', 'Sorento', 'Forte', 'Soul'] },
  { slug: 'genesis', name: 'Genesis', region: 'korea', popularModels: ['G70', 'G80', 'GV70'] },

  // USA
  { slug: 'ford', name: 'Ford', region: 'usa', popularModels: ['Fusion', 'Escape', 'Focus', 'Mustang', 'Explorer'] },
  { slug: 'chevrolet', name: 'Chevrolet', region: 'usa', popularModels: ['Cruze', 'Malibu', 'Equinox', 'Trax'] },
  { slug: 'jeep', name: 'Jeep', region: 'usa', popularModels: ['Cherokee', 'Grand Cherokee', 'Compass', 'Wrangler'] },
  { slug: 'dodge', name: 'Dodge', region: 'usa', popularModels: ['Charger', 'Journey', 'Durango'] },
  { slug: 'chrysler', name: 'Chrysler', region: 'usa', popularModels: ['200', '300', 'Pacifica'] },
  { slug: 'gmc', name: 'GMC', region: 'usa', popularModels: ['Terrain', 'Acadia'] },
  { slug: 'tesla', name: 'Tesla', region: 'usa', popularModels: ['Model 3', 'Model Y', 'Model S'] },

  // Europe
  { slug: 'volvo', name: 'Volvo', region: 'europe', popularModels: ['XC60', 'XC90', 'S60', 'V60'] },
  { slug: 'land-rover', name: 'Land Rover', region: 'europe', popularModels: ['Range Rover Evoque', 'Discovery Sport', 'Velar'] },
  { slug: 'renault', name: 'Renault', region: 'europe', popularModels: ['Megane', 'Duster', 'Scenic', 'Clio'] },
];

export const SERVICE_CLUSTERS: ServiceCluster[] = [
  {
    id: 'diagnostics',
    icon: '/img/icons/car-repair.svg',
    title: {
      ru: 'Диагностика и проверка',
      ka: 'დიაგნოსტიკა და შემოწმება',
      en: 'Diagnostics & Inspection',
    },
    description: {
      ru: 'Подъёмник, компьютерное сканирование, дымогенератор, тест CO₂ и предпродажный осмотр.',
      ka: 'ამწეზე დათვალიერება, კომპიუტერული სკანირება, ბოლის გენერატორი, CO₂ ტესტი.',
      en: 'Lift check, OBD scan, smoke leak test, CO₂ fluid test & pre-purchase check.',
    },
    examples: {
      ru: 'от 30 ₾ · Ходовая 0 ₾ при ремонте',
      ka: '30 ₾-დან · სავალი 0 ₾ შეკეთებისას',
      en: 'from 30 ₾ · Chassis 0 ₾ w/ repair',
    },
  },
  {
    id: 'maintenance',
    icon: '/img/icons/oil.svg',
    title: {
      ru: 'Плановое ТО и жидкости',
      ka: 'ტექნიკური მომსახურება (ТО)',
      en: 'Scheduled Maintenance & Fluids',
    },
    description: {
      ru: 'Замена масел ДВС, АКПП/CVT/DSG, редукторов, всех фильтров, антифриза и тормозной жидкости.',
      ka: 'ძრავის და კოლოფის ზეთების, ფილტრების, ანტიფრიზისა და სითხეების შეცვლა.',
      en: 'Engine & ATF/CVT oil, all filters, coolant flush, brake fluid & throttle service.',
    },
    examples: {
      ru: 'Масло ДВС от 40 ₾ · АКПП от 80 ₾',
      ka: 'ძრავის ზეთი 40 ₾-დან · АКПП 80 ₾-დან',
      en: 'Engine oil from 40 ₾ · ATF from 80 ₾',
    },
  },
  {
    id: 'suspension',
    icon: '/img/icons/chassis.svg',
    title: {
      ru: 'Ходовая и рулевое',
      ka: 'სავალი ნაწილი და საჭე',
      en: 'Suspension & Steering',
    },
    description: {
      ru: 'ШРУСы, рычаги, шаровые, стойки, перепрессовка сайлентблоков прессом 20 т, ступицы, рулевые рейки.',
      ka: 'ყუმბარები (შრუსი), ბერკეტები, შარავოი, საილენტბლოკები 20ტ პრესით, რეიკა.',
      en: 'CV joints, control arms, 20t press bushings, struts, wheel bearings & steering racks.',
    },
    examples: {
      ru: 'Рычаг от 40 ₾ · ШРУС от 120 ₾',
      ka: 'ბერკეტი 40 ₾-დან · შრუსი 120 ₾-დან',
      en: 'Arm from 40 ₾ · CV joint from 120 ₾',
    },
  },
  {
    id: 'engine',
    icon: '/img/icons/motor.svg',
    title: {
      ru: 'Двигатель и охлаждение',
      ka: 'ძრავა და გაგრილება',
      en: 'Engine & Cooling System',
    },
    description: {
      ru: 'Ремни и цепи ГРМ (включая VAG TSI), ГБЦ, турбины, помпы, термостаты, радиаторы и капитальный ремонт.',
      ka: 'ГРМ ღვედი და ჯაჭვი (VAG TSI), ГБЦ, ტურბინა, პომპა, თერმოსტატი, კაპრემონტი.',
      en: 'Timing belts & chains (incl. VAG TSI), cylinder heads, turbos, pumps & overhauls.',
    },
    examples: {
      ru: 'ГРМ от 300 ₾ · Свечи 60 ₾',
      ka: 'ГРМ 300 ₾-დან · სანთლები 60 ₾',
      en: 'Timing from 300 ₾ · Plugs 60 ₾',
    },
  },
  {
    id: 'brakes',
    icon: '/img/icons/brake-disk.svg',
    title: {
      ru: 'Тормозная система',
      ka: 'სამუხრუჭე სისტემა',
      en: 'Brake System',
    },
    description: {
      ru: 'Замена дисков и колодок, обслуживание направляющих и полная переборка суппортов, колодки ручника.',
      ka: 'დისკების და ხუნდების შეცვლა, სუპორტების აღდგენა და მომსახურება.',
      en: 'Rotors & pads replacement, guide pin servicing, caliper rebuilds & parking brakes.',
    },
    examples: {
      ru: 'Колодки от 60 ₾ · Ось с дисками 90–120 ₾',
      ka: 'ხუნდები 60 ₾-დან · დისკებით 90–120 ₾',
      en: 'Pads from 60 ₾ · Rotors + pads 90–120 ₾',
    },
  },
  {
    id: 'electric',
    icon: '/img/icons/electrican.svg',
    title: {
      ru: 'Автоэлектрика',
      ka: 'ავტოელექტრიკა',
      en: 'Auto Electrician',
    },
    description: {
      ru: 'Поиск утечек тока и обрывов проводки, ремонт/замена стартера, генератора, датчиков, доп. оборудования.',
      ka: 'გაყვანილობის შეკეთება, სტარტერი, გენერატორი, სენსორები, კამერები.',
      en: 'Wiring troubleshooting, alternators, starters, sensors, batteries & accessories.',
    },
    examples: {
      ru: 'Проводка от 50 ₾/час · Датчики от 30 ₾',
      ka: 'გაყვანილობა 50 ₾/სთ-დან',
      en: 'Wiring from 50 ₾/hr · Sensors from 30 ₾',
    },
  },
  {
    id: 'body_interior',
    icon: '/img/icons/welding.svg',
    title: {
      ru: 'Печка, течи салона и сварка',
      ka: 'ფეჩი, გაჟონვა და შედუღება',
      en: 'Heater Core, Leaks & Welding',
    },
    description: {
      ru: 'Замена радиатора печки, устранение течей воды в салон, разбор салона, МКПП, сварка выхлопа и металла.',
      ka: 'ფეჩის რადიატორი, სალონში წყლის გაჟონვა, მექანიკა, გამონაბოლქვის შედუღება.',
      en: 'Heater core swap, cabin water leaks, manual clutch, exhaust & metal welding.',
    },
    examples: {
      ru: 'Печка от 250 ₾ · Сцепление от 350 ₾',
      ka: 'ფეჩი 250 ₾-დან · ცეპლენია 350 ₾-დან',
      en: 'Heater from 250 ₾ · Clutch from 350 ₾',
    },
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case_tiguan_chain',
    car: 'Volkswagen Tiguan 2.0 TSI',
    problem: {
      ru: 'Посторонний шум при холодном пуске, ошибка фаз газораспределения.',
      ka: 'ხმაური ცივზე დაქოქვისას, ფაზების შეცდომა.',
      en: 'Cold start rattle and camshaft timing correlation fault.',
    },
    solution: {
      ru: 'Заменили комплект цепи ГРМ Gen3, натяжитель, успокоители и масло с проверкой меток.',
      ka: 'შეიცვალა ГРМ ჯაჭვის კომპლექტი Gen3, დამჭიმი და ზეთი.',
      en: 'Replaced Gen3 timing chain kit, tensioner, guides, and oil with full timing check.',
    },
    priceGel: 800,
    duration: { ru: '1 рабочий день', ka: '1 სამუშაო დღე', en: '1 business day' },
  },
  {
    id: 'case_prius_cv',
    car: 'Toyota Prius (XW30)',
    problem: {
      ru: 'Хруст при вывороте руля и стук на лежачих полицейских.',
      ka: 'ხრაშუნი მოხვევისას და კაკუნი უსწორმასწორო გზაზე.',
      en: 'Clicking on tight turns and clunking over speed bumps.',
    },
    solution: {
      ru: 'Осмотрели на подъёмнике, отправили видео клиенту в WA, заменили наружный ШРУС и стойки стабилизатора.',
      ka: 'შემოწმდა ამწეზე, გაიგზავნა ვიდეო WA-ში, შეიცვალა შრუსი და სტერჟნები.',
      en: 'Inspected on lift, sent video report via WA, replaced outer CV joint and sway bar links.',
    },
    priceGel: 180,
    duration: { ru: '3 часа', ka: '3 საათი', en: '3 hours' },
  },
  {
    id: 'case_subaru_cool',
    car: 'Subaru Forester 2.5',
    problem: {
      ru: 'Печка дула холодным на светофорах, подозрение на перегрев.',
      ka: 'ფეჩი ცივ ჰაერს უბერავდა და ძრავა ხურდებოდა.',
      en: 'Cabin heater blew cold at idle with rising coolant temps.',
    },
    solution: {
      ru: 'Сделали тест CO₂ (ГБЦ цела), заменили заклинивший термостат и промыли радиатор печки.',
      ka: 'ჩატარდა CO₂ ტესტი (ГБЦ მთელია), შეიცვალა თერმოსტატი და გაირეცხა რადიატორი.',
      en: 'Performed CO₂ test (head gasket OK), replaced stuck thermostat & flushed heater core.',
    },
    priceGel: 240,
    duration: { ru: '4 часа', ka: '4 საათი', en: '4 hours' },
  },
  {
    id: 'case_bmw_brakes',
    car: 'BMW X3 (F25)',
    problem: {
      ru: 'Сильная вибрация в руль при торможении со скорости 90+ км/ч.',
      ka: 'საჭის ძლიერი ვიბრაცია დამუხრუჭებისას 90+ კმ/სთ სიჩქარიდან.',
      en: 'Strong steering wheel judder when braking from 90+ km/h.',
    },
    solution: {
      ru: 'Заменили передние тормозные диски с колодками, очистили и смазали направляющие суппортов.',
      ka: 'შეიცვალა წინა სამუხრუჭე დისკები და ხუნდები, გაიწმინდა სუპორტები.',
      en: 'Replaced front rotors & pads, cleaned and lubricated caliper guide pins.',
    },
    priceGel: 140,
    duration: { ru: '2 часа', ka: '2 საათი', en: '2 hours' },
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev_yakov',
    author: 'Yakov Yaskevich',
    avatar: '/img/reviews/yakov_yaskevich.png',
    rating: 5,
    text: {
      ru: 'Отличный сервис! Нужно было проверить выхлопную, ремень генератора, поднять койловеры и выяснить причину запаха бензина. Оперативно подобрали время, разобрались в проблемах, помогли с подбором и покупкой запчастей. Все проблемы решены быстро и без спешки.',
      ka: 'შესანიშნავი სერვისი! მოწესრიგებულად და სწრაფად შევთანხმდით მიღების დროს, გავარკვიეთ პრობლემები, დაგვეხმარნენ ნაწილების ძიებაში და შეძენაში. ყველა პრობლემა მოგვარდა.',
      en: 'Excellent service! Needed exhaust check, alternator belt, coilover adjustment and fuel smell diagnosis. Polite, responsive, helped source parts, and solved every issue thoroughly.',
    },
  },
  {
    id: 'rev_vadim',
    author: 'Вадим Богоратов',
    avatar: '/img/reviews/vadim_bogoratov.jpeg',
    rating: 5,
    text: {
      ru: 'Отличный сервис, по записи, мастер Александр профи, всё хорошо объясняет по ходу ремонта и быстро делает. Обслуживал ходовую и тормоза, спектр работ широкий. Рекомендую.',
      ka: 'შესანიშნავი სერვისი, ჩაწერით, ოსტატი ალექსანდრე პროფესიონალია, ყველაფერს კარგად ხსნის რემონტის დროს და სწრაფად მუშაობს. გირჩევთ.',
      en: 'Great service by appointment. Master Alexander is a true pro—explains everything clearly during repair and works fast. Serviced chassis and brakes. Recommended!',
    },
  },
  {
    id: 'rev_andrey',
    author: 'Andrey Demedyuk',
    avatar: '/img/reviews/andrey_demedyuk.png',
    rating: 5,
    text: {
      ru: 'Хороший сервис: всё чисто, просторно, нету такого, что одна машина на другой. Записался через WhatsApp на замену масла к Ивану. Всё сделал быстро и качественно. Параллельно обсудили состояние рычагов подвески. Обслуживание на 5+.',
      ka: 'კარგი სერვისი: ყველაფერი სუფთაა, ფართო. WhatsApp-ით ჩავეწერე ზეთის შეცვლაზე ივანესთან. ყველაფერი სწრაფად და ხარისხიანად გაკეთდა. მომსახურება 5+.',
      en: 'Clean and spacious workshop. Booked an oil change via WhatsApp with Ivan—fast, tidy work, plus we inspected the front control arms together. 5+ service.',
    },
  },
  {
    id: 'rev_qq',
    author: 'Q Q',
    avatar: '/img/reviews/ya_default.png',
    rating: 5,
    text: {
      ru: 'Профессионалы своего дела! Качественное, последовательное исполнение с фотоотчётом на всех этапах. Работы выполнили даже раньше обещанного срока. Отличная организованная работа!',
      ka: 'პროფესიონალები თავიანთ სფეროში! ხარისხიანი შესრულება ფოტოანგარიშებით ყველა ეტაპზე. სამუშაოები დასრულდა ვადაზე ადრე.',
      en: 'True professionals! Consistent quality with photo reports at every stage, and finished ahead of the promised schedule. Highly organized team!',
    },
  },
  {
    id: 'rev_alexander',
    author: 'Alexander Sobolev',
    avatar: '/img/reviews/alexander_sobolev.png',
    rating: 5,
    text: {
      ru: 'Было страшно заезжать в случайные автосервисы в Батуми, не внушали доверия. Нашёл этот сервис — работают спокойно, рассудительно, всё показывают и объясняют. Мне нравится.',
      ka: 'ბათუმში შემთხვევით ავტოსერვისებში შესვლა საშიში იყო. ვიპოვე ეს სერვისი — ყველაფერს მშვიდად, გონივრულად აკეთებენ, მომწონს.',
      en: 'Was hesitant to visit random shops in Batumi, then found Georgia Like Auto. Calm, methodical approach, transparent pricing and clear explanations.',
    },
  },
];
