// src/Login.js
import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFinish = async (values) => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8080/login', values);
      const result = response.data;
      if (result.code === 1) {
        // 保存token到localStorage
        localStorage.setItem('token', result.data);
        localStorage.setItem('isLogin', 'true');
        
        message.success('登录成功');
        onLogin();
        navigate('/admin', { replace: true }); // 注意路径小写
      } else {
        message.error('登录失败: ' + (result.msg || '未知错误'));
      }
    } catch (error) {
      message.error('网络错误: ' + error.message);
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 300, margin: '100px auto' }}>
      <h1 style={{ color: 'black', textAlign: 'center' }}>Quiz管理系统登录</h1>
      <Form onFinish={handleFinish}>
        <Form.Item
          name="username"
          rules={[{ required: true, message: '请输入用户名' }]}
        >
          <Input placeholder="用户名" />
        </Form.Item>
        <Form.Item
          name="password"
          rules={[{ required: true, message: '请输入密码' }]}
        >
          <Input.Password placeholder="密码" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            登录
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};
export default Login;