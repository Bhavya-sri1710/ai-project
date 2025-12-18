import axios from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const detectPhishing = async (url) => {
  try {
    const response = await api.post('/detect', { url });
    return response.data;
  } catch (error) {
    console.error('Error detecting phishing:', error);
    throw error;
  }
};
