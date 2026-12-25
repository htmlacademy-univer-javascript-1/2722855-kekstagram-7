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

const effectLevelSlider = document.querySelector('.effect-level__slider');
const effectLevelInput = document.querySelector('.effect-level__value');
const effectLevelContainer = document.querySelector('.img-upload__effect-level');
const imgPreview = document.querySelector('.img-upload__preview img');
const effectsRadios = document.querySelectorAll('.effects__radio');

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
    imgPreview.style.filter = '';
    effectLevelInput.value = ''; // Сбрасываем значение
    return;
  }

  imgPreview.style.filter = `${effect.filter}(${value}${effect.unit})`;
  effectLevelInput.value = value;
};

const setEffect = (name) => {
  currentEffect = name;
  const { min, max, step } = EFFECTS[name];
  effectLevelContainer.classList.toggle('hidden', name === 'none');
  effectLevelSlider.noUiSlider.updateOptions({
    range: { min, max },
    step,
    start: max,
  });
};

const onEffectChange = (evt) => setEffect(evt.target.value);
const onSliderUpdate = ([value]) => updateEffect(value);

effectsRadios.forEach((radio) => {
  radio.addEventListener('change', onEffectChange);
});
effectLevelSlider.noUiSlider.on('update', onSliderUpdate);

const resetEffects = () => {
  document.querySelector('#effect-none').checked = true;
  setEffect('none');
};

export { resetEffects };
