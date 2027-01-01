export const t = {
  ru: {
    // Nav
    nav: {
      about:    'Обо мне',
      cases:    'Кейсы',
      contacts: 'Контакты',
      cv:       'Резюме',
    },

    // Mobile menu
    menu: {
      contactMe: 'Напишите мне',
      sendLetter: ['написать', 'письмо'],
    },

    // Hero
    hero: {
      name:       'Арсен',
      surname:    'Аракелян',
      role1:      'Продуктовый',
      role2:      'Дизайнер',
      experience: '3 года опыта',
      company:    'МТС Финтех',
    },

    // About section
    about: {
      quote: 'Я ставлю пользователя в центр: соединяю эмпатию, внимание к деталям и аналитику, чтобы упрощать сложное',
      // [text before the link, link text (channel), text after]
      desc:  ['Сейчас работаю в МТС Финтех, проектирую большие сервисы HR Tech, делаю задачи для команды эквайринга. За плечами — бэкграунд в сфере графического дизайна. Менторю на программе «Продуктовый дизайн» в Британской высшей школе дизайна, веду ', 'канал о дизайне', '.'],
    },

    // Cases section
    cases: {
      label1: 'Недавние',
      label2: 'Проекты',
      disciplines: ['UX/UI Дизайн', 'Исследования', 'Юзабилити-тесты', 'Продуктовый дизайн', 'Глубинные интервью', 'Мобильное приложение', 'Генерация фич', '3D анимация'],
    },

    // Skills
    // Header buttons
    header: { hint: 'Нажми / для ?', reset: 'сброс', menu: 'Меню', close: 'Закрыть' },

    skills: {
      title: ['Навыки, которые', 'двигают мои проекты'],
      // Tags in the falling pile, by their English key (missing = same as English); an array = two lines
      tags: {
        'Prototyping': 'Прототипирование',
        'UI Design': 'UI-дизайн',
        'Design Systems': ['Дизайн-', 'системы'],
        'User Research': ['Исследования', 'пользователей'],
        'Usability': 'Юзабилити',
        'A/B Testing': 'A/B-тесты',
        'Accessibility': 'Доступность',
        'Empathy': 'Эмпатия',
        'Curiosity': 'Любознательность',
        'Critical Thinking': ['Критическое', 'мышление'],
        'Attention to Detail': ['Внимание', 'к деталям'],
        'Proactivity': 'Проактивность',
        'Teamwork': 'Командная работа',
      },
    },

    // Footer cycling words
    footer: {
      word1: ['Эмпатичный',    'Любознательный', 'Вдумчивый',  'Осознанный',   'Целостный'],
      word2: ['Стратегический', 'Системный',      'Аналитик',   'Итеративный',  'Точный'],
      downloadCv: 'Скачать резюме',
    },

    // Command terminal
    terminal: {
      title: 'ASD Терминал',
      placeholder: 'введите команду…',
      available: 'Доступные команды',
      commands: {
        about:    '→ Раздел «Обо мне»',
        cases:    '→ Раздел «Кейсы»',
        contacts: '→ Контакты',
        draw:     'Повеселись',
        cursor:   'Случайный курсор',
        noire:    'Чёрно-белый',
        negative: 'Инвертировать цвета',
        reset:    'Сбросить все эффекты',
        close:    'Закрыть терминал',
      },
    },

    // Case study pages
    caseSber: {
      tags: ['Сбер', 'POS', 'Терминал'],
      subtitle: ['Выход за рамки', 'функций оплаты'],
      skills: ['UX/UI дизайн', 'исследования', 'юзабилити-тесты', '3D-анимация', 'продуктовый дизайн'],
      slides: {
        context:  'Сбер — крупнейший эквайер России: развёрнуто более 2 миллионов терминалов по всей стране. Оборудование есть везде — оплата по QR-коду, картой и биометрией уже решена. Вопрос в другом: можно ли расширить пользовательский опыт платёжного терминала и найти новую ценность за пределами самой транзакции?',
        research: 'Полевые и кабинетные исследования, конкурентный анализ и глубинные интервью показали: продавцы превращают платёжные терминалы в часть атмосферы своей точки — украшают их и выбирают кастомные подставки. Покупателям такая персонализация нравится: она делает оплату ярче и приятнее.',
        concept:  'Решение — конструктор кастомизируемого POS. Через приложение СберБизнес продавец может настроить устройство: выбрать цвет корпуса и интерфейса, использовать сменные брендированные чехлы, создать личного маскота, подключить чаевые, лояльность и кэшбэк.',
        design:   'Чтобы проверить идею, были созданы прототипы тематических чехлов для разных ниш ритейла — кофеен, флористов, зоомагазинов. Прототипы показывают, насколько простой может быть установка и как органично терминал вписывается в атмосферу заведения.',
        tips:     'СберЧаевые встроен в интерфейс терминала, чтобы покупатель мог оставить чаевые и отзыв сразу после оплаты. Авторизация по биометрии открывает доступ к бонусам лояльности без карты и без диктовки номера телефона. На финальном шаге оплаты доступно списание баллов СберСпасибо. Это повышает ценность устройства и для покупателей, и для бизнеса.',
        pilot:    'Чтобы продемонстрировать идею, были созданы 3D-модель и тестовый прототип первого тематического чехла. Сбер запустил живой пилот с несколькими кастомизированными терминалами в торговых точках Москвы. Первые метрики показали позитивный эффект: выше процент чаевых, выше вовлечённость в программу лояльности и выше удовлетворённость продавцов интеграцией терминала в их пространство.',
      },
    },

    caseCopilot: {
      subtitle: ['Кабинет владельца продукта', 'с ИИ-ассистентом'],
      skills: ['продуктовый дизайн', 'вайб-кодинг', 'ИИ-интеграция', 'UX/UI дизайн', 'пет-проект'],
      slides: {
        intro: 'Мой личный вайбкод пет-проект. Кабинет владельца продукта призван помогать пользователю управлять продуктом с помощью рабочего ИИ-ассистента. Полностью функциональный прототип создан в коде на базе AntDesign DS.',
        slide2: 'На главной странице располагаются агенты, каждый из которых предназначен для помощи в выполнении задач владельца продукта: анализ метрик, постановка задач, формирование гипотез и отчётов, поиск рисков, составление CJM и многое другое.',
        slide3: 'В основе ИИ-ассистента модель Claude и web-search API, ассистент даёт ответы со ссылками на реальные данные и метрики, при нажатии на метрику можно перейти в дашборд на страницу с этой метрикой.',
        slide4: 'В Дашборде можно посмотреть различные метрики в динамике по выбранному периоду, сравнить показатели с прошлыми периодами, добавить новые метрики.',
        slide5: 'Можно добавлять различные воронки конверсий, на графике отображается количество клиентов, которые остались на каждом шаге. Каждый шаг можно посмотреть отдельно в динамике.',
        slide6: 'Калькулятор юнит-экономики позволяет посмотреть график окупаемости, структуру выручки и расходов, а также в реальном времени увидеть, как изменение различных показателей повлияет на юнит-экономику.',
        slide7: 'Предполагается интеграция с Jira и Confluence, что позволит отображать задачи команды, создавать драфты новых задач и многое другое. Проект всё ещё в разработке и будет дополняться новыми функциями.',
      },
    },

    caseVacations: {
      tags: ['МТС', 'Отпуска'],
      subtitle: ['Редизайн сервиса отпусков'],
      skills: ['продуктовый дизайн', 'исследования', 'бенчмаркинг', 'прототип в коде'],
      beforeLabel: 'До редизайна',
      cta: 'Потыкать прототип',
      openNewTab: 'Открыть в новой вкладке',
      close: 'Закрыть',
      mobileNote: 'Прототип сделан под десктоп — на телефоне удобнее открыть его в новой вкладке.',
      metrics: [
        { value: '−44%', label: 'time on task', note: '32 мин → 18 мин' },
        { value: '−42%', label: 'обращений в поддержку', note: '~159 в месяц (тикеты и письма) → ~92' },
        { value: '+31 п.п.', label: 'eNPS сервиса', note: 'с −9 до +22 по опросу после кампании' },
      ],
      slides: {
        intro:      'Сервис отпусков на внутреннем портале МТС Финтех — им пользуются десятки тысяч сотрудников, а раз в год, во время кампании планирования, он становится самым посещаемым разделом портала. Я перепроектировал его целиком: от информационной архитектуры до компонентов дизайн-системы — и собрал рабочий прототип в коде, который можно потыкать прямо здесь.',
        problem:    'Как было: отпуск прятался в разделе «Мои документы» среди наград и кадровых заявлений. Сотрудники постоянно путали плановый и внеплановый отпуск и шли не тем путём, а на старте каждой кампании Service Desk тонул в однотипных вопросах. Интерфейс собирался годами из компонентов разных поколений — ни одного консистентного экрана.',
        research:   'Каждый период отпуска создавался отдельной заявкой, а план на год можно было увидеть только в таблице — без календаря, праздников и пересечений с коллегами. Вместе с исследователями мы разобрали обращения в SD, провели интервью с сотрудниками и руководителями и собрали бенчмарки Авито, Сбера, Ozon Банка, Альфа-Банка, VK и Домклик. Нашли даже баг процесса: руководитель мог согласовать отпуск сам себе.',
        home:       'Новая точка входа — раздел «Работа и отпуск»: баланс дней, ближайший отпуск и напоминание о кампании видны сразу. Внутри — годовой календарь с отпусками и праздниками, баланс основных и дополнительных дней и все заявки со статусами. Плановый и внеплановый отпуск разведены по разным сценариям, а подсказки ведут по правильному пути.',
        period:     'Главный сценарий — планирование отпуска на следующий год. Вместо формы на каждый период сотрудник просто выделяет даты в календаре: сервис сразу считает дни с учётом праздников, показывает пересечения с коллегами и открывает короткую панель с видом отпуска.',
        plan:       'Все периоды собираются в один план. Правила кампании проверяются на лету: распределить минимум 28 дней, один из периодов — не короче 14 дней. План можно сохранить черновиком и вернуться позже, а на согласование он уходит одной кнопкой целиком, а не десятком отдельных заявок.',
        colleagues: '«Планы коллег» показывают отпуска команды на шкале года или месяца. Можно добавить людей из других команд и включить черновики — так договориться о графике проще ещё до отправки плана, а пересечения подсвечиваются заранее, а не всплывают при согласовании.',
        manager:    'Для руководителя — входящие заявки с фильтрами по подразделениям, поиском и видом «график», согласование и отклонение с обязательным комментарием и выгрузка графика отпусков в xlsx. Согласовать отпуск самому себе больше нельзя. Весь интерфейс собран на компонентах новой дизайн-системы портала.',
        results:    'Мы проверили решения на юзабилити-тестах и запустили новый сервис к кампании планирования на 2027 год. Сотрудники стали тратить на годовой план отпуска почти вдвое меньше времени, а обращений в поддержку по отпускам стало на 42% меньше, а сервис из самого ругаемого стал одним из самых любимых на портале.',
      },
    },

    caseVibes: {
      subtitle: ['Дейтинг, переосмысленный', 'через вайб и эстетику'],
      skills: ['UX/UI дизайн', 'JTBD-исследования', 'генерация фич', 'юзабилити-тесты', '2D-анимация'],
      slides: {
        context:    'Современные приложения знакомств построены вокруг бесконечного свайпа и поверхностных взаимодействий. Мы хотели создать альтернативу, где пользователи находят друг друга по общим интересам, эстетике и вайбу — а не только по фото.',
        research:   'Глубинные интервью с российскими и зарубежными респондентами вместе с количественным опросом показали: пользователи теряют интерес из-за однотипных анкет и поверхностных разговоров. Людям сложно описать себя, но им интересно изучать истории других. Визуальные детали — окружение, музыка, атмосфера на фото — играют значимую роль, а истории успеха других пользователей мотивируют возвращаться в приложение.',
        concept:    'Пользователям сложно описать свой собственный вайб, но легко почувствовать его в других. Этот инсайт лёг в основу Vibes — визуального приложения знакомств, где люди выражают себя через коллажи и музыку, а не текст. Мы заменяем бесконечный свайп на более глубокие связи на основе вайба.',
        profile:    'В Vibes профиль пользователя — это интерактивный коллаж из фото, музыки и тегов. Его можно собрать вручную или сгенерировать автоматически из досок Pinterest, плейлистов и других личных данных.',
        editor:     'Гибкий редактор позволяет менять цвета и применять нейросетевые фильтры, чтобы изменить вайб коллажа. Это помогает собрать цепляющий профиль, даже если сложно описать себя словами.',
        matching:   'Алгоритм подбирает пары по визуальной совместимости и общим интересам. Помимо обычных фильтров есть экспериментальный режим, который сводит людей с контрастными вайбами.',
        icebreaker: 'После мэтча генерируется общий коллаж — повод начать разговор. Пользователи могут тапнуть по отдельным элементам, чтобы обсудить их и построить разговор вокруг общих интересов.',
        games:      'В Vibes есть несколько мини-игр, которые помогают пользователям раскрыться и найти общий язык. Среди них — планирование идеального свидания, рулетка коллажей с анонимными мэтчами, подбор по музыке и другие активности. Играми можно поделиться с друзьями, чтобы вовлечь их в опыт.',
        safety:     'Режим Comfort+ фильтрует контент, снижая число нежелательных взаимодействий. В приложение также встроен виджет безопасности с геолокацией и кнопкой SOS — на случай, если свидание покажется небезопасным.',
        results:    'После релиза MVP в App Store продукт показал хорошие результаты на тестировании. 74% пользователей прошли онбординг и создали первый профиль. Среднее время просмотра профиля достигло 8,5 секунд — заметно выше типичных 4–5 секунд в приложениях знакомств, а 47% мэтчей переросли в переписку.',
      },
    },

    caseTj: {
      tags: ['Т-Банк', 'Медиа', 'Платформа'],
      subtitle: ['Т—Ж — объединяем', 'контент и банкинг'],
      skills: ['UX/UI дизайн', 'исследования', 'масштабирование концепции', 'юзабилити-тесты', 'иллюстрация'],
      slides: {
        context:    'Аудитория Т—Ж — 42 миллиона читателей, но менее 20% из них являются клиентами Т-Банка. Цель — связать Т—Ж и Т-Банк через осмысленные пользовательские сценарии, не подрывая доверие к медиаплатформе. Фокус — на разделе «Путешествия», одном из самых популярных и вовлекающих на платформе.',
        research:   'Исследование показало: авторизация давала пользователям мало ценности, путь к банковским продуктам был слишком длинным, мотивация варьировалась от спонтанной до заранее спланированной, а у читателей не было простых инструментов, чтобы действовать по вдохновению от статей.',
        concept:    'В качестве решения мы разработали T-ID — бесшовный способ авторизации, который превращает читателей Т—Ж в клиентов Т-Банка, усиливая его привлекательность новым функционалом и социальными механиками.',
        profile:    'Мы создали квиз-игру «Geogenius», вдохновлённую GeoGuessr, на основе реальных travel-фото, присланных читателями Т—Ж в разделе путешествий. Участие давало призы и скидки, но требовало авторизации через T-ID — мягкая и мотивирующая точка входа в регистрацию.',
        editor:     'Новый Travel Hub стал живым коммьюнити-пространством для путешественников: чекины во время поездок, стримы и сторис, чек-листы, оценки мест и отслеживание общего кэшбэка вместе с другими участниками.',
        matching:   'В Trip Planner пользователи могут создавать и делиться собственными планами поездок — с подборками по личным интересам, ИИ-ассистентом, обученным на контенте Т—Ж, и возможностью поделиться планом с сообществом.',
        icebreaker: 'Для тех, кто не хочет планировать поездку сам, мы сделали готовые планы путешествий — как от пользователей, так и от редакции — с расписанием по дням, встроенным бронированием билетов через T-Travel и бронированием отелей.',
        games:      'Концепция сначала была реализована и протестирована в популярном разделе «Путешествия», с планами масштабировать подход на другие жизненные сценарии при поддержке продуктов Т-Банка и контента Т—Ж — со временем превратив платформу в универсальный планировщик жизненных целей с бесшовной банковской интеграцией.',
      },
    },
  },

  en: {
    // Nav
    nav: {
      about:    'About me',
      cases:    'Cases',
      contacts: 'Contacts',
      cv:       'My CV',
    },

    // Mobile menu
    menu: {
      contactMe: 'Contact me',
      sendLetter: ['send', 'a letter'],
    },

    // Hero
    hero: {
      name:       'Arsen',
      surname:    'Arakelyan',
      role1:      'Product',
      role2:      'Designer',
      experience: '3 years experience',
      company:    'MTS Fintech',
    },

    // About section
    about: {
      quote: 'I focus on the user by combining empathy, attention to detail, and analytics to simplify complexity',
      // [text before the link, link text (channel), text after]
      desc:  ['Currently at MTS Fintech, designing large HR Tech services and taking on tasks for the acquiring team. Background in graphic design. I mentor on the Product Design programme at the British Higher School of Art and Design and run a ', 'design channel', '.'],
    },

    // Cases section
    cases: {
      label1: 'Recent',
      label2: 'Projects',
      disciplines: ['UX/UI Design', 'Research', 'Usability Testing', 'Product Design', 'In-depth Interviews', 'Mobile App', 'Feature Ideation', '3D Animation'],
    },

    // Header buttons
    header: { hint: 'Press / for?', reset: 'reset', menu: 'Menu', close: 'Close' },

    // Skills
    skills: {
      title: ['Skills That Drive', 'All My Projects'],
    },

    // Footer cycling words
    footer: {
      word1: ['Empathetic', 'Curious',    'Thoughtful', 'Intentional', 'Holistic'],
      word2: ['Strategic',  'Systematic', 'Analytical', 'Iterative',   'Precise'],
      downloadCv: 'Download CV',
    },

    // Command terminal
    terminal: {
      title: 'ASD Terminal',
      placeholder: 'type a command…',
      available: 'Available commands',
      commands: {
        about:    '→ About section',
        cases:    '→ Cases section',
        contacts: '→ Contacts',
        draw:     'Have fun',
        cursor:   'Random cursor',
        noire:    'Black & white',
        negative: 'Invert colors',
        reset:    'Reset all effects',
        close:    'Close terminal',
      },
    },

    // Case study pages
    caseSber: {
      tags: ['Sber', 'POS', 'Terminal'],
      subtitle: ['Pushing The POS Terminal', 'Beyond Payments'],
      skills: ['ux/ui design', 'research', 'usability testing', '3d animation', 'product design'],
      slides: {
        context:
          "Sber is Russia's largest acquiring provider with over 2 million terminals deployed across the country. The hardware is everywhere — payments via QR code, card, and biometrics are already solved. The question now is: can we expand the user experience of a payment terminal and find new value beyond the transaction itself?",
        research:
          'Through field research, desk research, competitive analysis, and in-depth interviews it became clear that merchants transform payment terminals into part of their venue\'s atmosphere by decorating them and opting for custom stands. Customers love this personalization because it makes the payment experience brighter and more enjoyable.',
        concept:
          'The solution is a constructor for customizable POS. Through SberBusiness app, merchants can tailor the device by selecting body and interface colors, using interchangeable branded covers, creating personal mascots, and integrating tipping, loyalty, and cashback.',
        design:
          'To validate the idea, prototype thematic covers were created for various retail niches such as coffee shops, florists, and pet stores. These prototypes show how simple installation can be and how seamlessly the terminal can integrate into the venue\'s atmosphere.',
        tips:
          'SberTips is built into the terminal interface so customers can leave tips and feedback immediately after payment. They can authenticate via biometrics to access loyalty benefits without a card or dictating their phone number. At the final payment stage, an option to redeem SberSpasibo points is displayed. This raises the device\'s value for both customers and businesses.',
        pilot:
          'To demonstrate the idea, a 3D model and test prototype of the first thematic cover were created. Sber has launched a live pilot with several customized terminals installed in Moscow retail locations. Initial metrics showed positive impact: higher tipping rates, greater loyalty engagement, and improved merchant satisfaction with the terminal\'s integration into their retail space.',
      },
    },

    caseCopilot: {
      subtitle: ['Product Owner Workspace', 'With An AI Assistant'],
      skills: ['product design', 'vibe coding', 'ai integration', 'ux/ui design', 'side project'],
      slides: {
        intro:
          'My personal vibe-coded side project. The product owner workspace is designed to help users manage their product with a working AI assistant. A fully functional prototype was built in code on top of the Ant Design DS.',
        slide2:
          'The home screen hosts a set of agents, each built to help a product owner with a specific task — metric analysis, task creation, hypothesis and report generation, risk discovery, CJM building, and more.',
        slide3:
          'The AI assistant runs on the Claude model with a web-search API, answering with links to real data and metrics — clicking a metric jumps straight to its page in the dashboard.',
        slide4:
          'The dashboard lets you track various metrics over a chosen period, compare them against past periods, and add new metrics.',
        slide5:
          'You can add different conversion funnels, with a chart showing how many customers remain at each step. Every step can also be viewed separately over time.',
        slide6:
          'The unit economics calculator shows a payback chart, the structure of revenue and costs, and lets you see in real time how changing different inputs affects unit economics.',
        slide7:
          "Integration with Jira and Confluence is planned, letting the assistant surface the team's tasks, draft new ones, and more. The project is still in development and will keep gaining new features.",
      },
    },

    caseVacations: {
      tags: ['MTS', 'Vacations'],
      subtitle: ['Vacation Service Redesign'],
      skills: ['product design', 'research', 'benchmarking', 'coded prototype'],
      beforeLabel: 'Before the redesign',
      cta: 'Try the prototype',
      openNewTab: 'Open in a new tab',
      close: 'Close',
      mobileNote: 'The prototype is built for desktop — on a phone it’s easier to open it in a new tab.',
      metrics: [
        { value: '−44%', label: 'time on task', note: '32 min → 18 min' },
        { value: '−42%', label: 'support requests', note: '~159 a month (tickets and emails) → ~92' },
        { value: '+31 pts', label: 'service eNPS', note: 'from −9 to +22 in the post-campaign survey' },
      ],
      slides: {
        intro:
          'The vacation service on the MTS Fintech internal portal is used by tens of thousands of employees, and once a year, during the planning campaign, it becomes the busiest section of the portal. I redesigned it end to end — from information architecture to design system components — and built a working coded prototype you can try right here.',
        problem:
          'Before: vacations were buried in “My documents” next to awards and HR forms. Employees kept mixing up planned and unplanned leave and took the wrong path, and every campaign kickoff flooded the service desk with the same questions. The UI had grown for years out of components from different generations — not a single consistent screen.',
        research:
          'Every vacation period was a separate request, and the yearly plan could only be seen in a table — no calendar, no holidays, no overlaps with teammates. Together with researchers we analysed service desk tickets, interviewed employees and managers and benchmarked Avito, Sber, Ozon Bank, Alfa-Bank, VK and Domclick. We even found a process bug: a manager could approve their own vacation.',
        home:
          'The new entry point is “Work and vacation”: days left, the next vacation and a campaign reminder are visible at once. Inside is a yearly calendar with vacations and holidays, the balance of main and extra days, and every request with its status. Planned and unplanned leave are split into separate flows, and hints guide people down the right one.',
        period:
          'The key flow is planning next year’s vacation. Instead of a form for every period, people simply select dates in the calendar: the service counts days with holidays in mind, highlights overlaps with teammates and opens a short panel to choose the leave type.',
        plan:
          'All periods add up to a single plan. Campaign rules are checked on the fly: at least 28 days must be planned and one period must be 14 days or longer. The plan can be saved as a draft and finished later, and it goes for approval with one button — as a whole, not as a dozen separate requests.',
        colleagues:
          '“Colleagues’ plans” show the team’s vacations on a year or month scale. You can add people from other teams and include drafts, so agreeing on a schedule is easier before the plan is even sent, and overlaps are flagged early instead of surfacing during approval.',
        manager:
          'Managers get incoming requests with department filters, search and a timeline view, approval and rejection with a mandatory comment, and an xlsx export of the team’s schedule. Approving your own vacation is no longer possible. The whole interface is built on the portal’s new design system components.',
        results:
          'We validated the solutions in usability tests and launched the new service for the 2027 planning campaign. Employees now spend almost half as much time on their vacation plan, support requests about vacations dropped by 42%, and the most criticised service became one of the most loved on the portal.',
      },
    },

    caseVibes: {
      subtitle: ['Dating Reimagined', 'Around Vibe And Aesthetics'],
      skills: ['ux/ui design', 'JTBD research', 'feature ideation', 'usability testing', '2d animation'],
      slides: {
        context:
          'Modern dating apps are built around endless swiping and superficial interactions. We wanted to create an alternative where users match based on shared interests, aesthetics, and vibe — not just photos.',
        research:
          'In-depth interviews with Russian and international respondents, along with a quantitative survey, showed that users lose interest due to repetitive profiles and shallow conversations. People often struggle to describe themselves but enjoy exploring others’ stories. Visual details such as surroundings, music, and atmosphere in photos play a significant role, while seeing other users’ success stories motivates them to return to the app.',
        concept:
          'Users find it hard to describe their own vibe but easily sense it in others. This insight shaped Vibes — a visual dating app where people express themselves through collages and music rather than text. We replace endless swiping with deeper, vibe-based connections.',
        profile:
          'In Vibes, the user profile is an interactive collage made of photos, music, and tags. It can be created manually or automatically generated from Pinterest boards, playlists, and other personal data.',
        editor:
          'A flexible editor lets users adjust colors and apply neural filters to transform the collage\'s vibe. This makes it possible to create a compelling profile even without knowing how to describe yourself in words.',
        matching:
          'The algorithm matches users based on visual compatibility and shared interests. In addition to regular filters, there is an experimental mode that pairs people with contrasting vibes.',
        icebreaker:
          'After a match, a shared collage is generated as a conversation starter. Users can tap on individual elements to discuss them and build conversations around shared interests.',
        games:
          'Vibes includes several mini-games designed to help users reveal themselves and connect. These feature planning the perfect date, collage roulette with anonymous matches, music-based matching, and other activities. Games can be shared with friends to invite them into the experience.',
        safety:
          'The Comfort+ mode provides content filtering to reduce unwanted interactions. It also includes a dedicated safety widget featuring geolocation sharing and an SOS button, designed to support users if a date feels unsafe.',
        results:
          'Following the MVP release on the App Store, the product showed solid performance during testing. 74% of users completed onboarding and created their first profile. Average profile viewing time reached 8.5 seconds — notably higher than the typical 4–5 seconds in dating apps — and 47% of matches led to conversations.',
      },
    },

    caseTj: {
      tags: ['T-Bank', 'Media', 'Platform'],
      subtitle: ['T-J — Linking', 'Content With Banking'],
      skills: ['ux/ui design', 'research', 'scaling concept', 'usability testing', 'illustration'],
      slides: {
        context:
          'T—J has an audience of 42 million readers, but less than 20% of them are T-Bank customers. The goal was to connect T—J and T-Bank through meaningful user scenarios without compromising the media platform’s trust. The focus was on the “Travel” section — one of the most popular and engaging on the platform.',
        research:
          'Research showed that authorization provided little value to users, the journey to bank products was too long, motivations varied from spontaneous to planned, and readers lacked simple tools to act on the inspiration from articles.',
        concept:
          'As a solution, we developed T-ID as a seamless authorization method that converts T—Journal readers into T-Bank customers by enhancing its appeal with new functionality and social features.',
        profile:
          'We created the “Geogenius” quiz game inspired by GeoGuessr, using real travel photos submitted by T—Journal readers in the travel section. Participation offered prizes and discounts, but required T-ID authorization — creating a soft and motivating entry point for registration.',
        editor:
          'A new Travel Hub became a vibrant community space for travelers, allowing users to check in during trips, share live streams and stories, create checklists, rate places, and track live cashback earned together with other participants.',
        matching:
          'Users can create and share their own travel plans in the Trip Planner — with curated selections based on personal interests, AI assistance trained on T—Journal content, and the ability to share plans with the community.',
        icebreaker:
          'For those who prefer not to plan trips themselves, we created ready-made travel plans by both users and the editorial team — complete with day-by-day plans, integrated ticket booking through T-Travel, and hotel reservations.',
        games:
          'The concept was first implemented and tested in the popular Travel section, with plans to scale the approach to other life scenarios supported by both T-Bank products and T—Journal content, eventually turning the platform into a universal life goals planner with seamless bank integration.',
      },
    },
  },
};
