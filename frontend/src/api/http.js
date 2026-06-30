import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    let friendlyMessage = 'Não foi possível concluir a operação. Tente novamente.';

    if (!status) {
      friendlyMessage = 'Não foi possível conectar ao servidor.';
    } else if (status === 401) {
      friendlyMessage = 'Sessão expirada ou credenciais inválidas.';
    } else if (status === 403) {
      friendlyMessage = 'Você não possui permissão para esta ação.';
    } else if (status === 404) {
      friendlyMessage = 'Registro não encontrado.';
    } else if (status === 422) {
      friendlyMessage = 'Confira os campos obrigatórios e tente novamente.';
    } else if (status >= 500) {
      friendlyMessage = 'Ocorreu uma instabilidade no servidor.';
    }

    error.friendlyMessage = friendlyMessage;

    return Promise.reject(error);
  }
);
