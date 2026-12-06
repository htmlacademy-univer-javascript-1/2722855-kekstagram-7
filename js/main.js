// main.js
import { generatePhotos } from './data.js';
import { renderPictures } from './pictures.js';
import { pictures } from './data.js';
import './upload-form.js';
const photos = generatePhotos(25);

// или просто присваиваем в глобальный объект window, чтобы посмотреть
window.photos = photos;

// Вызов отрисовки
renderPictures(pictures);
