// src/Admin.js 完整修改版本
import { Layout, Menu, Button, Modal, message } from 'antd';
import { UserOutlined, VideoCameraOutlined, LogoutOutlined } from '@ant-design/icons';
import React from 'react';
import SearchUser from './components/SearchUser';
import UserTable from './components/UserTable';
import SearchQuestion from './components/SearchQuestion';
import QuestionTable from './components/QuestionTable';
import { useState, useCallback } from 'react';

const { Header, Footer, Sider, Content } = Layout;

const Admin = () => {
  const [selectedKey, setSelectedKey] = useState('1');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // 题目管理相关的状态
  const [questionSearchKeyword, setQuestionSearchKeyword] = useState('');
  const [questionSearchResults, setQuestionSearchResults] = useState(null);
  const [questionRefreshTrigger, setQuestionRefreshTrigger] = useState(0);

  const handleLogout = () => {
    Modal.confirm({
      title: '确认退出登录',
      content: '确定要退出当前账号吗？',
      okText: '确定',
      cancelText: '取消',
      okType: 'danger',
      onOk() {
        performLogout();
      },
      onCancel() {
        console.log('用户取消了退出');
      },
    });
  };

  const performLogout = () => {
    try {
      // 1. 清除所有本地存储
      localStorage.clear();
      sessionStorage.clear();
      
      // 2. 清除所有cookie（如果有的话）
      document.cookie.split(";").forEach(c => {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      
      // 3. 显示成功消息
      message.success('已成功退出登录');
      
      // 4. 直接强制刷新整个页面并跳转到登录页
      setTimeout(() => {
        window.location.href = '/login';
        window.location.reload();
      }, 300);
      
    } catch (error) {
      console.error('Logout error:', error);
      // 即使出错也强制跳转
      window.location.href = '/login';
    }
  };

  // 用户管理搜索处理
  const handleUserSearch = useCallback((keyword, results) => {
    setSearchKeyword(keyword);
    if (results) {
      setSearchResults(results);
    } else {
      setSearchResults(null);
    }
  }, []);

  const handleUserRefresh = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
    setSearchKeyword('');
    setSearchResults(null);
  }, []);

  // 题目管理搜索处理
  const handleQuestionSearch = useCallback((keyword, results) => {
    setQuestionSearchKeyword(keyword);
    if (results) {
      setQuestionSearchResults(results);
    } else {
      setQuestionSearchResults(null);
    }
  }, []);

  const handleQuestionRefresh = useCallback(() => {
    setQuestionRefreshTrigger(prev => prev + 1);
    setQuestionSearchKeyword('');
    setQuestionSearchResults(null);
  }, []);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: '#001529', 
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h1 style={{ 
          color: '#ffffff', 
          margin: 0, 
          fontSize: '20px',
          fontWeight: 'bold'
        }}>
          Quiz管理系统
        </h1>
        <Button 
          type="link" 
          icon={<LogoutOutlined />} 
          onClick={handleLogout}
          style={{ 
            color: '#fff',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          退出登录
        </Button>
      </Header>
      <Layout>
        <Sider 
          width={200} 
          style={{ 
            background: '#001529',
            overflow: 'auto',
            height: 'calc(100vh - 64px - 70px)',
            position: 'fixed',
            left: 0,
            top: 64,
            bottom: 70
          }}
        >
          <Menu
            theme="dark"
            mode="inline"
            defaultSelectedKeys={['1']}
            selectedKeys={[selectedKey]}
            onClick={({ key }) => {
              setSelectedKey(key);
              if (key === '1') {
                handleUserRefresh();
              } else if (key === '2') {
                handleQuestionRefresh();
              }
            }}
            items={[
              { 
                key: '1', 
                icon: <UserOutlined />, 
                label: '用户管理',
                style: { margin: '8px 0' }
              },
              { 
                key: '2', 
                icon: <VideoCameraOutlined />, 
                label: '题目管理',
                style: { margin: '8px 0' }
              }
            ]}
            style={{ 
              height: '100%', 
              borderRight: 0,
              padding: '8px 0'
            }}
          />
        </Sider>
        <Content style={{ 
          marginLeft: 200,
          padding: '24px',
          background: '#f0f2f5',
          minHeight: 'calc(100vh - 64px - 70px)'
        }}>
          <div style={{ 
            background: '#fff', 
            padding: 24, 
            borderRadius: 8,
            minHeight: 'calc(100vh - 64px - 70px - 48px)'
          }}>
            {selectedKey === '1' && (
              <>
                <SearchUser 
                  onSearch={handleUserSearch}
                />
                <UserTable 
                  key={refreshTrigger}
                  searchData={searchResults || searchKeyword}
                  onRefresh={handleUserRefresh}
                />
              </>
            )}
            {selectedKey === '2' && (
              <>
                <SearchQuestion 
                  onSearch={handleQuestionSearch}
                />
                <QuestionTable 
                  key={questionRefreshTrigger}
                  searchData={questionSearchResults || questionSearchKeyword}
                  onRefresh={handleQuestionRefresh}
                />
              </>
            )}
          </div>
        </Content>
      </Layout>
      <Footer style={{ 
        textAlign: 'center', 
        padding: '16px 50px',
        background: '#f0f2f5',
        borderTop: '1px solid #e8e8e8'
      }}>
        Quiz管理系统 ©2025 Created by tfzhang
      </Footer>
    </Layout>
  );
};

export default Admin;