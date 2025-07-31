export const translations = {
  // Navigation
  nav: {
    home: "Головна",
    practice: "НМТ Практика",
    results: "Результати",
    aiTutor: "ШІ Репетитор",
    login: "Увійти",
    logout: "Вийти"
  },
  
  // Landing page
  landing: {
    title: "Звичайне - це нікуди.",
    subtitle: "Omniq готує до успіху.",
    description: "Опануйте НМТ (Національне мультипредметне тестування) з ШІ-практикумами, персональним репетиторством та розумним відстеженням прогресу. Приєднуйтесь до тисяч тих, хто досяг своїх цільових балів та університетських мрій з Omniq.",
    startButton: "Почати НМТ практику",
    subjects: {
      ukrainian: "Українська мова",
      mathematics: "Математика", 
      history: "Історія України"
    },
    features: {
      completeTests: {
        title: "Повноцінні НМТ практики",
        description: "Повнометражні практичні тести з української мови, математики та історії з миттєвим зворотним зв'язком від ШІ."
      },
      progressTracking: {
        title: "Розумне відстеження прогресу",
        description: "Відстежуйте своє покращення з детальною аналітикою та аналізом слабких місць."
      },
      aiTutor: {
        title: "ШІ репетитор з аналізом тестів",
        description: "Отримуйте персоналізовані поради з навчання на основі результатів ваших практичних тестів та слабких тем."
      },
      analytics: {
        title: "Аналітика продуктивності",
        description: "Зрозумійте свої сильні сторони та зосередьтесь на областях, які потребують покращення."
      }
    },
    socialProof: {
      title: "Довіра історій успіху на іспитах",
      description: "Приєднуйтесь до тисяч студентів, які покращили свої бали та досягли своїх мрій з персоналізованим підходом Omniq.",
      stats: {
        improvement: "Покращення балів",
        questionsGenerated: "Питань згенеровано",
        support: "Підтримка ШІ репетитора"
      }
    },
    cta: {
      title: "Готові до досконалості?",
      description: "Не задовольняйтесь середнім. Почніть свій шлях до успіху на іспиті сьогодні.",
      button: "Почніть свій НМТ шлях"
    }
  },
  
  // NMT Practice
  practice: {
    title: "НМТ Практичний тест",
    description: "Пройдіть повний практичний тест, що охоплює всі предмети НМТ",
    info: {
      subjects: "3 предмети",
      subjectsDesc: "Українська, математика, історія",
      timePerQuestion: "2 хвилини",
      timeDesc: "На питання",
      totalQuestions: "5 питань",
      questionsDesc: "Демо тест"
    },
    startButton: "Почати практичний тест",
    nextButton: "Наступне питання",
    finishButton: "Завершити тест",
    chatWithAI: "Чат з ШІ",
    aiHelp: "ШІ Репетитор - Допомога з питанням",
    completed: {
      title: "Тест завершено!",
      description: "Ви відповіли правильно на {correct} з {total} питань",
      aiTutorButton: "💬 Навчання з ШІ репетитором",
      retakeButton: "Пройти ще один тест"
    },
    timeRemaining: "Залишилось часу",
    progress: "Завершено",
    question: "Питання {current} з {total}"
  },
  
  // Results
  results: {
    title: "Результати НМТ практики",
    description: "Переглядайте результати ваших практичних тестів та отримуйте персоналізоване ШІ репетиторство",
    sessionTitle: "НМТ Практичний тест #{id}",
    stats: {
      duration: "хв",
      correct: "правильно"
    },
    sections: {
      subjects: "Предмети",
      strongAreas: "Сильні області",
      needsImprovement: "Потребує покращення",
      aiTutorHelp: "Отримайте персоналізовану допомогу на основі цих результатів"
    },
    aiTutorButton: "💬 Навчання з ШІ репетитором",
    showDetails: "Показати деталі",
    hideDetails: "Приховати деталі",
    topicBreakdown: "Детальний розбір тем",
    sessionId: "ID сесії",
    cta: {
      title: "Готові до ще одного практичного тесту?",
      description: "Продовжуйте практикуватися, щоб покращити свої бали НМТ та відстежувати свій прогрес з часом.",
      button: "Пройти ще один практичний тест"
    },
    noResults: "Немає результатів",
    greatJob: "Чудова робота!"
  },
  
  // AI Tutor
  aiTutor: {
    title: "ШІ Репетитор",
    subtitle: "Ваш персональний помічник з НМТ",
    placeholder: "Введіть ваше повідомлення...",
    sendButton: "Надіслати",
    defaultMessage: "Привіт! Я ваш ШІ репетитор з підготовки до НМТ. Я можу допомогти вам з українською мовою, математикою та історією України. Звертайтесь до мене з будь-якими питаннями про ці предмети, стратегії іспитів або конкретні питання, з якими ви маєте труднощі!",
    analysisIntro: "Я проаналізував результати вашого НМТ практичного тесту! Ось що я знайшов:",
    overallScore: "Загальний бал",
    subjectBreakdown: "Розбір за предметами",
    areasNeedingImprovement: "Області, що потребують покращення",
    strongAreas: "Сильні області",
    noWeakAreas: "Чудова робота! Не виявлено серйозних слабких областей.",
    noStrongAreas: "Продовжуйте працювати, щоб визначити свої сильні сторони!",
    helpOptions: "Давайте зосередимося на покращенні ваших слабких областей. Я можу допомогти вам з:",
    helpList: [
      "Цільові практичні питання",
      "Пояснення концепцій",
      "Стратегії навчання",
      "Техніки запам'ятовування"
    ],
    whatToWorkOn: "Над чим би ви хотіли попрацювати спочатку?"
  },
  
  // Common
  common: {
    loading: "Завантаження...",
    error: "Помилка",
    retry: "Спробувати знову",
    close: "Закрити",
    save: "Зберегти",
    cancel: "Скасувати",
    submit: "Підтвердити",
    back: "Назад",
    next: "Далі",
    finish: "Завершити",
    start: "Почати",
    continue: "Продовжити"
  },
  
  // Subject and topic translations
  subjects: {
    "Ukrainian": "Українська мова",
    "Mathematics": "Математика", 
    "History": "Історія України"
  },
  
  topics: {
    "punctuation": "пунктуація",
    "vocabulary": "лексика",
    "grammar": "граматика",
    "algebra": "алгебра", 
    "geometry": "геометрія",
    "medieval_period": "середньовічний період",
    "modern_history": "нова історія"
  }
};

export type TranslationKey = keyof typeof translations;

export const t = (key: string): string => {
  const keys = key.split('.');
  let value: any = translations;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key; // Return the key if translation not found
    }
  }
  
  return typeof value === 'string' ? value : key;
};

// Helper function for interpolation
export const interpolate = (template: string, variables: Record<string, string | number>): string => {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return variables[key]?.toString() || match;
  });
};