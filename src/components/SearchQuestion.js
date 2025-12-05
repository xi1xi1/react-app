// src/components/SearchQuestion.jsx
import { Input, Space, Button, message } from 'antd';
import React from 'react';
import { useState } from 'react';
import axios from '../utils/axiosConfig';

const { Search } = Input;

const SearchQuestion = ({ onSearch: onExternalSearch }) => {
  const [loading, setLoading] = useState(false);

  const onSearch = async (value) => {
    if (!value.trim()) {
      // 如果搜索值为空，触发外部刷新显示所有题目
      if (onExternalSearch) onExternalSearch('');
      return;
    }

    try {
      setLoading(true);
      
      const response = await axios.get(`/findQuestion?keyword=${value}`);
      
      if (response.data.code === 1) {
        if (onExternalSearch) onExternalSearch(value, response.data.data);
        message.success(`找到${response.data.data?.length || 0}个题目`);
      } else {
        message.error(response.data.msg || '查询失败');
      }
    } catch (error) {
      console.error('Search question error:', error);
      message.error('查询失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Space style={{ marginBottom: 16, width: '100%' }} size="middle">
      <Search
        placeholder="请输入题目关键词"
        allowClear
        enterButton="查询题目"
        size="large"
        onSearch={onSearch}
        loading={loading}
        style={{ width: 400 }}
      />
    </Space>
  );
};

export default SearchQuestion;