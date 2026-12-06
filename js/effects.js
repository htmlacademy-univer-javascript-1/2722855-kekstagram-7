// js/effects.js

const effectLevelSlider = document.querySelector('.effect-level__slider');
const effectLevelInput = document.querySelector('.effect-level__value');
const effectLevelContainer = document.querySelector('.img-upload__effect-level');
const imgPreview = document.querySelector('.img-upload__preview img');
const effectsRadios = document.querySelectorAll('.effects__radio');

// Настройки для каждого эффекта
const EFFECTS = {
  none: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'none',
    unit: '',
  },
  chrome: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'grayscale',
    unit: '',
  },
  sepia: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'sepia',
    unit: '',
  },
  marvin: {
    min: 0,
    max: 100,
    step: 1,
    filter: 'invert',
    unit: '%',
  },
  phobos: {
    min: 0,
    max: 3,
    step: 0.1,
    filter: 'blur',
    unit: 'px',
  },
  heat: {
    min: 1,
    max: 3,
    step: 0.1,
    filter: 'brightness',
    unit: '',
  },
};

let currentEffect = 'none';

// Инициализация слайдера
noUiSlider.create(effectLevelSlider, {
  range: {
    min: 0,
    max: 1,
  },
  start: 1,
  step: 0.1,
  connect: 'lower',
  format: {
    to: (value) => (Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1)),
    from: (value) => parseFloat(value),
  },
});

// Функция обновления фильтра на изображении
const updateEffect = (value) => {
  const effect = EFFECTS[currentEffect];

  if (currentEffect === 'none') {
    imgPreview.style.filter = 'none';
    effectLevelInput.value = ''; // Сбрасываем значение
    return;
  }

  imgPreview.style.filter = `${effect.filter}(${value}${effect.unit})`;
  effectLevelInput.value = value;
};

// Обработчик переключения эффектов
effectsRadios.forEach((radio) => {
  radio.addEventListener('change', (evt) => {
    currentEffect = evt.target.value;
    const effect = EFFECTS[currentEffect];

    // Скрываем слайдер для "Оригинала"
    if (currentEffect === 'none') {
      effectLevelContainer.classList.add('hidden');
    } else {
      effectLevelContainer.classList.remove('hidden');
    }

    // Обновляем настройки слайдера
    effectLevelSlider.noUiSlider.updateOptions({
      range: {
        min: effect.min,
        max: effect.max,
      },
      step: effect.step,
      start: effect.max, // Сбрасываем на начальное (максимальное) значение
    });

    // Применяем эффект с начальным значением
    updateEffect(effect.max);
  });
});

// Обработчик движения слайдера
effectLevelSlider.noUiSlider.on('update', (values) => {
  updateEffect(values[0]);
});

// Функция для сброса эффектов при закрытии формы
const resetEffects = () => {
  currentEffect = 'none';
  document.querySelector('#effect-none').checked = true;
  effectLevelContainer.classList.add('hidden');
  effectLevelSlider.noUiSlider.updateOptions({
    range: {
      min: EFFECTS.none.min,
      max: EFFECTS.none.max,
    },
    step: EFFECTS.none.step,
    start: EFFECTS.none.max,
  });
  imgPreview.style.filter = 'none';
  effectLevelInput.value = '';
};

export { resetEffects };
