import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

export const registerPerson = async (name, images) => {
  const formData = new FormData();
  formData.append('name', name);
  images.forEach((image, index) => {
    formData.append('images', image, `image_${index}.jpg`);
  });

  return api.post('/register', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const trainModel = async () => {
  return api.post('/train');
};

export const recognizeFace = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  return api.post('/recognize', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export default api;
