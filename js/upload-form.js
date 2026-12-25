import { sendPicture } from './api.js';
import { isEscapeKey } from './util.js';
import { resetEffects } from './effects.js';

const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;
const MAX_TAGS = 5;
const MAX_DESCRIPTION_LENGTH = 140;
const TAG_PATTERN = /^#[\p{L}\p{Nd}]{1,19}$/u;
const IMAGE_TYPE = /^image\/(jpeg|png|webp|gif)$/;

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

let currentScale = SCALE_MAX;

const applyScale = (value) => {
  currentScale = value;
  scaleInput.value = `${currentScale}%`;
  imgPreview.style.transform = `scale(${currentScale / SCALE_MAX})`;
};

const onScaleSmallerClick = () => {
  if (currentScale > SCALE_MIN) {
    applyScale(currentScale - SCALE_STEP);
  }
};

const onScaleBiggerClick = () => {
  if (currentScale < SCALE_MAX) {
    applyScale(currentScale + SCALE_STEP);
  }
};

// --- ВАЛИДАЦИЯ ---

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

const parseTags = (value) => value.trim().toLowerCase().split(/\s+/).filter(Boolean);
pristine.addValidator(hashtagsInput, (value) => parseTags(value).every((tag) => TAG_PATTERN.test(tag)),
  'После # укажите от 1 до 19 букв или цифр. Разделяйте теги пробелами.');
pristine.addValidator(hashtagsInput, (value) => parseTags(value).length <= MAX_TAGS, 'Можно добавить до пяти хэштегов.');
pristine.addValidator(hashtagsInput, (value) => {
  const tags = parseTags(value);
  return new Set(tags).size === tags.length;
}, 'Хэштеги не должны повторяться.');
pristine.addValidator(descriptionInput, (value) => value.length <= MAX_DESCRIPTION_LENGTH, 'Комментарий не может быть длиннее 140 символов.');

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
  if (isEscapeKey(evt) && document.activeElement !== hashtagsInput && document.activeElement !== descriptionInput) {
    closeUploadForm();
  }
}

const showMessage = (type) => {
  // Пока видна ошибка, Escape обрабатывает только окно сообщения.
  document.removeEventListener('keydown', onDocumentKeydown);
  const message = document.querySelector(`#${type}`).content.firstElementChild.cloneNode(true);
  const button = message.querySelector('button');
  const closeMessage = () => {
    message.remove();
    document.removeEventListener('keydown', onMessageKeydown);
    if (type === 'error') {
      document.addEventListener('keydown', onDocumentKeydown);
      submit.focus();
    } else {
      body.classList.remove('modal-open');
      uploadInput.focus();
    }
  };

  function onMessageKeydown(evt) {
    if (isEscapeKey(evt)) {
      evt.preventDefault();
      closeMessage();
    }
  }

  const onMessageButtonClick = () => closeMessage();
  button.addEventListener('click', onMessageButtonClick);
  const onMessageClick = (evt) => {
    if (evt.target === message) {
      closeMessage();
    }
  };
  message.addEventListener('click', onMessageClick);
  document.addEventListener('keydown', onMessageKeydown);
  body.append(message);
  body.classList.add('modal-open');
  button.focus();
};

const onUploadInputChange = () => {
  const file = uploadInput.files[0];
  if (!file) {
    return;
  }
  if (!IMAGE_TYPE.test(file.type)) {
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
};

const onUploadCancelClick = () => closeUploadForm();

const onUploadFormSubmit = async (evt) => {
  evt.preventDefault();
  if (submit.disabled || !pristine.validate()) {
    return;
  }
  submit.disabled = true;
  controller = new AbortController();
  const { signal } = controller;
  try {
    await sendPicture(new FormData(uploadForm), signal);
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
};

scaleSmaller.addEventListener('click', onScaleSmallerClick);
scaleBigger.addEventListener('click', onScaleBiggerClick);
uploadInput.addEventListener('change', onUploadInputChange);
uploadForm.addEventListener('submit', onUploadFormSubmit);
uploadCancel.addEventListener('click', onUploadCancelClick);
