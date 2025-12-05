// src/App.js 修复版本
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Admin from './Admin';

const App = () => {
  // 直接从localStorage读取登录状态，不维护本地状态
  const [isLogin, setIsLogin] = useState(() => {
    const token = localStorage.getItem('token');
    const isLoginFlag = localStorage.getItem('isLogin');
    return !!(token && isLoginFlag === 'true');
  });

  // 监听storage变化
  useEffect(() => {
    const handleStorageChange = () => {
      const token = localStorage.getItem('token');
      const isLoginFlag = localStorage.getItem('isLogin');
      setIsLogin(!!(token && isLoginFlag === 'true'));
    };

    // 添加storage事件监听
    window.addEventListener('storage', handleStorageChange);
    
    // 定期检查（处理同一个标签页的情况）
    const interval = setInterval(handleStorageChange, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleLoginSuccess = () => {
    setIsLogin(true);
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={
            isLogin ? <Navigate to="/admin" replace /> : 
            <Login onLogin={handleLoginSuccess} />
          }
        />
        <Route
          path="/admin"
          element={
            isLogin ? <Admin /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/"
          element={
            <Navigate to={isLogin ? "/admin" : "/login"} replace />
          }
        />
        <Route path="*" element={<Navigate to={isLogin ? "/admin" : "/login"} replace />} />
      </Routes>
    </Router>
  );
};

export default App;