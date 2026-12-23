import { renderPictures } from './pictures.js';
import './upload-form.js';

const filters = document.querySelector('.img-filters');
const activeClass = 'img-filters__button--active';
const FILTER_DELAY = 500;
const RANDOM_COUNT = 10;

const selectPictures = (pictures, filter) => {
  const copy = pictures.slice();
  if (filter === 'filter-discussed') {
    return copy.sort((a, b) => b.comments.length - a.comments.length);
  }
  if (filter === 'filter-random') {
    const count = Math.min(copy.length, RANDOM_COUNT);
    for (let i = 0; i < count; i++) {
      const index = i + Math.floor(Math.random() * (copy.length - i));
      [copy[i], copy[index]] = [copy[index], copy[i]];
    }
    return copy.slice(0, count);
  }
  return pictures;
};

const initFilters = (pictures) => {
  let timer;
  filters.classList.remove('img-filters--inactive');
  filters.addEventListener('click', (evt) => {
    const button = evt.target.closest('.img-filters__button');
    if (!button) {
      return;
    }
    filters.querySelector(`.${activeClass}`).classList.remove(activeClass);
    button.classList.add(activeClass);
    clearTimeout(timer);
    timer = setTimeout(() => renderPictures(selectPictures(pictures, button.id)), FILTER_DELAY);
  });
};

const loadPictures = async () => {
  try {
    const response = await fetch('https://29.javascript.htmlacademy.pro/kekstagram/data');
    if (!response.ok) {
      throw new Error();
    }
    const pictures = await response.json();
    renderPictures(pictures);
    initFilters(pictures);
  } catch (error) {
    const retry = document.createElement('button');
    retry.className = 'data-error';
    retry.textContent = 'Не удалось загрузить фотографии. Повторить загрузку';
    retry.addEventListener('click', () => {
      retry.remove();
      loadPictures();
    });
    filters.after(retry);
  }
};

loadPictures();
