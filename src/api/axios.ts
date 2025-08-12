
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://localhost:7054/api',
  withCredentials: true,
});

export default api;
