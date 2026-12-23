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

const parseTags = (value) => value.trim().toLowerCase().split(/\s+/).filter(Boolean);
const tagPattern = /^#[\p{L}\p{Nd}]{1,19}$/u;
pristine.addValidator(hashtagsInput, (value) => parseTags(value).every((tag) => tagPattern.test(tag)),
  'После # укажите от 1 до 19 букв или цифр. Разделяйте теги пробелами.');
pristine.addValidator(hashtagsInput, (value) => parseTags(value).length <= 5, 'Можно добавить до пяти хэштегов.');
pristine.addValidator(hashtagsInput, (value) => {
  const tags = parseTags(value);
  return new Set(tags).size === tags.length;
}, 'Хэштеги не должны повторяться.');
pristine.addValidator(descriptionInput, (value) => value.length <= 140, 'Комментарий не может быть длиннее 140 символов.');

const submit = uploadForm.querySelector('.img-upload__submit');
const previews = uploadForm.querySelectorAll('.effects__preview');
let imageUrl;
let controller;

const closeUploadForm = () => {
  if (controller) {
    controller.abort();
    controller = null;
  }
  submit.disabled = false;
  uploadOverlay.classList.add('hidden');
  body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  uploadForm.reset();
  pristine.reset();
  applyScale(SCALE_MAX);
  resetEffects();
  previews.forEach((preview) => {
    preview.style.backgroundImage = '';
  });
  imgPreview.src = 'img/upload-default-image.jpg';
  URL.revokeObjectURL(imageUrl);
  uploadInput.focus();
};

function onDocumentKeydown(evt) {
  if (evt.key === 'Escape' && evt.target !== hashtagsInput && evt.target !== descriptionInput) {
    closeUploadForm();
  }
}

const showMessage = (type) => {
  const message = document.querySelector(`#${type}`).content.firstElementChild.cloneNode(true);
  const button = message.querySelector('button');
  const closeMessage = () => {
    message.remove();
    document.removeEventListener('keydown', onMessageKeydown, true);
    if (type === 'error') {
      submit.focus();
    } else {
      body.classList.remove('modal-open');
      uploadInput.focus();
    }
  };

  function onMessageKeydown(evt) {
    if (evt.key === 'Escape') {
      evt.stopPropagation();
      closeMessage();
    }
  }

  button.addEventListener('click', closeMessage);
  message.addEventListener('click', (evt) => {
    if (evt.target === message) {
      closeMessage();
    }
  });
  document.addEventListener('keydown', onMessageKeydown, true);
  body.append(message);
  body.classList.add('modal-open');
  button.focus();
};

uploadInput.addEventListener('change', () => {
  const file = uploadInput.files[0];
  if (!file) {
    return;
  }
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
    uploadInput.value = '';
    uploadInput.setCustomValidity('Выберите изображение JPEG, PNG, WebP или GIF.');
    uploadInput.reportValidity();
    uploadInput.setCustomValidity('');
    return;
  }
  imageUrl = URL.createObjectURL(file);
  imgPreview.src = imageUrl;
  previews.forEach((preview) => {
    preview.style.backgroundImage = `url("${imageUrl}")`;
  });
  applyScale(SCALE_MAX);
  resetEffects();
  uploadOverlay.classList.remove('hidden');
  body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
  uploadCancel.focus();
});

uploadCancel.addEventListener('click', closeUploadForm);

uploadForm.addEventListener('submit', async (evt) => {
  evt.preventDefault();
  if (submit.disabled || !pristine.validate()) {
    return;
  }
  submit.disabled = true;
  controller = new AbortController();
  const { signal } = controller;
  try {
    const response = await fetch(uploadForm.action, {
      method: 'POST',
      body: new FormData(uploadForm),
      signal,
    });
    if (!response.ok) {
      throw new Error();
    }
  } catch (error) {
    if (!signal.aborted) {
      controller = null;
      submit.disabled = false;
      showMessage('error');
    }
    return;
  }
  controller = null;
  closeUploadForm();
  showMessage('success');
});
