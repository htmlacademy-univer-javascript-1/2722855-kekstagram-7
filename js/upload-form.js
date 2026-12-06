// js/upload-form.js

import { resetEffects } from './effects.js';

// ... (начало файла без изменений)

const scaleInput = uploadForm.querySelector('.scale__control--value');
const scaleSmaller = uploadForm.querySelector('.scale__control--smaller');
const scaleBigger = uploadForm.querySelector('.scale__control--bigger');
const imgPreview = uploadForm.querySelector('.img-upload__preview img');

const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;
let currentScale = 100;

// Функция применения масштаба
const applyScale = (value) => {
  currentScale = value;
  scaleInput.value = `${currentScale}%`;
  imgPreview.style.transform = `scale(${currentScale / 100})`;
};

// Обработчики кнопок масштаба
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

// ... (код Pristine и валидации без изменений)

// Дополняем функцию закрытия формы сбросом масштаба и эффектов
const closeUploadForm = () => {
  uploadOverlay.classList.add('hidden');
  body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);

  uploadForm.reset();
  pristine.reset();
  uploadInput.value = '';

  // Сброс масштаба
  applyScale(SCALE_MAX);

  // Сброс эффектов
  resetEffects();
};

// В функции открытия формы не забываем установить начальное состояние
const openUploadForm = () => {
  uploadOverlay.classList.remove('hidden');
  body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);

  // Устанавливаем начальный масштаб при открытии (если форма была закрыта)
  applyScale(SCALE_MAX);
};

// ... (обработчик submit без изменений)
