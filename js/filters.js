const ACTIVE_CLASS = 'img-filters__button--active';
const FILTER_DELAY = 500;
const RANDOM_COUNT = 10;

const filters = document.querySelector('.img-filters');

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

const initFilters = (pictures, renderPictures) => {
  let timer;
  filters.classList.remove('img-filters--inactive');
  const onFilterClick = (evt) => {
    const button = evt.target.closest('.img-filters__button');
    if (!button) {
      return;
    }
    filters.querySelector(`.${ACTIVE_CLASS}`).classList.remove(ACTIVE_CLASS);
    button.classList.add(ACTIVE_CLASS);
    clearTimeout(timer);
    timer = setTimeout(() => renderPictures(selectPictures(pictures, button.id)), FILTER_DELAY);
  };
  filters.addEventListener('click', onFilterClick);
};

export { initFilters };
