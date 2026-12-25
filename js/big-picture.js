import { isEscapeKey } from './util.js';

const COMMENTS_PORTION = 5;

const bigPicture = document.querySelector('.big-picture');
const bigPictureImg = bigPicture.querySelector('.big-picture__img img');
const likesCount = bigPicture.querySelector('.likes-count');
const commentsCount = bigPicture.querySelector('.comments-count');
const socialComments = bigPicture.querySelector('.social__comments');
const socialCaption = bigPicture.querySelector('.social__caption');
const shownCommentsCount = bigPicture.querySelector('.social__comment-shown-count');
const commentsLoader = bigPicture.querySelector('.comments-loader');
const closeButton = bigPicture.querySelector('.big-picture__cancel');
const body = document.body;

let currentComments = [];
let shownComments = 0;

const commentTemplate = socialComments.querySelector('.social__comment');

const createComment = ({ avatar, message, name }) => {
  const comment = commentTemplate.cloneNode(true);
  const image = comment.querySelector('.social__picture');
  image.src = avatar;
  image.alt = name;
  comment.querySelector('.social__text').textContent = message;
  return comment;
};

const renderNextComments = () => {
  const fragment = document.createDocumentFragment();
  const next = currentComments.slice(shownComments, shownComments + COMMENTS_PORTION);

  next.forEach((comment) => {
    fragment.appendChild(createComment(comment));
  });

  socialComments.appendChild(fragment);
  shownComments += next.length;

  shownCommentsCount.textContent = shownComments;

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
  document.removeEventListener('keydown', onDocumentKeydown);
};

function onDocumentKeydown(evt) {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeBigPicture();
  }
}

const openBigPicture = (picture) => {
  fillBigPicture(picture);

  bigPicture.classList.remove('hidden');
  body.classList.add('modal-open');

  document.addEventListener('keydown', onDocumentKeydown);

  closeButton.focus();
};

const onCloseButtonClick = () => closeBigPicture();
const onCommentsLoaderClick = () => renderNextComments();

closeButton.addEventListener('click', onCloseButtonClick);
commentsLoader.addEventListener('click', onCommentsLoaderClick);

export { openBigPicture };
