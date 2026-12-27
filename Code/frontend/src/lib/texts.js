import { getLanguage, useLanguage } from './i18n.js'

export const BRAND = 'GravityEdu'

/**
 * Interfeysning umumiy matnlari. Kalitlar uchala tilda bir xil (texts.test.js tekshiradi).
 * `errors.codes` — server xato kodi tarjimasi. O‘zbekchasi serverning o‘zidan keladi.
 */
export const dictionary = {
  uz: {
    common: {
      close: 'Yopish',
      loading: 'Yuklanmoqda…',
      retry: 'Qayta urinish',
      optional: '(ixtiyoriy)',
      selected: 'Tanlangan',
      selectPlaceholder: 'Tanlang',
      selectEmpty: 'Variantlar yo‘q',
      previous: 'Oldingi',
      next: 'Keyingi',
      toHome: 'Bosh sahifaga o‘tish',
    },
    toast: {
      region: 'Bildirishnomalar',
      success: 'Bajarildi',
      info: 'Ma’lumot',
      warning: 'Diqqat',
      error: 'Xato',
    },
    errors: {
      network: 'Server bilan aloqa yo‘q. Internetni tekshirib, qayta urinib ko‘ring.',
      unexpected: 'Kutilmagan xato yuz berdi. Keyinroq urinib ko‘ring.',
      pageTitle: 'Sahifani ochib bo‘lmadi',
      notFoundTitle: 'Bunday sahifa yo‘q',
      notFound: 'Havola eskirgan yoki manzil noto‘g‘ri yozilgan.',
      codes: {},
    },
    shell: {
      skip: 'Asosiy mazmunga o‘tish',
      menu: 'Menyu',
      language: 'Til',
      sections: 'Bo‘limlar',
      profile: 'Shaxsiy profil',
      platform: 'Platforma boshqaruvi',
      pending: 'Bu bo‘lim hali qurilmagan',
      pendingHint: 'U o‘z moduli bilan birga ishga tushadi.',
    },
    home: {
      title: 'Maktab toping, qabul shartlarini bir joyda ko‘ring',
      lead: 'GravityEdu maktablarni yagona dastur, imtihon va baholash tizimiga birlashtiradi.',
    },
  },
  ru: {
    common: {
      close: 'Закрыть',
      loading: 'Загрузка…',
      retry: 'Повторить',
      optional: '(необязательно)',
      selected: 'Выбрано',
      selectPlaceholder: 'Выберите',
      selectEmpty: 'Нет вариантов',
      previous: 'Назад',
      next: 'Далее',
      toHome: 'Перейти на главную',
    },
    toast: {
      region: 'Уведомления',
      success: 'Готово',
      info: 'Информация',
      warning: 'Внимание',
      error: 'Ошибка',
    },
    errors: {
      network: 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.',
      unexpected: 'Произошла непредвиденная ошибка. Попробуйте позже.',
      pageTitle: 'Не удалось открыть страницу',
      notFoundTitle: 'Такой страницы нет',
      notFound: 'Ссылка устарела или адрес введён неверно.',
      codes: {
        VALIDATION_FAILED: 'Проверьте введённые данные.',
        BAD_REQUEST: 'Неверный запрос.',
        UNAUTHENTICATED: 'Сначала войдите в систему.',
        FORBIDDEN: 'У вас нет прав на это действие.',
        NOT_FOUND: 'Данные не найдены.',
        CONFLICT: 'Действие не соответствует текущему состоянию.',
        ALREADY_EXISTS: 'Такая запись уже существует.',
        RELATION_CONFLICT: 'Этому мешает связанная запись.',
        PAYLOAD_TOO_LARGE: 'Отправлено слишком много данных.',
        REQUEST_FAILED: 'Запрос не выполнен.',
        INTERNAL_ERROR: 'Произошла непредвиденная ошибка. Попробуйте позже.',
        DATABASE_UNAVAILABLE: 'База данных не отвечает.',
        SCHOOL_ACCESS_DENIED: 'У вас нет доступа к кабинету этой школы.',
        EMAIL_TAKEN: 'Аккаунт с этим email уже есть. Войдите в систему.',
        INVALID_CREDENTIALS: 'Неверный email или пароль.',
      },
    },
    shell: {
      skip: 'Перейти к основному содержанию',
      menu: 'Меню',
      language: 'Язык',
      sections: 'Разделы',
      profile: 'Личный профиль',
      platform: 'Управление платформой',
      pending: 'Этот раздел ещё не готов',
      pendingHint: 'Он заработает вместе со своим модулем.',
    },
    home: {
      title: 'Найдите школу и узнайте условия приёма в одном месте',
      lead: 'GravityEdu объединяет школы единой программой, экзаменами и системой оценивания.',
    },
  },
  en: {
    common: {
      close: 'Close',
      loading: 'Loading…',
      retry: 'Try again',
      optional: '(optional)',
      selected: 'Selected',
      selectPlaceholder: 'Select',
      selectEmpty: 'No options',
      previous: 'Previous',
      next: 'Next',
      toHome: 'Go to home page',
    },
    toast: {
      region: 'Notifications',
      success: 'Done',
      info: 'Info',
      warning: 'Warning',
      error: 'Error',
    },
    errors: {
      network: 'Can’t reach the server. Check your internet connection and try again.',
      unexpected: 'Something went wrong. Please try again later.',
      pageTitle: 'Couldn’t open the page',
      notFoundTitle: 'Page not found',
      notFound: 'The link is out of date or the address is mistyped.',
      codes: {
        VALIDATION_FAILED: 'Check the details you entered.',
        BAD_REQUEST: 'The request is not valid.',
        UNAUTHENTICATED: 'Sign in first.',
        FORBIDDEN: 'You don’t have permission to do this.',
        NOT_FOUND: 'Nothing was found.',
        CONFLICT: 'This action doesn’t fit the current state.',
        ALREADY_EXISTS: 'This record already exists.',
        RELATION_CONFLICT: 'A linked record prevents this.',
        PAYLOAD_TOO_LARGE: 'Too much data was sent.',
        REQUEST_FAILED: 'The request failed.',
        INTERNAL_ERROR: 'Something went wrong. Please try again later.',
        DATABASE_UNAVAILABLE: 'The database is not responding.',
        SCHOOL_ACCESS_DENIED: 'You don’t have access to this school’s workspace.',
        EMAIL_TAKEN: 'An account with this email already exists. Sign in instead.',
        INVALID_CREDENTIALS: 'Incorrect email or password.',
      },
    },
    shell: {
      skip: 'Skip to main content',
      menu: 'Menu',
      language: 'Language',
      sections: 'Sections',
      profile: 'Personal profile',
      platform: 'Platform admin',
      pending: 'This section isn’t built yet',
      pendingHint: 'It will launch together with its module.',
    },
    home: {
      title: 'Find a school and see admission terms in one place',
      lead: 'GravityEdu brings schools together around one curriculum, exam and grading system.',
    },
  },
}

export const useTexts = () => dictionary[useLanguage()]

/** Komponentdan tashqarida, masalan so‘rov xatosi uchun. */
export const getTexts = () => dictionary[getLanguage()]
