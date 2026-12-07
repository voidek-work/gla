import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRANDS_DATA } from './seo-data-brands.mjs';
import { SERVICES_DATA } from './seo-data-services.mjs';
import { COMBOS_DATA } from './seo-data-combos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const contentRoot = path.join(rootDir, 'src', 'content');

const LANGS = ['ru', 'ka', 'en'];

function yamlField(key, val) {
  return key + ': ' + JSON.stringify(val);
}

function writeMd(relPath, frontmatterLines, body) {
  const fullPath = path.join(contentRoot, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  const content = '---\n' + frontmatterLines.join('\n') + '\n---\n\n' + body.trim() + '\n';
  fs.writeFileSync(fullPath, content, 'utf8');
}

function buildBrandFile(brand, lang) {
  const modelsText = brand.models.join(', ');

  const meta = {
    ru: {
      title: 'Ремонт ' + brand.name + ' в Батуми — цены, диагностика, запчасти | Georgia Like Auto',
      desc: 'Профессиональный ремонт и ТО ' + brand.name + ' (' + modelsText + ') в Батуми. Диагностика ходовой 0 ₾ при ремонте, подбор запчастей по VIN, гарантия до 6 мес.',
      h1: 'Ремонт и обслуживание ' + brand.name + ' в Батуми',
      lead: 'Мультибрендовый автосервис Georgia Like Auto обслуживает легковые ' + brand.name + ' (' + modelsText + ') с фотоотчётом в WhatsApp и гарантией до 6 месяцев.',
      faq: [
        {
          q: 'Какие модели ' + brand.name + ' вы обслуживаете в Батуми?',
          a: 'Принимаем все легковые и кроссоверы ' + brand.name + ', включая ' + modelsText + ' (версии из США, Европы, Японии и Кореи).',
        },
        {
          q: 'Можно ли приехать со своими запчастями на ' + brand.name + '?',
          a: 'Да, вы можете привезти свои детали или поручить нам точный подбор по VIN (оригинал и проверенные аналоги).',
        },
        {
          q: 'Сколько стоит диагностика ' + brand.name + '?',
          a: 'Диагностика ходовой на подъёмнике стоит 30 ₾ (0 ₾ при дальнейшем ремонте у нас), комплексная диагностика — 120 ₾.',
        },
      ],
      body:
        '## Почему владельцы ' +
        brand.name +
        ' в Батуми выбирают Georgia Like Auto\n\n' +
        'Мы работаем по предварительной записи на 3 подъёмниках без живых очередей. Перед началом ремонта ' +
        brand.name +
        ' мастер показывает неисправность на месте или отправляет короткий видеоотчёт с подъёмника в WhatsApp.\n\n' +
        '### Особенности обслуживания ' +
        brand.name +
        '\n\n' +
        'Для ' +
        modelsText +
        ' мы используем динамометрический инструмент, 20-тонный пресс для сайлентблоков и профильные сканеры. Точные цены на работы подтягиваются из нашей CRM прямо в таблицу ниже.',
    },
    ka: {
      title: brand.name + ' შეკეთება და დიაგნოსტიკა ბათუმში — ფასები | Georgia Like Auto',
      desc: brand.name + ' (' + modelsText + ') პროფესიონალური სერვისი ბათუმში: სავალი ნაწილი, ძრავა, ტო, ნაწილები VIN-ით, გარანტია 6 თვემდე.',
      h1: brand.name + ' შეკეთება და ტექნიკური მომსახურება ბათუმში',
      lead: 'ავტოსერვისი Georgia Like Auto ემსახურება ' + brand.name + '-ის მოდელებს (' + modelsText + ') WhatsApp ფოტოანგარიშით და 6 თვემდე გარანტიით.',
      faq: [
        {
          q: brand.name + '-ის რომელ მოდელებს ემსახურებით ბათუმში?',
          a: 'ვმუშაობთ ' + brand.name + '-ის ყველა მსუბუქ მოდელზე, მათ შორის: ' + modelsText + ' (აშშ, ევროპული და იაპონური ვერსიები).',
        },
        {
          q: 'შემიძლია საკუთარი ნაწილებით მოსვლა ' + brand.name + '-ზე?',
          a: 'დიახ, შეგიძლიათ მოიტანოთ საკუთარი ნაწილები ან შეგვიკვეთოთ ზუსტი შერჩევა VIN კოდით.',
        },
        {
          q: 'რა ღირს ' + brand.name + '-ის დიაგნოსტიკა?',
          a: 'სავალი ნაწილის დათვალიერება 30 ₾ (ჩვენთან შეკეთებისას 0 ₾), კომპლექსური დიაგნოსტიკა — 120 ₾.',
        },
      ],
      body:
        '## ' +
        brand.name +
        '-ის სერვისი Georgia Like Auto-ში\n\n' +
        'ვმუშაობთ წინასწარი ჩაწერით 3 ამწეზე. რემონტის დაწყებამდე ოსტატი გაჩვენებთ პრობლემას ამწეზე ან გიგზავნით ვიდეოანგარიშს WhatsApp-ში.\n\n' +
        '### ტექნიკური სიზუსტე ' +
        modelsText +
        '-სთვის\n\n' +
        'ვიყენებთ 20-ტონიან ჰიდრავლიკურ პრესს, დინამომეტრულ გასაღებებს და თანამედროვე დიაგნოსტიკურ სკანერებს.',
    },
    en: {
      title: brand.name + ' Repair & Maintenance in Batumi — Prices & Diagnostics | Georgia Like Auto',
      desc: 'Trusted ' + brand.name + ' service (' + modelsText + ') in Batumi. Chassis check 0 ₾ with repair, VIN parts matching, and up to 6-month warranty.',
      h1: brand.name + ' Repair & Service in Batumi',
      lead: 'Georgia Like Auto services passenger ' + brand.name + ' vehicles (' + modelsText + ') with WhatsApp photo reports and up to 6-month warranty.',
      faq: [
        {
          q: 'Which ' + brand.name + ' models do you service in Batumi?',
          a: 'We service all passenger ' + brand.name + ' models including ' + modelsText + ' across US, EU, Japan, and Korea specs.',
        },
        {
          q: 'Can I bring my own spare parts for ' + brand.name + '?',
          a: 'Yes, you can supply your own parts or let us match OEM / trusted aftermarket parts precisely by VIN.',
        },
        {
          q: 'How much is ' + brand.name + ' diagnostics?',
          a: 'Lift chassis check is 30 ₾ (0 ₾ if you repair with us); full complex pre-purchase/system diagnostics is 120 ₾.',
        },
      ],
      body:
        '## Why ' +
        brand.name +
        ' Owners in Batumi Choose Georgia Like Auto\n\n' +
        'We work strictly by appointment across 3 hydraulic lifts so your car never waits in chaotic queues. Before touching anything, our mechanic films any worn component on the lift and sends the video to your WhatsApp.\n\n' +
        '### Service Coverage for ' +
        modelsText +
        '\n\n' +
        'Equipped with a 20-ton bushing press, torque wrenches, CO₂ coolant testers, and multi-brand OBD scanners.',
    },
  };

  const m = meta[lang];
  const fm = [
    yamlField('lang', lang),
    yamlField('slugKey', brand.slug),
    yamlField('brandName', brand.name),
    yamlField('region', brand.region),
    yamlField('title', m.title),
    yamlField('description', m.desc),
    yamlField('h1', m.h1),
    yamlField('lead', m.lead),
    yamlField('popularModels', brand.models),
    yamlField('commonIssues', brand.issues[lang]),
    yamlField('crmPriceIds', brand.priceIds),
    yamlField('featuredServices', brand.featuredServices),
    yamlField('faq', m.faq),
  ];

  writeMd(path.join('brands', lang, brand.slug + '.md'), fm, m.body);
}

function getServiceDetailsByCategory(svc, lang) {
  const catTemplates = {
    diagnostics: {
      ru: {
        symptoms: ['Появились посторонние звуки, вибрация или ошибки на панели', 'Планируете покупку авто или дальнюю поездку', 'Нужно точно понять причину неисправности перед покупкой деталей'],
        risks: ['Замена исправных запчастей наугад в других сервисах', 'Пропуск скрытого дефекта, перерастающего в дорогой ремонт', 'Риски безопасности при езде с изношенной ходовой или тормозами'],
        steps: ['Короткий опрос по симптомам и истории автомобиля', 'Проверка на подъёмнике и/или подключение диагностического сканера', 'Фото- или видеоотчёт с точной сметой в лари на ремонт и запчасти'],
      },
      ka: {
        symptoms: ['უცხო ხმები, ვიბრაცია ან შეცდომა პანელზე', 'გეგმავთ მანქანის ყიდვას ან შორ მგზავრობას', 'გჭირდებათ ზუსტი მიზეზის დადგენა ნაწილების ყიდვამდე'],
        risks: ['გამართული დეტალების ტყუილად შეცვლა', 'ფარული დეფექტის გამორჩენა და ძვირი რემონტი', 'უსაფრთხოების რისკი გზაზე'],
        steps: ['სიმპტომების და ისტორიის მოკლე განხილვა', 'შემოწმება ამწეზე და/ან დიაგნოსტიკური სკანერით', 'ფოტო/ვიდეოანგარიში და ზუსტი ხარჯთაღრიცხვა ლარში'],
      },
      en: {
        symptoms: ['New noises, vibrations, or dashboard warning lights', 'Planning to buy a used car or take a long road trip', 'Need accurate root-cause proof before ordering parts'],
        risks: ['Guesswork parts replacement that fails to fix the problem', 'Missing minor issues until they cause major damage', 'Safety hazards with worn steering or brakes'],
        steps: ['Brief symptom & vehicle history review', 'Hydraulic lift inspection and/or full OBD telemetry check', 'Photo/video WhatsApp report with exact upfront GEL quote'],
      },
    },
    maintenance: {
      ru: {
        symptoms: ['Подошёл регламентный пробег (5–10 тыс. км для ДВС, 40–60 тыс. км для КПП)', 'Потемнение жидкости, запотевание или лёгкие толчки', 'Машина недавно прибыла из США/Японии без точной истории ТО'],
        risks: ['Ускоренный износ двигателя или трансмиссии на старом масле', 'Перегрев и заклинивание узлов в летних пробках Батуми', 'Дорогостоящая замена агрегата целиком вместо планового ТО'],
        steps: ['Подбор расходников и допусков масел строго по VIN-коду', 'Аккуратный слив старой жидкости, очистка пробок/поддона и замена фильтров', 'Контроль уровня по температуре/щупу, проверка отсутствия течей и сброс интервала'],
      },
      ka: {
        symptoms: ['მოვიდა გეგმიური გარბენი (5–10 ათასი კმ ძრავისთვის, 40–60 ათასი კოლოფისთვის)', 'სითხის გამუქება ან მსუბუქი ბიძგები', 'ახალი ჩამოყვანილი ავტომობილი უცნობი ისტორიით'],
        risks: ['ძრავის და კოლოფის დაჩქარებული ცვეთა', 'გადახურება ზაფხულის საცობებში', 'ძვირადღირებული აგრეგატის შეცვლის საჭიროება'],
        steps: ['ზეთების და ფილტრების შერჩევა VIN-ით', 'ძველი სითხის ჩამოცლა, გაწმენდა და ფილტრის შეცვლა', 'დონის კონტროლი და გაჟონვის შემოწმება'],
      },
      en: {
        symptoms: ['Reached service interval (5–10k km engine, 40–60k km gearbox)', 'Darkened fluid or minor shift hesitation', 'Recently imported vehicle with unknown service history'],
        risks: ['Accelerated wear of internal bearings, belts, or gears', 'Summer traffic overheating and sludge buildup', 'Costly full-unit replacement instead of routine service'],
        steps: ['VIN-verified OEM fluid spec and filter selection', 'Clean drain, pan/housing cleaning, and new filter fitment', 'Temperature/dipstick level check, leak inspection, and service reset'],
      },
    },
    engine: {
      ru: {
        symptoms: ['Посторонний шум, свист, вибрация или стук под капотом', 'Подтёки масла/антифриза, дымление или перегрев', 'Потеря тяги, плавающие обороты или ошибка Check Engine'],
        risks: ['Обрыв/перескок ГРМ и встреча клапанов с поршнями', 'Поведённая ГБЦ после перегрева мотора', 'Необходимость капитального ремонта или полной замены ДВС'],
        steps: ['Первичная диагностика (сканер, тест CO₂ или дымогенератор)', 'Согласование сметы и подбор оригинальных прокладок/комплектов по VIN', 'Сборка по заводским моментам затяжки, тест-драйв и гарантия до 6 мес.'],
      },
      ka: {
        symptoms: ['უცხო ხმაური, სტვენა ან ვიბრაცია ძრავში', 'ზეთის ან ანტიფრიზის გაჟონვა, გადახურება', 'ძალის დაკარგვა ან Check Engine'],
        risks: ['ГРМ გაწყვეტა და სარქველების დაზიანება', 'გადახურების გამო ГБЦ-ს დეფორმაცია', 'ძრავის სრული შეცვლის საჭიროება'],
        steps: ['პირველადი დიაგნოსტიკა (სკანერი, CO₂ ან ბოლის გენერატორი)', 'ფასის შეთანხმება და დეტალების შერჩევა VIN-ით', 'აწყობა დინამომეტრით და გარანტია 6 თვემდე'],
      },
      en: {
        symptoms: ['Unusual rattling, whining, or vibration under the hood', 'Oil/coolant leaks, steam, or rising temperature', 'Loss of power, rough idle, or Check Engine light'],
        risks: ['Timing failure causing catastrophic valve-to-piston contact', 'Warped cylinder head from sustained overheating', 'Full engine replacement instead of targeted repair'],
        steps: ['Targeted diagnostics (OBD scan, CO₂ test, or smoke leak check)', 'Upfront GEL estimate and OEM-spec parts matching by VIN', 'Torque-spec assembly, leak/pressure test, and up to 6-mo warranty'],
      },
    },
    suspension: {
      ru: {
        symptoms: ['Стук, хруст или скрип при проезде неровностей и поворотах', 'Гул или вибрация на скорости, люфт рулевого колеса', 'Порванный пыльник или увод автомобиля в сторону'],
        risks: ['Вырыв шаровой опоры или разрушение подшипника в движении', 'Быстрое убийство резины и соседних узлов подвески', 'Увеличение тормозного пути и потеря курсовой устойчивости'],
        steps: ['Проверка ходовой на подъёмнике с видеоотчётом люфтов (0 ₾ при ремонте)', 'Замена узла со специнструментом или перепрессовка на прессе 20 т', 'Протяжка сайлентблоков под нагрузкой и контрольный выезд'],
      },
      ka: {
        symptoms: ['კაკუნი, ხრაშუნი ან ჭრიჭინი მოხვევისას და იამებზე', 'გუგუნი სიჩქარეზე ან საჭის ფოლხვა', 'გახეული პილნიკი ან მანქანის გვერდზე წაღება'],
        risks: ['შარავოის ამოვარდნა ან საკისრის ჩაშლა მოძრაობისას', 'საბურავების სწრაფი გაფუჭება', 'მართვის კონტროლის დაკარგვა'],
        steps: ['ამწეზე შემოწმება ვიდეოანგარიშით (0 ₾ შეკეთებისას)', 'შეცვლა სპეციალური ინსტრუმენტით ან 20ტ პრესით', 'საბოლოო შემოწმება დატვირთვის ქვეშ'],
      },
      en: {
        symptoms: ['Clunking, clicking, or creaking over bumps and turns', 'Speed-dependent humming or steering wheel play', 'Torn rubber boots or car pulling to one side'],
        risks: ['Ball joint or bearing failure while driving', 'Rapid tire wear and cascading suspension damage', 'Longer stopping distance and unstable handling'],
        steps: ['Lift check with WhatsApp video proof (0 ₾ when repaired with us)', 'Clean replacement or 20-ton hydraulic press fitment', 'Suspension bushings torqued at ride height + road check'],
      },
    },
    transmission: {
      ru: {
        symptoms: ['Пробуксовка сцепления, тугая педаль или шум выжимного', 'Удары, аварийный режим или течь масла по корпусу КПП', 'Вибрация при трогании с места или на подъёме'],
        risks: ['Полная потеря хода в самый неподходящий момент', 'Повреждение маховика или корпуса трансмиссии', 'Кратный рост стоимости ремонта при затягивании'],
        steps: ['Осмотр приводов, опор, течей и чтение ошибок трансмиссии', 'Снятие КПП, дефектовка сопутствующих сальников и выжимного', 'Установка, заправка свежим маслом и проверка переключений'],
      },
      ka: {
        symptoms: ['ცეპლენიის ბუქსაობა ან ვიჟიმნოის ხმაური', 'დარტყმები ან ზეთის გაჟონვა კოლოფიდან', 'ვიბრაცია დაძვრისას'],
        risks: ['მოძრაობის სრული შეწყვეტა გზაზე', 'მახოვიკის ან კორპუსის დაზიანება', 'რემონტის გაძვირება'],
        steps: ['პირველადი დათვალიერება და შეცდომების წაკითხვა', 'კოლოფის მოხსნა და სალნიკების შემოწმება', 'მონტაჟი, ახალი ზეთი და ტესტირება'],
      },
      en: {
        symptoms: ['Clutch slipping, stiff pedal, or release bearing noise', 'Harsh shifts, limp mode, or gearbox oil leaks', 'Shuddering on takeoff or steep hills'],
        risks: ['Complete loss of drive on the road', 'Flywheel scoring or transmission casing damage', 'Significantly higher repair bill if ignored'],
        steps: ['Inspection of mounts, axles, leaks, and fault codes', 'Gearbox removal and check of rear main seal / fork / slave cylinder', 'Clean installation, fresh gear oil/ATF, and road verification'],
      },
    },
    brakes: {
      ru: {
        symptoms: ['Скрип, скрежет металла или биение руля при торможении', 'Увод машины в сторону или тугая/проваливающаяся педаль', 'Сильный нагрев одного из колёсных дисков после поездки'],
        risks: ['Отказ тормозов на затяжном спуске или в экстренной ситуации', 'Порча тормозного диска заклинившим суппортом', 'Перегрев и закипание тормозной жидкости'],
        steps: ['Замер толщины дисков/колодок и проверка хода поршней и направляющих', 'Очистка ступицы и скоб от коррозии, замена деталей и смазка', 'Прокачка системы при необходимости и проверка работы тормозов'],
      },
      ka: {
        symptoms: ['წრიპინი, მეტალის ხმა ან ვიბრაცია დამუხრუჭებისას', 'მანქანის გვერდზე წაღება', 'ერთ-ერთი დისკის გადახურება'],
        risks: ['მუხრუჭების ეფექტურობის დაკარგვა', 'დისკის დაზიანება გაჭედილი სუპორტით', 'სამუხრუჭე სითხის ადუღება'],
        steps: ['დისკების და ხუნდების სისქის შემოწმება', 'სტუპიცის და მიმმართველების გაწმენდა და შეზეთვა', 'დაჰაერება და ტესტირება'],
      },
      en: {
        symptoms: ['Squealing, grinding, or steering vibration while braking', 'Car pulling to one side or soft brake pedal', 'One wheel running noticeably hotter after driving'],
        risks: ['Reduced stopping power in emergency braking', 'Ruined brake rotors from a seized caliper pin/piston', 'Brake fluid boiling on mountain descents'],
        steps: ['Thickness check of pads/rotors and caliper piston inspection', 'Hub rust cleaning, guide pin lubrication, and component swap', 'Fluid bleed if needed and brake feel verification'],
      },
    },
    electric: {
      ru: {
        symptoms: ['Садится аккумулятор за ночь, мерцает свет или не крутит стартер', 'Горят ошибки ABS, Airbag или датчиков двигателя', 'Не работает стеклоподъёмник, свет, камера или парктроники'],
        risks: ['Короткое замыкание и оплавление жгутов проводки', 'Внезапная остановка авто из-за отказа генератора/датчика', 'Окисление блоков управления из-за влаги Батуми'],
        steps: ['Компьютерное сканирование и проверка АКБ/генератора под нагрузкой', 'Точечный поиск обрыва, КЗ или утечки тока без колхозных скруток', 'Пайка/термоусадка с защитой от влаги и контрольная проверка'],
      },
      ka: {
        symptoms: ['აკუმულატორის დაჯდომა ან სტარტერის გაუმართაობა', 'ABS / Airbag / სენსორების შეცდომები', 'განათების, კამერის ან მინამწმენდის პრობლემა'],
        risks: ['მოკლე ჩართვა და გაყვანილობის დაზიანება', 'გზაში გაჩერება გენერატორის გამო', 'ბლოკების დაჟანგვა ტენიანობისგან'],
        steps: ['სკანირება და აკუმულატორის/გენერატორის შემოწმება', 'დაზიანების ზუსტი ადგილის პოვნა', 'საიმედო აღდგენა ტენიანობისგან დაცვით'],
      },
      en: {
        symptoms: ['Overnight battery drain, flickering lights, or no-crank', 'ABS, Airbag, or engine sensor warning codes', 'Malfunctioning windows, lights, backup camera, or sensors'],
        risks: ['Short circuits and melted wiring harnesses', 'Stranded vehicle due to alternator or crank sensor failure', 'Corrosion damage to ECUs in humid coastal weather'],
        steps: ['OBD scan plus battery & charging load test', 'Pinpoint tracing of open circuits, shorts, or parasitic draws', 'Soldered/heat-shrunk moisture-sealed repair and test'],
      },
    },
    body_interior: {
      ru: {
        symptoms: ['Слабо дует или холодная печка, запотевают стёкла', 'Влага под ковриками после дождя в Батуми', 'Громкий рык выхлопа или запах выхлопных газов'],
        risks: ['Гниение проводки и блоков под ковролином от воды', 'Плесень и коррозия пола салона', 'Прогар гофры/элементов выхлопа и отрыв креплений'],
        steps: ['Точная локализация проблемы (пролив водой, осмотр на подъёмнике)', 'Аккуратная разборка элементов салона или сварка полуавтоматом', 'Проверка герметичности и чистоты салона при выдаче авто'],
      },
      ka: {
        symptoms: ['ფეჩი არ ათბობს ან მინები იორთქლება', 'სალონში წყალი წვიმის შემდეგ', 'გამონაბოლქვის ხმაური ან სუნი'],
        risks: ['ხალიჩის ქვეშ გაყვანილობის და ბლოკების დაჟანგვა', 'იატაკის კოროზია', 'მაყუჩის ჩამოვარდნა ან დაზიანება'],
        steps: ['პრობლემის ზუსტი ლოკალიზაცია ამწეზე ან წყლით შემოწმებით', 'სალონის აკურატული დაშლა ან შედუღება', 'ჰერმეტულობის საბოლოო კონტროლი'],
      },
      en: {
        symptoms: ['Cold/weak cabin heater or stubbornly foggy windows', 'Wet carpets after Batumi rainstorms', 'Loud exhaust roar or exhaust fumes near cabin'],
        risks: ['Water corroding under-carpet wiring and airbag/body modules', 'Mold and floorpan rust', 'Exhaust pipe separation or flex-joint failure'],
        steps: ['Targeted leak trace or hydraulic lift exhaust inspection', 'Careful trim/dash work or MIG/inverter welding', 'Dryness / seal check and spotless interior handover'],
      },
    },
  };

  return catTemplates[svc.category][lang];
}

function buildServiceFile(svc, lang) {
  const name = svc.name[lang];
  const lead = svc.lead[lang];
  const dur = svc.duration[lang];
  const details = getServiceDetailsByCategory(svc, lang);

  const meta = {
    ru: {
      title: name + ' в Батуми — цена, сроки, запись | Georgia Like Auto',
      desc: name + ' в автосервисе Georgia Like Auto (Батуми). ' + lead + ' Среднее время: ' + dur + '. Гарантия до 6 мес.',
      h1: name + ' в Батуми',
      faq: [
        { q: 'Сколько времени занимает: ' + name + '?', a: 'В среднем работа занимает ' + dur + ' при наличии всех деталей. Точный срок мастер назовёт после осмотра.' },
        { q: 'Какая гарантия на работу?', a: 'Мы предоставляем гарантию до 6 месяцев на выполненные работы и установленные нами запчасти.' },
        { q: 'Можно ли подобрать запчасти по VIN перед визитом?', a: 'Да, напишите VIN-код в наш WhatsApp-чат — подберём оригинал или надёжный аналог и закажем к вашему приезду.' },
      ],
      body:
        '## ' +
        name +
        ' в автосервисе Georgia Like Auto\n\n' +
        'В Батуми важно делать обслуживание вовремя и без лишней замены исправных деталей. Перед началом работ мы показываем состояние узла вживую или отправляем короткий видеоотчёт в WhatsApp.\n\n' +
        '### Прозрачная смета и подбор запчастей\n\n' +
        'Актуальная стоимость услуги подгружается напрямую из нашей CRM. При заказе запчастей по VIN через нас все детали приезжают точно к времени вашей записи.',
    },
    ka: {
      title: name + ' ბათუმში — ფასი და ჩაწერა | Georgia Like Auto',
      desc: name + ' ბათუმში (Georgia Like Auto). ' + lead + ' დრო: ' + dur + '. გარანტია 6 თვემდე.',
      h1: name + ' ბათუმში',
      faq: [
        { q: 'რა დრო სჭირდება: ' + name + '?', a: 'საშუალოდ სამუშაო გრძელდება ' + dur + ' საჭირო დეტალების არსებობისას.' },
        { q: 'რა გარანტია გაქვთ სამუშაოზე?', a: 'ჩვენს მიერ შესრულებულ სამუშაოსა და დამონტაჟებულ ნაწილებზე მოქმედებს 6 თვემდე გარანტია.' },
        { q: 'შემიძლია ნაწილების შერჩევა VIN კოდით?', a: 'დიახ, მოგვწერეთ VIN WhatsApp-ჩატში და შეგირჩევთ ორიგინალ ან სანდო ანალოგს.' },
      ],
      body:
        '## ' +
        name +
        ' Georgia Like Auto-ში\n\n' +
        'სამუშაოს დაწყებამდე ოსტატი გაჩვენებთ დაზიანებულ კვანძს ამწეზე ან გიგზავნით ვიდეოანგარიშს WhatsApp-ში. ჩვენ არ ვცვლით გამართულ დეტალებს.\n\n' +
        '### ზუსტი ფასები და ნაწილები VIN-ით\n\n' +
        'ფასები იტვირთება ჩვენი CRM სისტემიდან და ყოველთვის აქტუალურია.',
    },
    en: {
      title: name + ' in Batumi — Prices & Booking | Georgia Like Auto',
      desc: name + ' at Georgia Like Auto in Batumi. ' + lead + ' Typical time: ' + dur + '. Warranty up to 6 months.',
      h1: name + ' in Batumi',
      faq: [
        { q: 'How long does ' + name.toLowerCase() + ' take?', a: 'Typical workshop time is ' + dur + ' once parts are ready. Exact timing is confirmed after initial inspection.' },
        { q: 'Do you provide a warranty?', a: 'Yes, we provide up to 6 months warranty on labor and parts sourced & installed by our team.' },
        { q: 'Can you match the spare parts by VIN beforehand?', a: 'Yes, send your 17-digit VIN in our WhatsApp chat and we will prepare OEM or proven aftermarket options.' },
      ],
      body:
        '## ' +
        name +
        ' at Georgia Like Auto\n\n' +
        'In Batumi, reliable mechanical work means fixing the actual root cause—never replacing healthy parts. Before starting, we send a short video or photo from the lift via WhatsApp for your approval.\n\n' +
        '### Live CRM Pricing & VIN Parts Matching\n\n' +
        'Prices shown below are synced directly from our CRM at build time. Send your VIN if you need parts sourced for your appointment.',
    },
  };

  const m = meta[lang];
  const fm = [
    yamlField('lang', lang),
    yamlField('slugKey', svc.slug),
    yamlField('category', svc.category),
    yamlField('title', m.title),
    yamlField('description', m.desc),
    yamlField('h1', m.h1),
    yamlField('lead', lead),
    yamlField('durationLabel', dur),
    yamlField('symptoms', details.symptoms),
    yamlField('risks', details.risks),
    yamlField('steps', details.steps),
    yamlField('crmPriceIds', svc.priceIds),
    yamlField('relatedServices', svc.related),
    yamlField('popularBrands', svc.brands),
    yamlField('faq', m.faq),
  ];

  writeMd(path.join('services', lang, svc.slug + '.md'), fm, m.body);
}

function buildComboFile(combo, lang) {
  const faqMap = {
    ru: [
      { q: 'Сколько стоит услуга «' + combo.h1.ru + '»?', a: 'Актуальные расценки приведены в блоке прайса ниже — цифры подтягиваются напрямую из нашей CRM. Точную смету с учётом запчастей по VIN скажем до начала работ.' },
      { q: 'Какая гарантия даётся на ремонт?', a: 'Гарантия на выполненные работы составляет до 6 месяцев, а все этапы фиксируются на фото/видео в WhatsApp.' },
      { q: 'Нужна ли предварительная запись?', a: 'Да, мы работаем по записи (пн–пт 10:00–19:00), чтобы ваш автомобиль сразу заехал на свободный подъёмник без ожидания.' },
    ],
    ka: [
      { q: 'რა ღირს ' + combo.h1.ka + '?', a: 'აქტუალური ფასები მოცემულია ქვემოთ CRM-ის ცხრილში. ზუსტ ხარჯთაღრიცხვას ნაწილებთან ერთად წინასწარ შევათანხმებთ.' },
      { q: 'რა გარანტია მოქმედებს?', a: 'სამუშაოებზე მოქმედებს 6 თვემდე გარანტია და გიგზავნით ფოტო/ვიდეოანგარიშს WhatsApp-ში.' },
      { q: 'საჭიროა თუ არა წინასწარი ჩაწერა?', a: 'დიახ, ვმუშაობთ ჩაწერით (ორშ–პარ 10:00–19:00), რათა ლოდინის გარეშე შემოხვიდეთ ბოქსში.' },
    ],
    en: [
      { q: 'How much does ' + combo.h1.en.toLowerCase() + ' cost?', a: 'Live labor prices synced from our CRM are listed below. We confirm the final quote including VIN-matched parts before starting.' },
      { q: 'Is there a warranty on this job?', a: 'Yes, up to 6 months warranty on labor and installed parts, with WhatsApp photo/video reports.' },
      { q: 'Should I book an appointment in advance?', a: 'Yes, we schedule by appointment (Mon–Fri 10:00–19:00) so a hydraulic lift is reserved for your arrival.' },
    ],
  };

  const bodyMap = {
    ru:
      '## Профессиональный подход к ' +
      combo.brandName +
      '\n\n' +
      'В Georgia Like Auto мы регулярно выполняем эту работу для владельцев ' +
      combo.brandName +
      ' в Батуми. У нас есть необходимые специнструменты, динамометрические ключи и проверенные каналы поставки запчастей по VIN.\n\n' +
      'Вы получаете полную прозрачность: видеоотчёт с подъёмника, честное согласование стоимости и гарантию до 6 месяцев.',
    ka:
      '## პროფესიონალური სერვისი ' +
      combo.brandName +
      '-სთვის\n\n' +
      'Georgia Like Auto-ში რეგულარულად ვასრულებთ ამ სამუშაოს ბათუმში. გვაქვს სპეციალური ინსტრუმენტები, დინამომეტრული გასაღებები და ნაწილების სანდო შერჩევა VIN-ით.',
    en:
      '## Specialized Care for ' +
      combo.brandName +
      '\n\n' +
      'Our technicians in Batumi perform this repair regularly on ' +
      combo.brandName +
      ' vehicles using proper locking tools, torque specs, and VIN-matched parts—backed by WhatsApp video proof and up to 6-month warranty.',
  };

  const fm = [
    yamlField('lang', lang),
    yamlField('slugKey', combo.slug),
    yamlField('brandSlug', combo.brandSlug),
    yamlField('brandName', combo.brandName),
    yamlField('serviceSlug', combo.serviceSlug),
    yamlField('title', combo.title[lang]),
    yamlField('description', combo.desc[lang]),
    yamlField('h1', combo.h1[lang]),
    yamlField('lead', combo.lead[lang]),
    yamlField('highlights', combo.highlights[lang]),
    yamlField('symptoms', combo.symptoms[lang]),
    yamlField('crmPriceIds', combo.priceIds),
    yamlField('faq', faqMap[lang]),
  ];

  writeMd(path.join('combos', lang, combo.slug + '.md'), fm, bodyMap[lang]);
}

// Clean & generate
for (const dir of ['brands', 'services', 'combos']) {
  fs.rmSync(path.join(contentRoot, dir), { recursive: true, force: true });
}

let count = 0;
for (const lang of LANGS) {
  for (const b of BRANDS_DATA) {
    buildBrandFile(b, lang);
    count++;
  }
  for (const s of SERVICES_DATA) {
    buildServiceFile(s, lang);
    count++;
  }
  for (const c of COMBOS_DATA) {
    buildComboFile(c, lang);
    count++;
  }
}

console.log(
  'Generated ' +
    count +
    ' SEO Markdown files (' +
    BRANDS_DATA.length * 3 +
    ' brands, ' +
    SERVICES_DATA.length * 3 +
    ' services, ' +
    COMBOS_DATA.length * 3 +
    ' combos).'
);
