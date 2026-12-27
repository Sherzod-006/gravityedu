export const authTexts = {
  open: 'Kirish',
  title: 'GravityEdu hisobi',
  modeLabel: 'Amalni tanlang',
  login: { tab: 'Kirish', submit: 'Hisobga kirish' },
  register: { tab: 'Ro‘yxatdan o‘tish', submit: 'Hisob ochish' },
  fullName: 'Ism va familiya',
  phone: 'Telefon raqam',
  password: 'Parol',
  show: 'Ko‘rsatish',
  hide: 'Yashirish',
  showPassword: 'Parolni ko‘rsatish',
  hidePassword: 'Parolni yashirish',
  passwordLeft: (count) => `Yana kamida ${count} ta belgi kerak`,
  passwordEnough: 'Parol uzunligi yetarli',
  // Server tomoni qurilganda olib tashlanadi.
  notReady:
    'Forma to‘g‘ri to‘ldirildi, lekin kirish tizimi hali ishga tushmagan. Ma’lumotlaringiz hech qayerga yuborilmadi.',
  errors: {
    fullNameRequired: 'Ism va familiyangizni kiriting.',
    phoneRequired: 'Telefon raqamingizni kiriting.',
    phoneInvalid: 'Raqam 9 ta raqamdan iborat bo‘lsin, masalan 90 123 45 67.',
    passwordRequired: 'Parolni kiriting.',
    passwordShort: (min) => `Parol kamida ${min} ta belgidan iborat bo‘lsin.`,
  },
}
