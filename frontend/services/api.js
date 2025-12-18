import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000, // 60 seconds for image processing
  headers: {
    'Content-Type': 'application/json',
  },
});

// API Functions

export const fetchImages = async () => {
  try {
    const response = await api.get('/api/images');
    return response.data;
  } catch (error) {
    console.error('Error fetching images:', error);
    throw error;
  }
};

export const fetchLocation = async () => {
  try {
    const response = await api.get('/api/location');
    return response.data;
  } catch (error) {
    console.error('Error fetching location:', error);
    throw error;
  }
};

export const updateLocation = async (locationData) => {
  try {
    const response = await api.post('/api/location', locationData);
    return response.data;
  } catch (error) {
    console.error('Error updating location:', error);
    throw error;
  }
};

export const generateAltText = async (imageName) => {
  try {
    const response = await api.post('/api/generate-alt-text', {
      image_name: imageName,
    });
    return response.data;
  } catch (error) {
    console.error('Error generating alt-text:', error);
    throw error;
  }
};

export const generateBatchAltText = async (imageNames) => {
  try {
    const response = await api.post('/api/generate-alt-text-batch', {
      image_names: imageNames,
    });
    return response.data;
  } catch (error) {
    console.error('Error generating batch alt-text:', error);
    throw error;
  }
};

export default api;
