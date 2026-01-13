import axios from 'axios';

const API_URL = 'tugestion.onrender.com'; 

export const loginUser = (email, password) => {
  return axios.post(`https://${API_URL}/admin/login`, { email, password });
};
