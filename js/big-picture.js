// js/big-picture.js

const bigPicture = document.querySelector('.big-picture');
const bigPictureImg = bigPicture.querySelector('.big-picture__img img');
const likesCount = bigPicture.querySelector('.likes-count');
const commentsCount = bigPicture.querySelector('.comments-count');
const socialComments = bigPicture.querySelector('.social__comments');
const socialCaption = bigPicture.querySelector('.social__caption');
const commentCountBlock = bigPicture.querySelector('.social__comment-count');
const shownCommentsCount = bigPicture.querySelector('.social__comment-shown-count');
const totalCommentsCount = bigPicture.querySelector('.social__comment-total-count');
const commentsLoader = bigPicture.querySelector('.comments-loader');
const closeButton = bigPicture.querySelector('.big-picture__cancel');
const body = document.body;

const COMMENTS_PORTION = 5;

let currentComments = [];
let shownComments = 0;

const COMMENT_TEMPLATE = `
  <li class="social__comment">
    <img
        class="social__picture"
        src="{{avatar}}"
        alt="{{name}}"
        width="35" height="35">
    <p class="social__text">{{message}}</p>
  </li>
`;

const createComment = ({ avatar, message, name }) => {
  const template = document.createElement('template');
  template.innerHTML = COMMENT_TEMPLATE
    .replace('{{avatar}}', avatar)
    .replace('{{name}}', name)
    .replace('{{message}}', message)
    .trim();

  return template.content.firstElementChild;
};

const updateShownCount = () => {
  if (shownCommentsCount) {
    shownCommentsCount.textContent = shownComments;
  }
  if (totalCommentsCount) {
    totalCommentsCount.textContent = currentComments.length;
  }
};

const renderNextComments = () => {
  const fragment = document.createDocumentFragment();
  const next = currentComments.slice(shownComments, shownComments + COMMENTS_PORTION);

  next.forEach((comment) => {
    fragment.appendChild(createComment(comment));
  });

  socialComments.appendChild(fragment);
  shownComments += next.length;

  updateShownCount();

  // Если показали всё — прячем кнопку «Загрузить ещё»
  if (shownComments >= currentComments.length) {
    commentsLoader.classList.add('hidden');
  }
};

const initComments = (comments) => {
  currentComments = comments;
  shownComments = 0;
  socialComments.innerHTML = '';
  commentsLoader.classList.remove('hidden');
  renderNextComments();
};

const fillBigPicture = (picture) => {
  bigPictureImg.src = picture.url;
  bigPictureImg.alt = picture.description;
  likesCount.textContent = picture.likes;
  commentsCount.textContent = picture.comments.length;
  socialCaption.textContent = picture.description;

  initComments(picture.comments);
};

const closeBigPicture = () => {
  bigPicture.classList.add('hidden');
  body.classList.remove('modal-open');
  document.removeEventListener('keydown', onEscapeKeyDown);
  commentsLoader.removeEventListener('click', renderNextComments);
};

function onEscapeKeyDown(evt) {
  if (evt.key === 'Escape') {
    evt.preventDefault();
    closeBigPicture();
  }
}

const openBigPicture = (picture) => {
  fillBigPicture(picture);

  // Показываем счётчик и кнопку загрузки
  commentCountBlock.classList.remove('hidden');
  commentsLoader.classList.remove('hidden');

  bigPicture.classList.remove('hidden');
  body.classList.add('modal-open');

  document.addEventListener('keydown', onEscapeKeyDown);

  // Чтобы избежать дублирования обработчиков при повторном открытии
  closeButton.removeEventListener('click', closeBigPicture);
  closeButton.addEventListener('click', closeBigPicture);

  commentsLoader.removeEventListener('click', renderNextComments);
  commentsLoader.addEventListener('click', renderNextComments);
};

export { openBigPicture };
