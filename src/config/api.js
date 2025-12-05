// API 配置
const API_BASE_URL = 'http://localhost:8080';

export default {
  BASE_URL: API_BASE_URL,
  
  // 用户相关接口
  USER: {
    ADD: `${API_BASE_URL}/addUser`,
    UPDATE: `${API_BASE_URL}/updateUser`,
    DELETE_BY_ID: `${API_BASE_URL}/deleteById`,
    DELETE_BY_NAME: `${API_BASE_URL}/deleteByName`,
    LIST: `${API_BASE_URL}/users`,
    SEARCH: `${API_BASE_URL}/findUser`,
    LOGIN: `${API_BASE_URL}/login`,
    REGISTER: `${API_BASE_URL}/register`,
  },
  
  // 题目相关接口
  QUESTION: {
    ADD: `${API_BASE_URL}/addQuestion`,
    UPDATE: `${API_BASE_URL}/updateQuestion`,
    DELETE: `${API_BASE_URL}/delQuestion`,
    LIST: `${API_BASE_URL}/questions`,
    SEARCH: `${API_BASE_URL}/findQuestion`,
    GET: `${API_BASE_URL}/getQuestion`,
  }
};