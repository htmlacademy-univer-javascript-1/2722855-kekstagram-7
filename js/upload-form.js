// js/upload-form.js

import { resetEffects } from './effects.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = document.querySelector('.img-upload__input');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const uploadCancel = document.querySelector('.img-upload__cancel');
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');
const body = document.body;

// --- МАСШТАБ ---
const scaleInput = uploadForm.querySelector('.scale__control--value');
const scaleSmaller = uploadForm.querySelector('.scale__control--smaller');
const scaleBigger = uploadForm.querySelector('.scale__control--bigger');
const imgPreview = uploadForm.querySelector('.img-upload__preview img');

const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;
let currentScale = SCALE_MAX;

const applyScale = (value) => {
  currentScale = value;
  scaleInput.value = `${currentScale}%`;
  imgPreview.style.transform = `scale(${currentScale / 100})`;
};

scaleSmaller.addEventListener('click', () => {
  if (currentScale > SCALE_MIN) {
    applyScale(currentScale - SCALE_STEP);
  }
});

scaleBigger.addEventListener('click', () => {
  if (currentScale < SCALE_MAX) {
    applyScale(currentScale + SCALE_STEP);
  }
});

// --- ВАЛИДАЦИЯ ---

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

const validateHashtags = (value) => {
  if (!value.trim()) {
    return true;
  }

  const hashtags = value.toLowerCase().trim().split(/\s+/);

  if (hashtags.length > 5) {
    return false;
  }

  for (const hashtag of hashtags) {
    const isValidFormat = /^#[a-zа-яё0-9]{1,19}$/i.test(hashtag);
    if (!isValidFormat) {
      return false;
    }
  }

  const uniqueHashtags = new Set(hashtags);
  if (uniqueHashtags.size !== hashtags.length) {
    return false;
  }

  return true;
};

const validateDescription = (value) => value.length <= 140;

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

// --- ОТКРЫТИЕ И ЗАКРЫТИЕ ---

const closeUploadForm = () => {
  uploadOverlay.classList.add('hidden');
  body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);

  uploadForm.reset();
  pristine.reset();
  uploadInput.value = '';

  // Сброс масштаба и эффектов
  applyScale(SCALE_MAX);
  resetEffects();
};

// Используем function declaration, чтобы ESLint не ругался на hoisting
function onDocumentKeydown(evt) {
  if (evt.key === 'Escape') {
    if (document.activeElement === hashtagsInput || document.activeElement === descriptionInput) {
      return;
    }
    evt.preventDefault();
    closeUploadForm();
  }
}

const openUploadForm = () => {
  uploadOverlay.classList.remove('hidden');
  body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);

  // Устанавливаем начальный масштаб и сбрасываем эффекты при открытии
  applyScale(SCALE_MAX);
  resetEffects();
};

// --- ОБРАБОТЧИКИ ---

uploadInput.addEventListener('change', () => {
  openUploadForm();
});

uploadCancel.addEventListener('click', () => {
  closeUploadForm();
});

uploadForm.addEventListener('submit', (evt) => {
  evt.preventDefault();

  const isValid = pristine.validate();
  if (isValid) {
    // В будущем здесь будет отправка данных (fetch).
    // Пока просто закрываем форму.
    closeUploadForm();
  }
});
