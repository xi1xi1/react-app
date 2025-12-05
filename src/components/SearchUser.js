// src/components/SearchUser.jsx
import { AudioOutlined } from '@ant-design/icons';
import { Input, Space, Button, message } from 'antd';
import React from 'react';
import { useState } from 'react';
import { Modal } from 'antd';
import AddUser from './AddUser';
import axios from 'axios';

const { Search } = Input;
const suffix = (
  <AudioOutlined
    style={{
      fontSize: 16,
      color: '#1890ff',
    }}
  />
);

const SearchUser = ({ onSearch: onExternalSearch }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // 获取请求头配置
  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { headers: { 'token': token } } : {};
  };

  const showModal = () => {
    setOpen(true);
  };

  const handleCancel = () => {
    setOpen(false);
  };

  const handleAddSuccess = () => {
    setOpen(false);
    message.success('用户添加成功');
    // 触发外部刷新
    if (onExternalSearch) onExternalSearch('');
  };

  const onSearch = async (value) => {
    if (!value.trim()) {
      // 如果搜索值为空，触发外部刷新显示所有用户
      if (onExternalSearch) onExternalSearch('');
      return;
    }

    try {
      setLoading(true);
      
      const response = await axios.get(`http://localhost:8080/findUser?keyword=${value}`, getHeaders());
      
      if (response.data.code === 1) {
        if (onExternalSearch) onExternalSearch(value, response.data.data);
        message.success(`找到${response.data.data?.length || 0}个用户`);
      } else {
        message.error(response.data.msg || '查询失败');
      }
    } catch (error) {
      console.error('Search user error:', error);
      if (error.response && error.response.status === 401) {
        message.error('登录已过期，请重新登录');
        localStorage.removeItem('token');
        localStorage.removeItem('isLogin');
        window.location.href = '/login';
      } else {
        message.error('查询失败，请检查网络连接');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Space direction="horizontal" style={{ marginBottom: 16, width: '100%' }}>
      <Search
        placeholder="请输入用户名"
        allowClear
        enterButton="查询用户"
        size="large"
        onSearch={onSearch}
        loading={loading}
        style={{ width: 400 }}
      />
      <Button type="primary" onClick={showModal}>
        添加用户
      </Button>
      <Modal
        title="添加用户"
        open={open}
        footer={null}
        onCancel={handleCancel}
        width={600}
        destroyOnClose={true}
      >
        <AddUser onSuccess={handleAddSuccess} onCancel={handleCancel} />
      </Modal>
    </Space>
  );
};

export default SearchUser;