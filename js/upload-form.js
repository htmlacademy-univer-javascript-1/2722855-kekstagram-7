// js/upload-form.js

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = document.querySelector('.img-upload__input');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const uploadCancel = document.querySelector('.img-upload__cancel');
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');
const body = document.body;

// 1. Инициализация Pristine
const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error', // Класс для текста ошибки (нужно добавить в CSS, если его нет)
});

// 2. Валидация хэштегов
const validateHashtags = (value) => {
  if (!value.trim()) {
    return true;
  }

  const hashtags = value.toLowerCase().trim().split(/\s+/);

  // Проверка на максимальное количество (не более 5)
  if (hashtags.length > 5) {
    return false;
  }

  for (const hashtag of hashtags) {
    // Проверка формата: начинается с #, содержит буквы/цифры, длина от 2 до 20
    const isValidFormat = /^#[a-zа-яё0-9]{1,19}$/i.test(hashtag);
    if (!isValidFormat) {
      return false;
    }
  }

  // Проверка на уникальность
  const uniqueHashtags = new Set(hashtags);
  if (uniqueHashtags.size !== hashtags.length) {
    return false;
  }

  return true;
};

// 3. Валидация комментария (максимум 140 символов)
const validateDescription = (value) => value.length <= 140;

// Регистрируем валидаторы
pristine.addValidator(
  hashtagsInput,
  validateHashtags,
  'Максимум 5 хэштегов. Каждый должен начинаться с #, содержать буквы/цифры (не более 20 символов).'
);

pristine.addValidator(
  descriptionInput,
  validateDescription,
  'Комментарий не может быть длиннее 140 символов.'
);

// 4. Управление окном (Открытие/Закрытие)

const onDocumentKeydown = (evt) => {
  if (evt.key === 'Escape') {
    // Если фокус в поле ввода, Esc не должен закрывать форму
    if (document.activeElement === hashtagsInput || document.activeElement === descriptionInput) {
      return;
    }
    evt.preventDefault();
    closeUploadForm();
  }
};

const openUploadForm = () => {
  uploadOverlay.classList.remove('hidden');
  body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
};

const closeUploadForm = () => {
  uploadOverlay.classList.add('hidden');
  body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);

  // Сброс значений формы
  uploadForm.reset();
  pristine.reset();

  // КРИТИЧЕСКИ ВАЖНО: сброс поля выбора файла
  uploadInput.value = '';
};

// 5. Обработчики событий

// Выбор файла
uploadInput.addEventListener('change', () => {
  openUploadForm();
});

// Закрытие по кнопке
uploadCancel.addEventListener('click', () => {
  closeUploadForm();
});

// Отправка формы
uploadForm.addEventListener('submit', (evt) => {
  evt.preventDefault();

  const isValid = pristine.validate();
  if (isValid) {
    // В будущем здесь будет fetch для отправки данных на сервер
    // Пока просто выводим сообщение и закрываем форму
    console.log('Форма валидна. Данные можно отправлять.');
    // uploadForm.submit(); // Раскомментируйте, чтобы реально отправить на echo.htmlacademy.ru
    // closeUploadForm(); // Закрыть после отправки
  } else {
    console.log('Форма содержит ошибки.');
  }
});
