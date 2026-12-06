// js/pictures.js

import { openBigPicture } from './big-picture.js';

const pictureTemplate = document.querySelector('#picture').content.querySelector('.picture');
const picturesContainer = document.querySelector('.pictures');

// Карта для связи DOM-элемента и данных фотографии
const pictureDataMap = new WeakMap();

const createPicture = (picture) => {
  const thumbnail = pictureTemplate.cloneNode(true);

  const image = thumbnail.querySelector('.picture__img');
  image.src = picture.url;
  image.alt = picture.description;

  thumbnail.querySelector('.picture__likes').textContent = picture.likes;
  thumbnail.querySelector('.picture__comments').textContent = picture.comments.length;

  // Сохраняем данные в карту
  pictureDataMap.set(thumbnail, picture);

  return thumbnail;
};

const onPictureClick = (evt) => {
  const thumbnail = evt.target.closest('.picture');
  if (!thumbnail) {
    return;
  }

  evt.preventDefault();
  const picture = pictureDataMap.get(thumbnail);

  if (picture) {
    openBigPicture(picture);
  }
};

const renderPictures = (pictures) => {
  const fragment = document.createDocumentFragment();

  pictures.forEach((picture) => {
    fragment.appendChild(createPicture(picture));
  });

  // Очищаем контейнер перед отрисовкой (на всякий случай)
  picturesContainer.innerHTML = '';
  picturesContainer.appendChild(fragment);

  // Делегирование события клика
  picturesContainer.addEventListener('click', onPictureClick);
};

export { renderPictures };
