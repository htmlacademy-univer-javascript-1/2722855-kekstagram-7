import { getPictures } from './api.js';
import { initFilters } from './filters.js';
import { renderPictures } from './pictures.js';

const initGallery = async () => {
  let pictures;
  try {
    pictures = await getPictures();
  } catch (error) {
    const retry = document.createElement('button');
    retry.className = 'data-error';
    retry.textContent = 'Не удалось загрузить фотографии. Повторить загрузку';
    const onRetryClick = () => {
      retry.remove();
      initGallery();
    };
    retry.addEventListener('click', onRetryClick);
    document.querySelector('.img-filters').after(retry);
    return;
  }
  renderPictures(pictures);
  initFilters(pictures, renderPictures);
};

export { initGallery };
