export const BRANDS_DATA = [
  {
    slug: 'toyota',
    name: 'Toyota',
    region: 'japan',
    models: ['Prius', 'Camry', 'RAV4', 'Corolla', 'Highlander', 'C-HR', 'Aqua'],
    priceIds: ['complex_diagnostics', 'chassis_diagnostics', 'oil_change_engine', 'atf_change_partial', 'cv_joint', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'chassis-diagnostics', 'engine-oil-change', 'atf-cvt-oil-change', 'cv-joint', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Передняя подвеска и ШРУСы на дорогах Батуми', detail: 'Стойки стабилизатора, шаровые и наружные гранаты Prius/Camry быстрее изнашиваются на брусчатке и ямах.' },
        { title: 'Обслуживание гибридной трансмиссии e-CVT', detail: 'Регулярная замена ATF WS каждые 40–60 тыс. км продлевает ресурс планетарного редуктора.' },
        { title: 'Система охлаждения инвертора и ДВС', detail: 'Промывка радиаторов и замена помпы предотвращают перегрев в летних пробках Батуми.' },
      ],
      ka: [
        { title: 'წინა სავალი ნაწილი და შრუსი', detail: 'Prius და Camry-ზე სტაბილიზატორის სტერჟნები და ყუმბარები განსაკუთრებულ ყურადღებას ითხოვს ბათუმის გზებზე.' },
        { title: 'ჰიბრიდული ტრანსმისიის (e-CVT) ზეთი', detail: 'ATF WS ზეთის რეგულარული შეცვლა 40–60 ათას კმ-ზე იცავს რედუქტორს ცვეთისგან.' },
        { title: 'ინვერტორის და ძრავის გაგრილება', detail: 'რადიატორების გარეცხვა და პომპის შემოწმება გამორიცხავს გადახურებას.' },
      ],
      en: [
        { title: 'Front suspension & CV joints on Batumi roads', detail: 'Stabilizer links, ball joints, and outer CV joints on Prius/Camry wear faster on rough coastal pavement.' },
        { title: 'Hybrid e-CVT fluid maintenance', detail: 'Changing ATF WS every 40–60k km keeps the planetary transaxle running smoothly.' },
        { title: 'Inverter & engine cooling system', detail: 'Radiator cleaning and water pump checks prevent summer traffic overheating.' },
      ],
    },
  },
  {
    slug: 'lexus',
    name: 'Lexus',
    region: 'japan',
    models: ['RX', 'NX', 'ES', 'IS', 'CT200h', 'GX460'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'atf_change_partial', 'brake_discs_pads', 'suspension_arm', 'water_pump'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'atf-cvt-oil-change', 'control-arm', 'brake-discs-pads', 'water-pump'],
    issues: {
      ru: [
        { title: 'Сайлентблоки рычагов и втулки стабилизатора RX/NX', detail: 'Перепрессовываем сайлентблоки на 20-тонном прессе или меняем рычаги в сборе.' },
        { title: 'Тормозные суппорты и направляющие', detail: 'В влажном морском климате Батуми направляющие закисают — чистим и смазываем при каждой замене колодок.' },
        { title: 'Помпа и течи системы охлаждения V6/2.0T', detail: 'Опрессовка системы охлаждения и тест CO₂ выявляют микроутечки до перегрева.' },
      ],
      ka: [
        { title: 'RX/NX ბერკეტის საილენტბლოკები', detail: '20-ტონიან პრესზე საილენტბლოკების გადაპრესვა ან ბერკეტის სრული შეცვლა.' },
        { title: 'სამუხრუჭე სუპორტების მომსახურება', detail: 'ზღვისპირა ტენიან კლიმატში მიმმართველების გაწმენდა და შეზეთვა აუცილებელია.' },
        { title: 'პომპა და გაგრილების სისტემა', detail: 'გაჟონვის შემოწმება და CO₂ ტესტი გადახურების თავიდან ასაცილებლად.' },
      ],
      en: [
        { title: 'RX/NX control arm bushings', detail: 'We press bushings with our 20-ton hydraulic press or replace complete arms accurately.' },
        { title: 'Caliper guide pins in coastal humidity', detail: 'Batumi sea air causes guide pins to seize; we clean and lubricate them on every brake service.' },
        { title: 'Water pump & cooling leaks on V6 / 2.0T', detail: 'Pressure and CO₂ testing catch minor coolant seepage before overheating occurs.' },
      ],
    },
  },
  {
    slug: 'honda',
    name: 'Honda',
    region: 'japan',
    models: ['Civic', 'CR-V', 'Accord', 'Fit', 'HR-V', 'Insight'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'atf_change_partial', 'suspension_arm', 'valve_cover_gasket', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'atf-cvt-oil-change', 'control-arm', 'valve-cover-gasket', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Вариатор (CVT) и АКПП Honda Fit / Civic / CR-V', detail: 'Частичная замена HMMF / HCF-2 / DW-1 каждые 40 тыс. км убирает рывки при старте.' },
        { title: 'Течь прокладки клапанной крышки и VTEC', detail: 'Устраняем запотевания и течи масла с заменой оригинальных уплотнителей.' },
        { title: 'Передние рычаги, шаровые и ступичные подшипники', detail: 'Точная диагностика люфтов на подъёмнике с видеоотчётом клиенту.' },
      ],
      ka: [
        { title: 'Honda Fit / Civic / CR-V ვარიატორის ზეთი', detail: 'HMMF / HCF-2 ზეთის დროული შეცვლა აქრობს ვიბრაციას დაძვრისას.' },
        { title: 'ძრავის ზეთის გაჟონვა (VTEC / კრიშკა)', detail: 'პრაკლადკების და სალნიკების შეცვლა სუფთა ძრავისთვის.' },
        { title: 'სავალი ნაწილი და სტუპიცის საკისრები', detail: 'ამწეზე ზუსტი შემოწმება ვიდეოანგარიშით WhatsApp-ში.' },
      ],
      en: [
        { title: 'Honda CVT & automatic transmission service', detail: 'Fresh HCF-2 / HMMF / DW-1 fluid every 40k km prevents shudder on takeoff.' },
        { title: 'Valve cover & VTEC solenoid oil leaks', detail: 'We reseal common oil leaks using OEM-spec gaskets.' },
        { title: 'Front control arms & wheel bearings', detail: 'Lift inspection with WhatsApp video confirmation before replacement.' },
      ],
    },
  },
  {
    slug: 'subaru',
    name: 'Subaru',
    region: 'japan',
    models: ['Forester', 'Outback', 'Crosstrek (XV)', 'Impreza', 'Legacy'],
    priceIds: ['complex_diagnostics', 'cooling_system_diagnostics', 'atf_change_partial', 'spark_plugs_4cyl', 'timing_belt', 'cylinder_head_4cyl'],
    featuredServices: ['complex-diagnostics', 'cooling-diagnostics-co2', 'atf-cvt-oil-change', 'spark-plugs', 'timing-belt', 'cylinder-head'],
    issues: {
      ru: [
        { title: 'Перегрев оппозитного ДВС и прокладки ГБЦ', detail: 'Проводим тест CO₂ в антифризе, чистим радиаторы и меняем термостат/ГБЦ с гарантией.' },
        { title: 'Замена свечей на оппозитных двигателях FB/EJ', detail: 'Специнструмент позволяет аккуратно заменить свечи без лишней разборки.' },
        { title: 'Вариатор Lineartronic и задние сайлентблоки', detail: 'Регулярная замена масла в CVT, редукторах и перепрессовка сайлентблоков подвески.' },
      ],
      ka: [
        { title: 'ოპოზიტური ძრავის გაგრილება და ГБЦ', detail: 'CO₂ ტესტი ანტიფრიზში, რადიატორების გარეცხვა, თერმოსტატის და ГБЦ შეკეთება.' },
        { title: 'ანთების სანთლების შეცვლა FB/EJ ძრავზე', detail: 'სპეციალური ინსტრუმენტით სანთლების სწრაფი და უსაფრთხო შეცვლა.' },
        { title: 'Lineartronic CVT და რედუქტორების ზეთი', detail: 'ზეთის შეცვლა კოლოფსა და ხიდებში სრული ტექნიკური მომსახურებით.' },
      ],
      en: [
        { title: 'Boxer cooling system & head gaskets', detail: 'CO₂ combustion leak checks, radiator flushes, thermostat and head gasket repairs.' },
        { title: 'Spark plug replacement on FB/EJ boxers', detail: 'Proper low-clearance tools let us replace plugs cleanly without unnecessary teardown.' },
        { title: 'Lineartronic CVT & differential fluids', detail: 'Periodic CVT and front/rear diff oil service keeps AWD drivetrains quiet.' },
      ],
    },
  },
  {
    slug: 'mazda',
    name: 'Mazda',
    region: 'japan',
    models: ['Mazda 3', 'Mazda 6', 'CX-5', 'CX-3', 'CX-9', 'Demio'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'atf_change_partial', 'throttle_body_cleaning', 'suspension_arm', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'atf-cvt-oil-change', 'throttle-body-cleaning', 'control-arm', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Двигатели SkyActiv: чистка дросселя и свечи', detail: 'Устраняем плавающие обороты на холостом ходу, меняем свечи и приводные ремни.' },
        { title: 'Передние рычаги и опорные подшипники CX-5 / Mazda 6', detail: 'Меняем сайлентблоки, шаровые и стойки амортизаторов с подбором деталей по VIN.' },
        { title: 'Частичная замена масла АКПП SkyActiv-Drive', detail: 'Снятие поддона, очистка магнитов и замена фильтра для мягких переключений.' },
      ],
      ka: [
        { title: 'SkyActiv ძრავის დროსელი და სანთლები', detail: 'უქმ სვლაზე ბრუნების დასტაბილურება, დროსელის გაწმენდა ადაპტაციით.' },
        { title: 'CX-5 / Mazda 6 სავალი ნაწილი', detail: 'ბერკეტების, საილენტბლოკების და ამორტიზატორების შეცვლა.' },
        { title: 'SkyActiv-Drive კოლოფის ზეთი', detail: 'ნაწილობრივი შეცვლა კარტერის მოხსნით და გაწმენდით.' },
      ],
      en: [
        { title: 'SkyActiv throttle body & ignition service', detail: 'Fixes rough idle via throttle cleaning/adaptation and fresh iridium spark plugs.' },
        { title: 'CX-5 & Mazda 6 front control arms', detail: 'Precision bushing pressing and strut mount replacements with VIN-matched parts.' },
        { title: 'SkyActiv-Drive ATF service', detail: 'Pan drop, magnet cleaning, and fresh ATF keep shifts crisp.' },
      ],
    },
  },
  {
    slug: 'nissan',
    name: 'Nissan',
    region: 'japan',
    models: ['Rogue / X-Trail', 'Qashqai', 'Altima', 'Juke', 'Sentra', 'Note'],
    priceIds: ['complex_diagnostics', 'atf_change_partial', 'oil_change_engine', 'cv_joint', 'wheel_bearing', 'heater_core'],
    featuredServices: ['complex-diagnostics', 'atf-cvt-oil-change', 'engine-oil-change', 'cv-joint', 'wheel-bearing', 'heater-core'],
    issues: {
      ru: [
        { title: 'Обслуживание вариаторов Jatco CVT', detail: 'Меняем жидкость NS-2 / NS-3 со снятием поддона и очисткой фильтров строго по уровню.' },
        { title: 'Ступичные подшипники и сайлентблоки подрамника', detail: 'На Rogue/Qashqai оперативно перепрессовываем сайлентблоки и меняем ступицы.' },
        { title: 'Плохо греет печка или шумит моторчик', detail: 'Промывка или замена радиатора печки, устранение воздушных пробок.' },
      ],
      ka: [
        { title: 'Jatco CVT ვარიატორის მომსახურება', detail: 'NS-2 / NS-3 ზეთის შეცვლა კარტერის გაწმენდით.' },
        { title: 'სტუპიცის საკისრები და პოდრამნიკი', detail: 'Rogue და Qashqai-ზე საკისრების და საილენტბლოკების შეცვლა.' },
        { title: 'ფეჩის რადიატორის შეცვლა', detail: 'სალონის გათბობის აღდგენა ბათუმის ზამთრისთვის.' },
      ],
      en: [
        { title: 'Jatco CVT fluid & filter service', detail: 'NS-2 / NS-3 fluid replacement with pan cleaning protects CVT belts and pulleys.' },
        { title: 'Rogue / Qashqai wheel bearings & subframe bushings', detail: 'Quick hub replacement and 20t hydraulic bushing pressing.' },
        { title: 'Weak cabin heater core', detail: 'Flush or replacement of clogged heater cores and coolant bleeding.' },
      ],
    },
  },
  {
    slug: 'mitsubishi',
    name: 'Mitsubishi',
    region: 'japan',
    models: ['Outlander', 'ASX', 'Pajero', 'Lancer', 'Eclipse Cross'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'atf_change_partial', 'mt_diff_oil', 'suspension_arm', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'atf-cvt-oil-change', 'mt-diff-oil-change', 'control-arm', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Обслуживание полного привода 4WD и CVT', detail: 'Замена масла в вариаторе, раздатке и заднем редукторе Outlander / ASX.' },
        { title: 'Закисшие болты развала и задние рычаги', detail: 'Аккуратно высвобождаем и меняем рычаги, сайлентблоки и ступицы.' },
        { title: 'Тормозные суппорты Mitsubishi', detail: 'Полная переборка поршней и чистка направляющих.' },
      ],
      ka: [
        { title: '4WD სრული ამძრავის და CVT მომსახურება', detail: 'ზეთის შეცვლა ვარიატორში, რაზდატკაში და რედუქტორში.' },
        { title: 'უკანა ბერკეტები და საილენტბლოკები', detail: 'Outlander / ASX სავალი ნაწილის აღდგენა 20ტ პრესით.' },
        { title: 'სუპორტების აღდგენა', detail: 'დგუშების და მიმმართველების სრული სერვისი.' },
      ],
      en: [
        { title: '4WD drivetrain & CVT fluid maintenance', detail: 'CVT, transfer case, and rear differential oil service for Outlander & ASX.' },
        { title: 'Rear suspension arms & seized bushings', detail: 'Clean extraction and replacement of worn multi-link arms.' },
        { title: 'Brake caliper rebuilds', detail: 'Fixes sticking pistons and uneven pad wear.' },
      ],
    },
  },
  {
    slug: 'suzuki',
    name: 'Suzuki',
    region: 'japan',
    models: ['Vitara', 'SX4', 'Swift', 'Jimny', 'Grand Vitara'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'mt_diff_oil', 'shock_absorbers', 'stabilizer_links', 'clutch_mt'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'mt-diff-oil-change', 'shock-absorbers', 'stabilizer-links', 'manual-clutch'],
    issues: {
      ru: [
        { title: 'Ходовая и стойки Vitara / SX4 / Jimny', detail: 'Быстро меняем амортизаторы, шаровые, втулки и стойки стабилизатора.' },
        { title: 'Трансмиссия 4x4 и сцепление МКПП', detail: 'Обслуживаем раздатку, мосты и меняем комплект сцепления на механике.' },
        { title: 'Электрика и датчики ABS', detail: 'Диагностика ошибок сканером и восстановление проводки датчиков.' },
      ],
      ka: [
        { title: 'Vitara / SX4 / Jimny სავალი ნაწილი', detail: 'ამორტიზატორების, შარავოის და სტერჟნების სწრაფი შეცვლა.' },
        { title: '4x4 ტრანსმისია და ცეპლენია', detail: 'ზეთის შეცვლა ხიდებში და მექანიკური გადაბმულობის შეცვლა.' },
        { title: 'ელექტრიკა და ABS სენსორები', detail: 'კომპიუტერული დიაგნოსტიკა და გაყვანილობის შეკეთება.' },
      ],
      en: [
        { title: 'Vitara / SX4 / Jimny suspension', detail: 'Fast replacement of shocks, ball joints, and sway bar links.' },
        { title: '4x4 drivetrain & manual clutch', detail: 'Transfer case/diff oils and manual clutch kit replacements.' },
        { title: 'ABS sensors & wiring', detail: 'OBD fault scan and corrosion-resistant wiring repair.' },
      ],
    },
  },
  {
    slug: 'infiniti',
    name: 'Infiniti',
    region: 'japan',
    models: ['QX50', 'QX60', 'Q50', 'FX35 / QX70', 'G35 / G37'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'atf_change_partial', 'brake_discs_pads', 'suspension_arm', 'radiator_cleaning'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'atf-cvt-oil-change', 'brake-discs-pads', 'control-arm', 'radiator-cleaning'],
    issues: {
      ru: [
        { title: 'Перегрев V6 VQ35 / VQ37 и промывка радиаторов', detail: 'Промываем соты радиаторов со снятием, меняем антифриз и термостат.' },
        { title: 'Тормоза и перегрев дисков FX / QX70 / Q50', detail: 'Замена дисков, колодок и обслуживание суппортов для уверенного торможения.' },
        { title: 'Многорычажная подвеска и ступицы', detail: 'Устраняем стуки рычагов и гул ступичных подшипников с подбором по VIN.' },
      ],
      ka: [
        { title: 'V6 ძრავის გაგრილება და რადიატორები', detail: 'რადიატორების გარეცხვა მოხსნით, ანტიფრიზის და თერმოსტატის შეცვლა.' },
        { title: 'მუხრუჭების და სუპორტების სერვისი', detail: 'FX / Q50 დისკების და ხუნდების შეცვლა სუპორტების გაწმენდით.' },
        { title: 'მრავალბერკეტიანი საკიდარი', detail: 'სტუპიცების და ბერკეტების დიაგნოსტიკა და შეცვლა.' },
      ],
      en: [
        { title: 'VQ-series V6 cooling & radiator cleaning', detail: 'Full radiator removal cleaning, thermostat, and fresh coolant.' },
        { title: 'Brake rotor & caliper service', detail: 'Eliminates brake judder on heavier FX / QX70 / Q50 models.' },
        { title: 'Multi-link suspension & wheel bearings', detail: 'Accurate lift diagnostics with VIN-matched replacement parts.' },
      ],
    },
  },
  {
    slug: 'volkswagen',
    name: 'Volkswagen',
    region: 'germany',
    models: ['Passat', 'Jetta', 'Tiguan', 'Golf', 'Touareg', 'Atlas'],
    priceIds: ['complex_diagnostics', 'timing_chain', 'water_pump', 'atf_change_partial', 'suspension_arm', 'heater_core'],
    featuredServices: ['complex-diagnostics', 'timing-chain', 'water-pump', 'atf-cvt-oil-change', 'control-arm', 'heater-core'],
    issues: {
      ru: [
        { title: 'Цепь ГРМ 1.8 / 2.0 TSI (EA888 Gen2/Gen3)', detail: 'Меняем цепь ГРМ (800 ₾) или в паре с цепью маслонасоса (1000 ₾) с фиксаторами.' },
        { title: 'Помпа с термостатом и течи антифриза', detail: 'Опрессовка системы, замена пластикового модуля помпы и промывка радиатора печки.' },
        { title: 'Ходовая MQB / PQ35 и масло DSG / Aisin', detail: 'Сайлентблоки, ступицы, обслуживание коробок DSG и классических АКПП.' },
      ],
      ka: [
        { title: '1.8 / 2.0 TSI (EA888) ГРМ ჯაჭვის შეცვლა', detail: 'ГРМ ჯაჭვის შეცვლა სპეციალური ფიქსატორებით (800–1000 ₾).' },
        { title: 'პომპა, თერმოსტატი და ფეჩის რადიატორი', detail: 'გაგრილების სისტემის გაჟონვის აღმოფხვრა და გათბობის აღდგენა.' },
        { title: 'MQB სავალი ნაწილი და DSG / Aisin ზეთი', detail: 'საილენტბლოკების შეცვლა და კოლოფის სერვისი.' },
      ],
      en: [
        { title: '1.8 / 2.0 TSI (EA888) timing chain', detail: 'Full timing chain service (800–1000 ₾ with oil pump chain) using factory locking tools.' },
        { title: 'Water pump housing & heater core', detail: 'Pressure testing, thermostat/pump replacement, and clogged heater core swaps.' },
        { title: 'MQB suspension & DSG / Aisin fluid', detail: 'Control arm bushings, wheel hubs, and transmission fluid servicing.' },
      ],
    },
  },
  {
    slug: 'audi',
    name: 'Audi',
    region: 'germany',
    models: ['A4', 'A6', 'Q5', 'Q7', 'Q3', 'A3'],
    priceIds: ['complex_diagnostics', 'timing_chain', 'turbo_swap', 'suspension_arm', 'water_pump', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'timing-chain', 'turbo-repair', 'control-arm', 'water-pump', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Двигатели TFSI: цепь ГРМ, маслоотделитель и турбина', detail: 'Проверяем растяжение цепи сканером, устраняем подсос воздуха дымогенератором.' },
        { title: 'Многорычажная передняя подвеска A4 / A6 / Q5', detail: 'Замена алюминиевых рычагов и перепрессовка сайлентблоков без повреждения поворотного кулака.' },
        { title: 'Компьютерная диагностика VAG и электрика', detail: 'Чтение всех блоков управления, поиск утечек и замена датчиков.' },
      ],
      ka: [
        { title: 'TFSI ძრავები: ГРМ ჯაჭვი და ტურბინა', detail: 'ჯაჭვის შემოწმება და შეცვლა, ჰაერის შეწოვის დიაგნოსტიკა ბოლის გენერატორით.' },
        { title: 'მრავალბერკეტიანი წინა საკიდარი', detail: 'A4 / A6 / Q5 ალუმინის ბერკეტების ზუსტი შეცვლა.' },
        { title: 'VAG კომპიუტერული დიაგნოსტიკა', detail: 'ყველა ელექტრონული ბლოკის სკანირება და სენსორების შეცვლა.' },
      ],
      en: [
        { title: 'TFSI timing chain, PCV & turbo service', detail: 'Timing phase checks, smoke leak testing, and turbo/chain repairs.' },
        { title: 'Multi-link aluminum front suspension', detail: 'Careful removal of pinch bolts, control arms, and hydraulic bushings.' },
        { title: 'Full VAG module diagnostics', detail: 'Deep fault scanning, sensor replacement, and wiring troubleshooting.' },
      ],
    },
  },
  {
    slug: 'skoda',
    name: 'Skoda',
    region: 'germany',
    models: ['Octavia', 'Superb', 'Kodiaq', 'Fabia', 'Rapid'],
    priceIds: ['complex_diagnostics', 'timing_chain', 'timing_belt', 'oil_change_engine', 'heater_core', 'clutch_mt'],
    featuredServices: ['complex-diagnostics', 'timing-chain', 'timing-belt', 'engine-oil-change', 'heater-core', 'manual-clutch'],
    issues: {
      ru: [
        { title: 'Ремни и цепи ГРМ на TSI / MPI', detail: 'Регламентная замена ремней (от 300 ₾) и цепей TSI со специнструментом.' },
        { title: 'Забитый радиатор печки Octavia / Superb', detail: 'Частая проблема из-за силикатного пакета в бачке ОЖ — меняем радиатор и промываем систему.' },
        { title: 'Сцепление МКПП, ТО и ходовая', detail: 'Замена сцепления, стоек, сайлентблоков и плановое обслуживание.' },
      ],
      ka: [
        { title: 'TSI / MPI ГРМ ღვედი და ჯაჭვი', detail: 'რეგლამენტური შეცვლა სპეციალური ფიქსატორებით.' },
        { title: 'Octavia / Superb ფეჩის რადიატორი', detail: 'გაჭედილი რადიატორის შეცვლა და გაგრილების სისტემის გარეცხვა.' },
        { title: 'მექანიკური ცეპლენია და სავალი ნაწილი', detail: 'გადაბმულობის კომპლექტის და ამორტიზატორების შეცვლა.' },
      ],
      en: [
        { title: 'TSI / MPI timing belt & chain service', detail: 'Scheduled belt and chain replacements using VAG locking tools.' },
        { title: 'Clogged Octavia / Superb heater core', detail: 'Replaces silicate-clogged heater cores and flushes the cooling circuit.' },
        { title: 'Manual clutch & daily fleet maintenance', detail: 'Fast turnaround on clutches, suspension arms, and routine oil changes.' },
      ],
    },
  },
  {
    slug: 'mercedes-benz',
    name: 'Mercedes-Benz',
    region: 'germany',
    models: ['C-Class (W204/W205)', 'E-Class (W212/W213)', 'GLA', 'GLC', 'GLE / ML', 'Sprinter'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'suspension_arm', 'brake_discs_pads', 'thermostat', 'alternator_starter'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'control-arm', 'brake-discs-pads', 'thermostat', 'auto-electrician'],
    issues: {
      ru: [
        { title: 'Рычаги, шаровые и ступицы C / E / GLC', detail: 'Меняем рычаги, шаровые и тормозную систему с соблюдением моментов затяжки.' },
        { title: 'Термостаты, патрубки и теплообменники M271 / M274 / OM651', detail: 'Устраняем течи масла/антифриза и восстанавливаем рабочий температурный режим.' },
        { title: 'Стартер, генератор и электрика', detail: 'Компьютерная диагностика ошибок, замена датчиков ABS и ремонт проводки.' },
      ],
      ka: [
        { title: 'C / E / GLC სავალი ნაწილი და მუხრუჭები', detail: 'ბერკეტების, შარავოის და სამუხრუჭე სისტემის ზუსტი შეცვლა.' },
        { title: 'M271 / M274 თერმოსტატი და გაჟონვა', detail: 'ზეთის და ანტიფრიზის გაჟონვის აღმოფხვრა.' },
        { title: 'სტარტერი, გენერატორი და ელექტრიკა', detail: 'დიაგნოსტიკა და ელექტროსისტემის შეკეთება.' },
      ],
      en: [
        { title: 'C / E / GLC suspension arms & brakes', detail: 'Precision torque-spec replacement of control arms, ball joints, and rotors.' },
        { title: 'M271 / M274 thermostat & oil cooler leaks', detail: 'Resolves coolant and oil leaks and restores proper operating temperature.' },
        { title: 'Starter, alternator & electrical diagnostics', detail: 'Multi-module scanning, sensor swaps, and wiring repairs.' },
      ],
    },
  },
  {
    slug: 'bmw',
    name: 'BMW',
    region: 'germany',
    models: ['3 Series (E90/F30)', '5 Series (F10/G30)', 'X3 (F25)', 'X5 (E70/F15)', 'X1'],
    priceIds: ['complex_diagnostics', 'timing_chain', 'valve_cover_gasket', 'thermostat', 'water_pump', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'timing-chain', 'valve-cover-gasket', 'water-pump', 'thermostat', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Течи прокладок и пластик охлаждения (N20 / B48 / N55)', detail: 'Замена прокладки клапанной крышки, помпы, термостата и патрубков с тестом CO₂.' },
        { title: 'Цепь ГРМ и маслонасоса N20 / N47', detail: 'Своевременная замена цепного привода защищает двигатель от дорогой капиталки.' },
        { title: 'Сайлентблоки, рычаги и тормоза с биением', detail: 'Устраняем стук в рулевой/подвеске и биение при торможении.' },
      ],
      ka: [
        { title: 'გაგრილება და პრაკლადკები (N20 / B48 / N55)', detail: 'თავსახურის პრაკლადკის, პომპის და თერმოსტატის შეცვლა.' },
        { title: 'N20 / N47 ГРМ ჯაჭვის შეცვლა', detail: 'ჯაჭვის დროული შეცვლა ძრავის დასაცავად.' },
        { title: 'სავალი ნაწილი და მუხრუჭების ვიბრაცია', detail: 'ბერკეტების, საილენტბლოკების და დისკების შეცვლა.' },
      ],
      en: [
        { title: 'Cooling plastics & valve cover leaks (N20 / B48 / N55)', detail: 'Water pumps, thermostats, hoses, and valve cover gaskets with pressure check.' },
        { title: 'N20 / N47 timing & oil pump chains', detail: 'Preventive timing chain kit replacement protects your engine.' },
        { title: 'Suspension thrust arms & brake judder', detail: 'Restores tight steering feel and vibration-free braking.' },
      ],
    },
  },
  {
    slug: 'opel',
    name: 'Opel',
    region: 'germany',
    models: ['Astra', 'Zafira', 'Corsa', 'Insignia', 'Mokka'],
    priceIds: ['complex_diagnostics', 'timing_belt', 'thermostat', 'oil_change_engine', 'clutch_mt', 'shock_absorbers'],
    featuredServices: ['complex-diagnostics', 'timing-belt', 'thermostat', 'engine-oil-change', 'manual-clutch', 'shock-absorbers'],
    issues: {
      ru: [
        { title: 'Теплообменник, термостат и течи масла Ecotec', detail: 'Устраняем попадание масла в антифриз, меняем прокладки и термостаты.' },
        { title: 'Ремень ГРМ и сцепление МКПП', detail: 'Быстрая замена комплекта ГРМ и сцепления с гарантией до 6 месяцев.' },
        { title: 'Ходовая часть и электрика', detail: 'Амортизаторы, шаровые, датчики и ремонт проводки.' },
      ],
      ka: [
        { title: 'Ecotec თერმოსტატი და ზეთის გაჟონვა', detail: 'პრაკლადკების და თერმოსტატის შეცვლა, გაგრილების სისტემის გარეცხვა.' },
        { title: 'ГРМ ღვედი და მექანიკური ცეპლენია', detail: 'სწრაფი და ხარისხიანი შეცვლა 6 თვემდე გარანტიით.' },
        { title: 'სავალი ნაწილი და ელექტრიკა', detail: 'ამორტიზატორები, შარავოი და სენსორები.' },
      ],
      en: [
        { title: 'Ecotec oil cooler & thermostat leaks', detail: 'Fixes oil-in-coolant issues, failing thermostats, and gasket seepage.' },
        { title: 'Timing belt & manual clutch kits', detail: 'Reliable replacement with up to 6 months warranty.' },
        { title: 'Chassis & sensor diagnostics', detail: 'Shocks, ball joints, OBD scans, and wiring fixes.' },
      ],
    },
  },
  {
    slug: 'porsche',
    name: 'Porsche',
    region: 'germany',
    models: ['Cayenne', 'Macan', 'Panamera'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'brake_discs_pads', 'suspension_arm', 'water_pump', 'diagnostics_deep'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'brake-discs-pads', 'control-arm', 'water-pump', 'deep-diagnostics'],
    issues: {
      ru: [
        { title: 'Пневмо- и рычажная подвеска Cayenne / Macan', detail: 'Диагностика люфтов, замена рычагов, сайлентблоков и ступичных подшипников.' },
        { title: 'Утечки охлаждающей жидкости и патрубки под впуском', detail: 'Проверка дымогенератором и опрессовкой с фотоотчётом.' },
        { title: 'Обслуживание тормозной системы и плановое ТО', detail: 'Подбор оригинальных запчастей по VIN и аккуратная работа с динамометрическим инструментом.' },
      ],
      ka: [
        { title: 'Cayenne / Macan საკიდარი და ბერკეტები', detail: 'სავალი ნაწილის დიაგნოსტიკა, ბერკეტების და საკისრების შეცვლა.' },
        { title: 'გაგრილების სისტემის გაჟონვა', detail: 'წნევით და ბოლის გენერატორით შემოწმება.' },
        { title: 'სამუხრუჭე სისტემა და გეგმიური ტო', detail: 'ნაწილების შერჩევა VIN-ით და დინამომეტრული ინსტრუმენტით მუშაობა.' },
      ],
      en: [
        { title: 'Cayenne / Macan control arms & hubs', detail: 'Thorough suspension play inspection and torque-spec replacement.' },
        { title: 'Coolant pipe & intake-valley leaks', detail: 'Pressure and smoke testing with photo documentation.' },
        { title: 'Heavy-duty brakes & scheduled service', detail: 'OEM-grade VIN parts sourcing and clean workshop care.' },
      ],
    },
  },
  {
    slug: 'mini',
    name: 'MINI',
    region: 'germany',
    models: ['Cooper (R56/F56)', 'Countryman', 'Clubman'],
    priceIds: ['complex_diagnostics', 'timing_chain', 'valve_cover_gasket', 'thermostat', 'oil_change_engine', 'suspension_arm'],
    featuredServices: ['complex-diagnostics', 'timing-chain', 'valve-cover-gasket', 'thermostat', 'engine-oil-change', 'control-arm'],
    issues: {
      ru: [
        { title: 'Цепь ГРМ, МСК и термостат N14 / N18 / B38', detail: 'Диагностика, замена термостата, прокладок и цепного привода.' },
        { title: 'Компактная моторная компоновка и течи масла', detail: 'Опыт обслуживания моторов BMW/MINI, поиск утечек и замена сальников.' },
        { title: 'Жёсткая подвеска и сайлентблоки', detail: 'Быстро восстанавливаем собранность и управляемость на неровностях Батуми.' },
      ],
      ka: [
        { title: 'N14 / N18 / B38 ГРМ ჯაჭვი და თერმოსტატი', detail: 'დიაგნოსტიკა, თერმოსტატის და ჯაჭვის შეცვლა.' },
        { title: 'ზეთის გაჟონვების აღმოფხვრა', detail: 'BMW/MINI ძრავების სერვისი და პრაკლადკების შეცვლა.' },
        { title: 'სავალი ნაწილი და საილენტბლოკები', detail: 'მართვადობის და კომფორტის აღდგენა.' },
      ],
      en: [
        { title: 'N14 / N18 / B38 timing chain & thermostat', detail: 'Solves cold-start rattle, coolant leaks, and check-engine faults.' },
        { title: 'Tight-bay oil leak sealing', detail: 'Experienced BMW/MINI engine bay sealing and sensor service.' },
        { title: 'Front control arm bushings', detail: 'Restores sharp go-kart handling on Batumi streets.' },
      ],
    },
  },
  {
    slug: 'hyundai',
    name: 'Hyundai',
    region: 'korea',
    models: ['Elantra', 'Tucson', 'Santa Fe', 'Sonata', 'Kona', 'Accent'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'timing_chain', 'atf_change_partial', 'suspension_arm', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'timing-chain', 'atf-cvt-oil-change', 'control-arm', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Диагностика ДВС (эндоскопия/компрессия) и ГРМ', detail: 'Проверяем состояние цилиндров G4KD/G4NA/Theta II, меняем цепи и помпы.' },
        { title: 'Стук в рулевой колонке/рейке и ходовой', detail: 'Меняем рулевые тяги, наконечники, стойки стабилизатора и сайлентблоки.' },
        { title: 'ТО, фильтры и масло в АКПП', detail: 'Быстрое обслуживание для личных и прокатных Hyundai в Батуми.' },
      ],
      ka: [
        { title: 'ძრავის დიაგნოსტიკა და ГРМ ჯაჭვი', detail: 'კომპრესიის გაზომვა, ჯაჭვის და პომპის შეცვლა.' },
        { title: 'საჭის რეიკის კაკუნი და სავალი ნაწილი', detail: 'საჭის წევების, ნაკონეჩნიკების და სტერჟნების შეცვლა.' },
        { title: 'სწრაფი ტო და ზეთის შეცვლა', detail: 'როგორც პირადი, ისე გაქირავების ავტომობილებისთვის.' },
      ],
      en: [
        { title: 'Engine compression check & timing chains', detail: 'Evaluates G4NA / Theta II health, replaces timing chains and water pumps.' },
        { title: 'Steering play & front suspension', detail: 'Replaces tie rods, sway bar links, and control arm bushings.' },
        { title: 'Fast scheduled maintenance', detail: 'Ideal for daily drivers and Batumi rental Hyundai fleets.' },
      ],
    },
  },
  {
    slug: 'kia',
    name: 'Kia',
    region: 'korea',
    models: ['Optima / K5', 'Sportage', 'Sorento', 'Forte / Cerato', 'Soul', 'Rio'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'compression_test', 'atf_change_partial', 'cv_joint', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'compression-test', 'atf-cvt-oil-change', 'cv-joint', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Диагностика двигателя, свечи и катушки', detail: 'Считываем ошибки пропусков зажигания, проверяем компрессию и катализатор.' },
        { title: 'ШРУСы, шлицы раздатки и подвеска Sportage / Sorento', detail: 'Обслуживание полного привода, замена гранат, ступиц и рычагов.' },
        { title: 'Тормоза и замена масла АКПП', detail: 'Частичная замена ATF и обслуживание тормозных механизмов.' },
      ],
      ka: [
        { title: 'ძრავის დიაგნოსტიკა და კომპრესია', detail: 'შეცდომების სკანირება, ანთების სანთლების და კომპრესიის შემოწმება.' },
        { title: 'Sportage / Sorento შრუსი და სავალი', detail: 'ყუმბარების, სტუპიცების და ბერკეტების შეცვლა.' },
        { title: 'მუხრუჭები და АКПП ზეთის შეცვლა', detail: 'დისკები, ხუნდები და ტრანსმისიის სერვისი.' },
      ],
      en: [
        { title: 'Misfire diagnostics & compression tests', detail: 'Identifies ignition issues, sensor faults, and engine wear accurately.' },
        { title: 'Sportage / Sorento CV joints & AWD', detail: 'CV joint replacements, hubs, and transfer case oil service.' },
        { title: 'Brakes & ATF replacement', detail: 'Rotors, pads, and automatic gearbox fluid changes.' },
      ],
    },
  },
  {
    slug: 'genesis',
    name: 'Genesis',
    region: 'korea',
    models: ['G70', 'G80', 'GV70', 'GV80'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'brake_discs_pads', 'suspension_arm', 'atf_change_partial', 'sensors_swap'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'brake-discs-pads', 'control-arm', 'atf-cvt-oil-change', 'auto-electrician'],
    issues: {
      ru: [
        { title: 'Обслуживание турбо-моторов 2.0T / 3.3T', detail: 'Регулярная замена масла, свечей и диагностика системы наддува.' },
        { title: 'Премиальная ходовая и тормоза Brembo', detail: 'Аккуратная замена дисков, колодок и рычагов без повреждения датчиков.' },
        { title: 'Точный подбор оригинальных запчастей по VIN', detail: 'Быстрый поиск деталей на редкие комплектации из США и Кореи.' },
      ],
      ka: [
        { title: '2.0T / 3.3T ტურბო ძრავების სერვისი', detail: 'ზეთის, სანთლების შეცვლა და ტურბინის დიაგნოსტიკა.' },
        { title: 'სავალი ნაწილი და Brembo მუხრუჭები', detail: 'დისკების, ხუნდების და ბერკეტების აკურატული შეცვლა.' },
        { title: 'ორიგინალი ნაწილების შერჩევა VIN-ით', detail: 'აშშ-დან და კორეიდან ჩამოყვანილი მოდელებისთვის.' },
      ],
      en: [
        { title: '2.0T / 3.3T turbo maintenance', detail: 'Timely oil service, spark plugs, and boost leak checks.' },
        { title: 'Suspension arms & Brembo brakes', detail: 'Careful servicing with torque specs and sensor protection.' },
        { title: 'VIN parts sourcing for US/KR specs', detail: 'Exact OEM part matching so nothing arrives wrong.' },
      ],
    },
  },
  {
    slug: 'ford',
    name: 'Ford',
    region: 'usa',
    models: ['Fusion', 'Escape', 'Focus', 'Mustang', 'Explorer', 'Fiesta'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'timing_belt', 'atf_change_partial', 'suspension_arm', 'water_pump'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'timing-belt', 'atf-cvt-oil-change', 'control-arm', 'water-pump'],
    issues: {
      ru: [
        { title: 'Моторы EcoBoost (1.5 / 2.0) и антифриз', detail: 'Диагностика системы охлаждения с тестом CO₂, замена помпы, термостата и турбины.' },
        { title: 'АКПП 6F35 и гибридные трансмиссии Fusion', detail: 'Регулярная замена ATF продлевает жизнь гидроблоку и подшипникам.' },
        { title: 'Восстановление после аукционов США (Copart / IAAI)', detail: 'Полная дефектовка ходовой, электрики, замена радиаторов и навесного.' },
      ],
      ka: [
        { title: 'EcoBoost ძრავები და გაგრილება', detail: 'CO₂ ტესტი, პომპის, თერმოსტატის და ტურბინის სერვისი.' },
        { title: '6F35 АКПП და Fusion ჰიბრიდი', detail: 'ზეთის რეგულარული შეცვლა კოლოფის რესურსისთვის.' },
        { title: 'აშშ აუქციონის (Copart/IAAI) მანქანების დეფექტოვკა', detail: 'სავალი ნაწილის, ელექტრიკის და რადიატორების აღდგენა.' },
      ],
      en: [
        { title: 'EcoBoost cooling & turbo diagnostics', detail: 'CO₂ coolant testing, water pumps, thermostats, and turbocharger service.' },
        { title: '6F35 & Fusion Hybrid transmission fluid', detail: 'Fresh ATF keeps valves and bearings healthy.' },
        { title: 'US auction (Copart / IAAI) inspection & repair', detail: 'Full mechanical & electrical check after port arrival in Batumi.' },
      ],
    },
  },
  {
    slug: 'chevrolet',
    name: 'Chevrolet',
    region: 'usa',
    models: ['Cruze', 'Malibu', 'Equinox', 'Trax', 'Volt'],
    priceIds: ['complex_diagnostics', 'thermostat', 'valve_cover_gasket', 'turbo_swap', 'oil_change_engine', 'cooling_system_diagnostics'],
    featuredServices: ['complex-diagnostics', 'thermostat', 'valve-cover-gasket', 'turbo-repair', 'engine-oil-change', 'cooling-diagnostics-co2'],
    issues: {
      ru: [
        { title: 'Система охлаждения 1.4T / 1.5T Cruze & Equinox', detail: 'Меняем текущие корпуса термостатов, патрубки, помпы и бачки.' },
        { title: 'Клапанная крышка (КВКГ) и подсос воздуха', detail: 'Проверяем дымогенератором мембрану КВКГ и меняем крышку/прокладки.' },
        { title: 'Обслуживание гибридов Chevrolet Volt и ходовой', detail: 'Диагностика, тормоза, сайлентблоки и ступицы.' },
      ],
      ka: [
        { title: '1.4T / 1.5T გაგრილების სისტემა', detail: 'თერმოსტატის კორპუსის, მილაკების და პომპის შეცვლა.' },
        { title: 'თავსახური და ჰაერის შეწოვა', detail: 'ბოლის გენერატორით შემოწმება და პრაკლადკების შეცვლა.' },
        { title: 'Chevrolet Volt და სავალი ნაწილი', detail: 'დიაგნოსტიკა, მუხრუჭები და სტუპიცები.' },
      ],
      en: [
        { title: '1.4T / 1.5T cooling leaks & thermostat housings', detail: 'Replaces weak plastic thermostat housings, hoses, and water pumps.' },
        { title: 'PCV / valve cover & boost vacuum leaks', detail: 'Smoke leak testing pinpoints torn diaphragms and leaky gaskets.' },
        { title: 'Chevrolet Volt & chassis maintenance', detail: 'Diagnostics, brakes, wheel hubs, and control arm repairs.' },
      ],
    },
  },
  {
    slug: 'jeep',
    name: 'Jeep',
    region: 'usa',
    models: ['Cherokee', 'Grand Cherokee', 'Compass', 'Renegade', 'Wrangler'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'mt_diff_oil', 'transfer_case_oil', 'suspension_arm', 'thermostat'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'mt-diff-oil-change', 'control-arm', 'thermostat', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Теплообменник 3.6 Pentastar и 2.4 Tigershark', detail: 'Устраняем течь масла в развале блока, меняем термостаты и радиаторы.' },
        { title: 'Мосты, раздатка и карданные валы 4x4', detail: 'Замена масел в редукторах/раздатке, снятие и обслуживание кардана.' },
        { title: 'Передние рычаги, шаровые и опоры ДВС', detail: 'Вибро- и шумодиагностика на подъёмнике.' },
      ],
      ka: [
        { title: '3.6 Pentastar თბოგამცვლელი და თერმოსტატი', detail: 'ზეთის გაჟონვის აღმოფხვრა და გაგრილების სისტემის სერვისი.' },
        { title: '4x4 ხიდები, რაზდატკა და კარდანი', detail: 'ზეთების შეცვლა და კარდანის ლილვის მომსახურება.' },
        { title: 'სავალი ნაწილი და ძრავის ბალიშები', detail: 'ბერკეტების, შარავოის და პადუშკების შეცვლა.' },
      ],
      en: [
        { title: '3.6 Pentastar oil cooler & cooling leaks', detail: 'Fixes valley oil/coolant leaks, thermostats, and radiators.' },
        { title: '4x4 differentials, transfer case & propshafts', detail: 'Fluid changes and driveshaft service for mountain & city driving.' },
        { title: 'Control arms, ball joints & motor mounts', detail: 'Eliminates clunks and cabin vibrations.' },
      ],
    },
  },
  {
    slug: 'dodge',
    name: 'Dodge',
    region: 'usa',
    models: ['Charger', 'Challenger', 'Journey', 'Durango'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'brake_discs_pads', 'suspension_arm', 'radiator_swap', 'alternator_starter'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'brake-discs-pads', 'control-arm', 'radiator-replacement', 'auto-electrician'],
    issues: {
      ru: [
        { title: 'Масляный охладитель Pentastar 3.6 и помпа HEMI', detail: 'Поиск утечек, замена теплообменника, помпы и радиатора.' },
        { title: 'Усиленная тормозная система и сайлентблоки рычагов', detail: 'Перепрессовка сайлентблоков и замена дисков/колодок.' },
        { title: 'Генераторы, АКБ и электрика из США', detail: 'Проверка зарядки, проводки и сброс ошибок.' },
      ],
      ka: [
        { title: '3.6 Pentastar ზეთის გაგრილება და HEMI პომპა', detail: 'გაჟონვის ძიება და გაგრილების კვანძების შეცვლა.' },
        { title: 'მუხრუჭები და ბერკეტების საილენტბლოკები', detail: 'დისკების, ხუნდების და საილენტბლოკების შეცვლა.' },
        { title: 'გენერატორი და აშშ-ს ავტოელექტრიკა', detail: 'დამუხტვის შემოწმება და გაყვანილობის შეკეთება.' },
      ],
      en: [
        { title: 'Pentastar oil cooler & HEMI water pumps', detail: 'Resolves leaks and maintains cooling performance.' },
        { title: 'Heavy brakes & suspension bushings', detail: '20-ton bushing pressing and rotor/pad replacements.' },
        { title: 'Alternator & US-spec electrical repairs', detail: 'Charging diagnostics, battery swaps, and wiring troubleshooting.' },
      ],
    },
  },
  {
    slug: 'chrysler',
    name: 'Chrysler',
    region: 'usa',
    models: ['200', '300', 'Pacifica', 'Town & Country'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'atf_change_partial', 'thermostat', 'heater_core', 'wheel_bearing'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'atf-cvt-oil-change', 'thermostat', 'heater-core', 'wheel-bearing'],
    issues: {
      ru: [
        { title: 'Печка, термостат и система охлаждения Pacifica / 200', detail: 'Промывка и замена радиатора печки, устранение завоздушивания.' },
        { title: 'Ступицы, рычаги и задняя подвеска', detail: 'Устраняем гул подшипников и стук на ямах.' },
        { title: 'Плановое ТО и компьютерная диагностика', detail: 'Масла, фильтры и поиск причин Check Engine.' },
      ],
      ka: [
        { title: 'Pacifica / 200 ფეჩი და თერმოსტატი', detail: 'ფეჩის რადიატორის გარეცხვა ან შეცვლა.' },
        { title: 'სტუპიცები და საკიდარი', detail: 'საკისრების ხმაურის და კაკუნის აღმოფხვრა.' },
        { title: 'გეგმიური ტო და დიაგნოსტიკა', detail: 'ზეთის შეცვლა და Check Engine შეცდომების ძიება.' },
      ],
      en: [
        { title: 'Pacifica / 200 heater core & thermostat', detail: 'Restores cabin heat and cures air pockets in coolant lines.' },
        { title: 'Wheel bearings & suspension arms', detail: 'Fixes highway humming and front-end clunks.' },
        { title: 'Scheduled service & OBD scan', detail: 'Oil, filters, and Check Engine troubleshooting.' },
      ],
    },
  },
  {
    slug: 'gmc',
    name: 'GMC',
    region: 'usa',
    models: ['Terrain', 'Acadia', 'Sierra'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'timing_chain', 'brake_discs_pads', 'wheel_bearing', 'steering_rack'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'timing-chain', 'brake-discs-pads', 'wheel-bearing', 'steering-rack'],
    issues: {
      ru: [
        { title: 'Цепи ГРМ 2.4 / 3.6 и течи ДВС Terrain / Acadia', detail: 'Диагностика фаз газораспределения и замена цепного привода.' },
        { title: 'Тормозная система и ступицы', detail: 'Замена дисков, колодок, переборка суппортов и ступичных узлов.' },
        { title: 'Подбор запчастей по американскому VIN', detail: 'Точная проверка каталожных номеров без ошибок.' },
      ],
      ka: [
        { title: 'Terrain / Acadia ГРМ ჯაჭვი 2.4 / 3.6', detail: 'ფაზების დიაგნოსტიკა და ჯაჭვის შეცვლა.' },
        { title: 'მუხრუჭები და სტუპიცები', detail: 'დისკების, სუპორტების და საკისრების შეცვლა.' },
        { title: 'ნაწილების შერჩევა ამერიკული VIN-ით', detail: 'ზუსტი კატალოგური თავსებადობა.' },
      ],
      en: [
        { title: '2.4 / 3.6 timing chains on Terrain / Acadia', detail: 'Cam-timing diagnostics and complete timing chain replacements.' },
        { title: 'Brakes & hub assemblies', detail: 'Rotor/pad service, caliper rebuilds, and hub swaps.' },
        { title: 'US VIN parts verification', detail: 'Accurate part sourcing for GM trucks and crossovers.' },
      ],
    },
  },
  {
    slug: 'tesla',
    name: 'Tesla',
    region: 'usa',
    models: ['Model 3', 'Model Y', 'Model S', 'Model X'],
    priceIds: ['chassis_diagnostics', 'suspension_arm', 'ball_joint', 'wheel_bearing', 'brake_discs_pads', 'cabin_filter'],
    featuredServices: ['chassis-diagnostics', 'control-arm', 'ball-joint', 'wheel-bearing', 'brake-discs-pads', 'filter-replacement'],
    issues: {
      ru: [
        { title: 'Скрип верхних рычагов и шаровых Model 3 / Y', detail: 'Знакомая болезнь Tesla — меняем верхние/нижние рычаги и сайлентблоки без ожидания у дилера.' },
        { title: 'Обслуживание тормозных суппортов (рекуперация)', detail: 'Из-за редкого торможения направляющие закисают в климате Батуми — чистим и смазываем.' },
        { title: 'Салонные фильтры, 12V/16V АКБ и влага в салоне', detail: 'Замена фильтров, диагностика течей воды и шумов в ходовой.' },
      ],
      ka: [
        { title: 'Model 3 / Y ბერკეტების ჭრიჭინი', detail: 'წინა და უკანა ბერკეტების, შარავოის და საილენტბლოკების შეცვლა.' },
        { title: 'სუპორტების პროფილაქტიკა (რეკუპერაციის გამო)', detail: 'მიმმართველების გაწმენდა და შეზეთვა ჟანგისგან დასაცავად.' },
        { title: 'სალონის ფილტრები და ტენიანობის აღმოფხვრა', detail: 'ფილტრების შეცვლა და წყლის გაჟონვის შეკეთება.' },
      ],
      en: [
        { title: 'Model 3 / Y creaking upper control arms', detail: 'Fast replacement of squeaky control arms, ball joints, and hubs.' },
        { title: 'Brake caliper servicing (regen braking)', detail: 'Because EVs use friction brakes less, coastal moisture seizes pins — we service them properly.' },
        { title: 'Cabin filters, 12V battery & water leaks', detail: 'Routine EV mechanical & interior care in Batumi.' },
      ],
    },
  },
  {
    slug: 'volvo',
    name: 'Volvo',
    region: 'europe',
    models: ['XC60', 'XC90', 'S60', 'V60', 'XC40'],
    priceIds: ['complex_diagnostics', 'timing_belt', 'oil_change_engine', 'atf_change_partial', 'suspension_arm', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'timing-belt', 'engine-oil-change', 'atf-cvt-oil-change', 'control-arm', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Ремень ГРМ и маслоотделитель (PCV) Drive-E / 5-цил.', detail: 'Соблюдаем регламент замены ремня ГРМ (от 300 ₾) и проверяем вентиляцию картера.' },
        { title: 'Масло в АКПП Aisin и муфте Haldex', detail: 'Частичная замена ATF и обслуживание полного привода.' },
        { title: 'Сайлентблоки задних продольных рычагов', detail: 'Быстрая перепрессовка на 20-тонном прессе со снятием/без повреждения алюминия.' },
      ],
      ka: [
        { title: 'Drive-E / 5-ცილ. ГРМ ღვედი და PCV', detail: 'ГРМ ღვედის რეგლამენტური შეცვლა და კარტერის ვენტილაცია.' },
        { title: 'Aisin АКПП და Haldex სერვისი', detail: 'ზეთის შეცვლა კოლოფსა და სრულ ამძრავში.' },
        { title: 'საილენტბლოკების გადაპრესვა 20ტ პრესით', detail: 'უკანა და წინა საკიდარის აღდგენა.' },
      ],
      en: [
        { title: 'Drive-E & 5-cyl timing belt + PCV', detail: 'Strict interval timing belt swaps and crankcase ventilation service.' },
        { title: 'Aisin ATF & Haldex AWD maintenance', detail: 'Extends transmission and AWD coupling longevity.' },
        { title: 'Trailing arm bushings', detail: '20-ton hydraulic press replacement without damaging brackets.' },
      ],
    },
  },
  {
    slug: 'land-rover',
    name: 'Land Rover',
    region: 'europe',
    models: ['Range Rover Evoque', 'Discovery Sport', 'Velar', 'Freelander 2'],
    priceIds: ['complex_diagnostics', 'oil_change_engine', 'turbo_swap', 'suspension_arm', 'water_pump', 'brake_discs_pads'],
    featuredServices: ['complex-diagnostics', 'engine-oil-change', 'turbo-repair', 'control-arm', 'water-pump', 'brake-discs-pads'],
    issues: {
      ru: [
        { title: 'Тяжёлые рычаги, шаровые и сайлентблоки', detail: 'Меняем рычаги, шаровые опоры и ступицы с подбором усиленных деталей по VIN.' },
        { title: 'Турбины, патрубки интеркулера и система охлаждения', detail: 'Ищем утечки наддува дымогенератором, проверяем помпы и радиаторы.' },
        { title: 'АКПП Aisin / ZF и электрика', detail: 'Замена масла АКПП, диагностика датчиков и проводки.' },
      ],
      ka: [
        { title: 'სავალი ნაწილი, ბერკეტები და სტუპიცები', detail: 'ძლიერი დეტალების შერჩევა VIN-ით და მონტაჟი.' },
        { title: 'ტურბინა და გაგრილების სისტემა', detail: 'ბოლის გენერატორით შემოწმება, პომპა და რადიატორი.' },
        { title: 'АКПП ზეთი და ავტოელექტრიკა', detail: 'სენსორების და გაყვანილობის დიაგნოსტიკა.' },
      ],
      en: [
        { title: 'Heavy SUV control arms & hubs', detail: 'VIN-matched heavy-duty arms, ball joints, and wheel bearings.' },
        { title: 'Turbo boost leaks & cooling', detail: 'Smoke leak testing for intercooler pipes, plus water pump & radiator service.' },
        { title: 'Transmission fluids & electrical', detail: 'ATF servicing and module/wiring diagnostics.' },
      ],
    },
  },
  {
    slug: 'renault',
    name: 'Renault',
    region: 'europe',
    models: ['Megane', 'Duster', 'Scenic', 'Clio', 'Logan / Sandero'],
    priceIds: ['complex_diagnostics', 'timing_belt', 'oil_change_engine', 'ball_joint', 'shock_absorbers', 'clutch_mt'],
    featuredServices: ['complex-diagnostics', 'timing-belt', 'engine-oil-change', 'ball-joint', 'shock-absorbers', 'manual-clutch'],
    issues: {
      ru: [
        { title: 'Ремень ГРМ и фазорегулятор K4M / K9K / H4M', detail: 'Обязательная замена комплекта с роликами и помпой для защиты клапанов.' },
        { title: 'Шаровые опоры, стойки и сцепление МКПП', detail: 'Быстрое и недорогое обслуживание ходовой и механической коробки.' },
        { title: 'Сварка выхлопа и устранение течей в салон', detail: 'Чистка дренажей жабо (Scenic/Megane) и сварочный ремонт глушителя.' },
      ],
      ka: [
        { title: 'K4M / K9K ГРМ ღვედი და პომპა', detail: 'სრული კომპლექტის შეცვლა ძრავის უსაფრთხოებისთვის.' },
        { title: 'შარავოი, ამორტიზატორები და ცეპლენია', detail: 'სავალი ნაწილის და მექანიკის სწრაფი შეკეთება.' },
        { title: 'გამონაბოლქვის შედუღება და სალონის დრენაჟი', detail: 'წყლის ჩასვლის აღმოფხვრა და სადუღებო სამუშაოები.' },
      ],
      en: [
        { title: 'K4M / K9K timing belt & water pump', detail: 'Complete belt/roller/pump kits protect interference engines.' },
        { title: 'Ball joints, struts & manual clutches', detail: 'Budget-friendly maintenance for daily cars and crossovers.' },
        { title: 'Exhaust welding & cowl water leaks', detail: 'Clears clogged Megane/Scenic drains and welds exhaust pipes.' },
      ],
    },
  },
];
