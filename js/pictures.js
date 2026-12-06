// js/thumbnail.js

const pictureTemplate = document.querySelector('#picture').content.querySelector('.picture');
const picturesContainer = document.querySelector('.pictures');

/**
 * Создаёт DOM-элемент миниатюры на основе данных фотографии.
 * @param {Object} picture — объект с данными фотографии
 * @returns {HTMLElement}
 */
const createThumbnail = (picture) => {
  const thumbnail = pictureTemplate.cloneNode(true);

  const image = thumbnail.querySelector('.picture__img');
  image.src = picture.url;
  image.alt = picture.description;

  thumbnail.querySelector('.picture__likes').textContent = picture.likes;
  thumbnail.querySelector('.picture__comments').textContent = picture.comments.length;

  return thumbnail;
};

/**
 * Отрисовывает все миниатюры в контейнере .pictures.
 * @param {Array<Object>} pictures — массив данных фотографий
 */
const renderThumbnails = (pictures) => {
  const fragment = document.createDocumentFragment();

  pictures.forEach((picture) => {
    fragment.appendChild(createThumbnail(picture));
  });

  picturesContainer.appendChild(fragment);
};

export { renderThumbnails };
