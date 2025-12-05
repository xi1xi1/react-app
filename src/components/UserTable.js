// src/components/UserTable.jsx
import { Space, Table, Button, Modal, Form, Input, message, Popconfirm } from 'antd';
import React from 'react';
import axios from 'axios';
import { useState, useEffect } from 'react';

const UserTable = ({ searchData, onRefresh }) => {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 5,
    total: 0,
    showSizeChanger: true,
    pageSizeOptions: ['5', '10', '20'],
    position: ['bottomRight'],
  });
  const [loading, setLoading] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm] = Form.useForm();

  // 获取请求头配置
  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { headers: { 'token': token } } : {};
  };

  // 获取用户数据
  const fetchData = (page = 1, pageSize = 5, keyword = '') => {
    setLoading(true);
    let url = `http://localhost:8080/users?page=${page}&pageSize=${pageSize}`;
    
    if (keyword) {
      url = `http://localhost:8080/findUser?keyword=${keyword}`;
    }

    axios
      .get(url, getHeaders())
      .then((response) => {
        const res = response.data;
        if (res.code === 1) {
          let userData = [];
          let total = 0;

          if (keyword) {
            // 搜索返回的数据结构
            userData = res.data || [];
            total = userData.length;
          } else {
            // 分页返回的数据结构
            userData = res.data?.rows || [];
            total = res.data?.total || 0;
          }

          setData(userData.map((item) => ({
            key: item.id,
            id: item.id,
            userName: item.userName,
            userRole: item.userRole,
            createTime: item.createTime,
            updateTime: item.updateTime,
          })));

          setPagination((prev) => ({
            ...prev,
            current: page,
            pageSize: pageSize,
            total: total,
          }));
        } else {
          message.error(res.msg || '获取数据失败');
        }
      })
      .catch((error) => {
        console.error("Error fetching users:", error);
        if (error.response && error.response.status === 401) {
          message.error('登录已过期，请重新登录');
          localStorage.removeItem('token');
          localStorage.removeItem('isLogin');
          window.location.href = '/login';
        } else {
          message.error('获取数据失败，请检查网络连接');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // 删除用户
  const handleDelete = async (id, username) => {
    try {
      const response = await axios.get(`http://localhost:8080/deleteById?id=${id}`, getHeaders());
      if (response.data.code === 1) {
        message.success('删除成功');
        fetchData(pagination.current, pagination.pageSize);
        if (onRefresh) onRefresh();
      } else {
        message.error(response.data.msg || '删除失败');
      }
    } catch (error) {
      console.error('Delete user error:', error);
      if (error.response && error.response.status === 401) {
        message.error('登录已过期，请重新登录');
        localStorage.removeItem('token');
        localStorage.removeItem('isLogin');
        window.location.href = '/login';
      } else {
        message.error('删除失败，请检查网络连接');
      }
    }
  };

  // 编辑用户
  const handleEdit = (record) => {
    setEditingUser(record);
    editForm.setFieldsValue({
      username: record.userName,
      password: '',
    });
    setEditModalVisible(true);
  };

  const handleEditSubmit = async (values) => {
    try {
      const response = await axios.post('http://localhost:8080/updateUser', 
        {
          id: editingUser.id,
          username: values.username,
          password: values.password,
        },
        getHeaders()
      );

      if (response.data.code === 1) {
        message.success('更新成功');
        setEditModalVisible(false);
        fetchData(pagination.current, pagination.pageSize);
        if (onRefresh) onRefresh();
      } else {
        message.error(response.data.msg || '更新失败');
      }
    } catch (error) {
      console.error('Update user error:', error);
      if (error.response && error.response.status === 401) {
        message.error('登录已过期，请重新登录');
        localStorage.removeItem('token');
        localStorage.removeItem('isLogin');
        window.location.href = '/login';
      } else {
        message.error('更新失败，请检查网络连接');
      }
    }
  };

  const handleTableChange = (pag, filters, sorter) => {
    fetchData(pag.current, pag.pageSize);
  };

  useEffect(() => {
    if (searchData) {
      if (typeof searchData === 'string') {
        // 如果是搜索关键字
        fetchData(1, pagination.pageSize, searchData);
      } else if (Array.isArray(searchData)) {
        // 如果直接传了搜索结果数据
        setData(searchData.map((item) => ({
          key: item.id,
          id: item.id,
          userName: item.userName,
          userRole: item.userRole,
          createTime: item.createTime,
          updateTime: item.updateTime,
        })));
        setPagination((prev) => ({
          ...prev,
          current: 1,
          total: searchData.length,
        }));
      }
    } else {
      // 显示所有用户
      fetchData(pagination.current, pagination.pageSize);
    }
  }, [searchData]);

  const columns = [
    {
      title: '序号',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      align: 'center',
    },
    {
      title: '用户名',
      dataIndex: 'userName',
      key: 'userName',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: '用户角色',
      dataIndex: 'userRole',
      key: 'userRole',
      render: (role) => (
        <span style={{ color: role === 1 ? '#1890ff' : '#52c41a' }}>
          {role === 1 ? '管理员' : '普通用户'}
        </span>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (text) => text ? new Date(text).toLocaleString() : '-',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      key: 'updateTime',
      render: (text) => text ? new Date(text).toLocaleString() : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button 
            type="link" 
            size="small" 
            onClick={() => handleEdit(record)}
            style={{ padding: 0 }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description={`确定要删除用户 "${record.userName}" 吗？`}
            onConfirm={() => handleDelete(record.id, record.userName)}
            okText="确定"
            cancelText="取消"
            okType="danger"
          >
            <Button 
              type="link" 
              size="small" 
              danger
              style={{ padding: 0 }}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={data}
        pagination={{
          ...pagination,
          showTotal: (total, range) => `${range[0]}-${range[1]} / 共 ${total} 条`,
          showSizeChanger: true,
          showQuickJumper: true,
        }}
        loading={loading}
        onChange={handleTableChange}
        rowKey="id"
        bordered
        size="middle"
        scroll={{ x: 'max-content' }}
        style={{ marginTop: 16 }}
      />
      
      {/* 编辑用户模态框 */}
      <Modal
        title="编辑用户"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          editForm.resetFields();
        }}
        footer={null}
        destroyOnClose={true}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[
              { required: true, message: '请输入用户名!' },
              { pattern: /^[a-zA-Z0-9]+$/, message: '用户名只能包含字母和数字!' }
            ]}
          >
            <Input placeholder="请输入用户名" />
          </Form.Item>
          
          <Form.Item
            name="password"
            label="密码"
            rules={[
              { required: true, message: '请输入密码!' },
              { min: 6, message: '密码至少6位!' }
            ]}
          >
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
              <Button onClick={() => {
                setEditModalVisible(false);
                editForm.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default UserTable;