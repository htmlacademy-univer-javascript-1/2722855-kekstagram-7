const API_URL = 'https://29.javascript.htmlacademy.pro/kekstagram';

const request = async (path, options) => {
  const response = await fetch(API_URL + path, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response;
};

const getPictures = async () => {
  const response = await request('/data');
  return response.json();
};

const sendPicture = (body, signal) => request('', { method: 'POST', body, signal });

export { getPictures, sendPicture };
