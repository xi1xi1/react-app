// src/components/AddUser.jsx
import { Form, Input, Button, Select, message } from 'antd';
import React from 'react';
import axios from 'axios';

const { Option } = Select;

const formItemLayout = {
  labelCol: { xs: { span: 24 }, sm: { span: 8 } },
  wrapperCol: { xs: { span: 24 }, sm: { span: 16 } },
};
const tailFormItemLayout = {
  wrapperCol: { xs: { span: 24, offset: 0 }, sm: { span: 16, offset: 8 } },
};

const AddUser = ({ onSuccess, onCancel }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);

  // 获取请求头配置
  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { headers: { 'token': token } } : {};
  };

  const onFinish = async (values) => {
    try {
      setLoading(true);
      
      const response = await axios.post('http://localhost:8080/addUser', {
        username: values.username,
        password: values.password,
        checkpassword: values.confirm,
        userrole: values.userrole
      }, getHeaders());

      if (response.data.code === 1) {
        message.success('用户添加成功');
        form.resetFields();
        if (onSuccess) onSuccess();
      } else {
        message.error(response.data.msg || '添加失败');
      }
    } catch (error) {
      console.error('Add user error:', error);
      if (error.response && error.response.status === 401) {
        message.error('登录已过期，请重新登录');
        localStorage.removeItem('token');
        localStorage.removeItem('isLogin');
        window.location.href = '/login';
      } else {
        message.error('添加失败，请检查网络连接');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      {...formItemLayout}
      form={form}
      name="addUser"
      onFinish={onFinish}
      scrollToFirstError
      style={{ maxWidth: 600 }}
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
        hasFeedback
      >
        <Input.Password placeholder="请输入密码" />
      </Form.Item>

      <Form.Item
        name="confirm"
        label="确认密码"
        dependencies={['password']}
        hasFeedback
        rules={[
          { required: true, message: '请确认密码!' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error('两次输入的密码不一致!'));
            },
          }),
        ]}
      >
        <Input.Password placeholder="请确认密码" />
      </Form.Item>

      <Form.Item
        name="userrole"
        label="用户角色"
        rules={[{ required: true, message: '请选择用户角色!' }]}
      >
        <Select placeholder="请选择角色">
          <Option value="0">普通用户</Option>
          <Option value="1">管理员</Option>
        </Select>
      </Form.Item>

      <Form.Item {...tailFormItemLayout}>
        <Button type="primary" htmlType="submit" loading={loading}>
          提交
        </Button>
        <Button 
          style={{ marginLeft: 8 }} 
          onClick={() => {
            form.resetFields();
            if (onCancel) onCancel();
          }}
        >
          取消
        </Button>
      </Form.Item>
    </Form>
  );
};

export default AddUser;