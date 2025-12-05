// src/components/QuestionTable.jsx
import { Space, Table, Button, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import React from 'react';
import axios from '../utils/axiosConfig';
import { useState, useEffect } from 'react';

const { Option } = Select;
const { TextArea } = Input;

const QuestionTable = ({ searchData, onRefresh }) => {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 5,
    total: 0,
    showSizeChanger: true,
    pageSizeOptions: ['5', '10', '20'],
    placement: ['bottomRight'],
  });
  const [loading, setLoading] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [editForm] = Form.useForm();
  const [addForm] = Form.useForm();

  // 获取题目数据
  const fetchData = (page = 1, pageSize = 5, keyword = '') => {
    setLoading(true);
    let url = `/questions?page=${page}&pageSize=${pageSize}`;
    
    if (keyword) {
      url = `/findQuestion?keyword=${keyword}`;
    }

    axios
      .get(url)
      .then((response) => {
        const res = response.data;
        if (res.code === 1) {
          let questionData = [];
          let total = 0;

          if (keyword) {
            // 搜索返回的数据结构
            questionData = res.data || [];
            total = questionData.length;
          } else {
            // 分页返回的数据结构
            questionData = res.data?.qsBeanList || [];
            total = res.data?.total || 0;
          }

          setData(questionData.map((item, index) => ({
            key: item.id || index,
            id: item.id,
            question: item.questionText,
            options: item.options || [],
            answer: item.answer,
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
        console.error("Error fetching questions:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // 删除题目
  const handleDelete = async (id) => {
    try {
      const response = await axios.get(`/delQuestion?id=${id}`);
      if (response.data.code === 1) {
        message.success('删除成功');
        fetchData(pagination.current, pagination.pageSize);
        if (onRefresh) onRefresh();
      } else {
        message.error(response.data.msg || '删除失败');
      }
    } catch (error) {
      console.error('Delete question error:', error);
    }
  };

  // 编辑题目
  const handleEdit = (record) => {
    setEditingQuestion(record);
    editForm.setFieldsValue({
      question: record.question,
      optiona: record.options[0] || '',
      optionb: record.options[1] || '',
      optionc: record.options[2] || '',
      optiond: record.options[3] || '',
      answer: record.answer,
    });
    setEditModalVisible(true);
  };

  const handleEditSubmit = async (values) => {
    try {
      const response = await axios.post('/updateQuestion', null, {
        params: {
          id: editingQuestion.id,
          question: values.question,
          optiona: values.optiona,
          optionb: values.optionb,
          optionc: values.optionc,
          optiond: values.optiond,
          answer: values.answer,
        }
      });

      if (response.data.code === 1) {
        message.success('更新成功');
        setEditModalVisible(false);
        fetchData(pagination.current, pagination.pageSize);
        if (onRefresh) onRefresh();
      } else {
        message.error(response.data.msg || '更新失败');
      }
    } catch (error) {
      console.error('Update question error:', error);
    }
  };

  // 添加题目
  const handleAddSubmit = async (values) => {
    try {
      const response = await axios.post('/addQuestion', null, {
        params: {
          question: values.question,
          optiona: values.optiona,
          optionb: values.optionb,
          optionc: values.optionc,
          optiond: values.optiond,
          answer: values.answer,
        }
      });

      if (response.data.code === 1) {
        message.success('添加成功');
        setAddModalVisible(false);
        addForm.resetFields();
        fetchData(pagination.current, pagination.pageSize);
        if (onRefresh) onRefresh();
      } else {
        message.error(response.data.msg || '添加失败');
      }
    } catch (error) {
      console.error('Add question error:', error);
    }
  };

  const handleTableChange = (pag) => {
    fetchData(pag.current, pag.pageSize);
  };

  useEffect(() => {
    if (searchData) {
      if (typeof searchData === 'string') {
        // 如果是搜索关键字
        fetchData(1, pagination.pageSize, searchData);
      } else if (Array.isArray(searchData)) {
        // 如果直接传了搜索结果数据
        setData(searchData.map((item, index) => ({
          key: item.id || index,
          id: item.id,
          question: item.questionText,
          options: item.options || [],
          answer: item.answer,
        })));
        setPagination((prev) => ({
          ...prev,
          current: 1,
          total: searchData.length,
        }));
      }
    } else {
      // 显示所有题目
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
      title: '题目',
      dataIndex: 'question',
      key: 'question',
      render: (text) => <span style={{ fontWeight: 500, whiteSpace: 'pre-wrap' }}>{text}</span>,
      width: 300,
    },
    {
      title: '选项',
      dataIndex: 'options',
      key: 'options',
      render: (options) => (
        <div>
          {options.map((option, index) => (
            <div key={index} style={{ marginBottom: 4 }}>
              {String.fromCharCode(65 + index)}. {option}
            </div>
          ))}
        </div>
      ),
      width: 300,
    },
    {
      title: '答案',
      dataIndex: 'answer',
      key: 'answer',
      render: (text) => <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{text}</span>,
      width: 100,
      align: 'center',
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
            description="确定要删除这个题目吗？"
            onConfirm={() => handleDelete(record.id)}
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
      <div style={{ marginBottom: 16 }}>
        <Button 
          type="primary" 
          onClick={() => setAddModalVisible(true)}
        >
          添加题目
        </Button>
      </div>
      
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
      />
      
      {/* 编辑题目模态框 */}
      <Modal
        title="编辑题目"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          editForm.resetFields();
        }}
        footer={null}
        width={600}
        destroyOnClose={true}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
        >
          <Form.Item
            name="question"
            label="题目内容"
            rules={[{ required: true, message: '请输入题目内容!' }]}
          >
            <TextArea 
              rows={3} 
              placeholder="请输入题目内容"
              maxLength={500}
              showCount
            />
          </Form.Item>
          
          <Form.Item
            name="optiona"
            label="选项A"
            rules={[{ required: true, message: '请输入选项A!' }]}
          >
            <Input placeholder="请输入选项A" />
          </Form.Item>
          
          <Form.Item
            name="optionb"
            label="选项B"
            rules={[{ required: true, message: '请输入选项B!' }]}
          >
            <Input placeholder="请输入选项B" />
          </Form.Item>
          
          <Form.Item
            name="optionc"
            label="选项C"
            rules={[{ required: true, message: '请输入选项C!' }]}
          >
            <Input placeholder="请输入选项C" />
          </Form.Item>
          
          <Form.Item
            name="optiond"
            label="选项D"
            rules={[{ required: true, message: '请输入选项D!' }]}
          >
            <Input placeholder="请输入选项D" />
          </Form.Item>
          
          <Form.Item
            name="answer"
            label="正确答案"
            rules={[{ required: true, message: '请选择正确答案!' }]}
          >
            <Select placeholder="请选择正确答案">
              <Option value="">请选择</Option>
              <Option value="A">A</Option>
              <Option value="B">B</Option>
              <Option value="C">C</Option>
              <Option value="D">D</Option>
            </Select>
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
      
      {/* 添加题目模态框 */}
      <Modal
        title="添加题目"
        open={addModalVisible}
        onCancel={() => {
          setAddModalVisible(false);
          addForm.resetFields();
        }}
        footer={null}
        width={600}
        destroyOnClose={true}
      >
        <Form
          form={addForm}
          layout="vertical"
          onFinish={handleAddSubmit}
        >
          <Form.Item
            name="question"
            label="题目内容"
            rules={[{ required: true, message: '请输入题目内容!' }]}
          >
            <TextArea 
              rows={3} 
              placeholder="请输入题目内容"
              maxLength={500}
              showCount
            />
          </Form.Item>
          
          <Form.Item
            name="optiona"
            label="选项A"
            rules={[{ required: true, message: '请输入选项A!' }]}
          >
            <Input placeholder="请输入选项A" />
          </Form.Item>
          
          <Form.Item
            name="optionb"
            label="选项B"
            rules={[{ required: true, message: '请输入选项B!' }]}
          >
            <Input placeholder="请输入选项B" />
          </Form.Item>
          
          <Form.Item
            name="optionc"
            label="选项C"
            rules={[{ required: true, message: '请输入选项C!' }]}
          >
            <Input placeholder="请输入选项C" />
          </Form.Item>
          
          <Form.Item
            name="optiond"
            label="选项D"
            rules={[{ required: true, message: '请输入选项D!' }]}
          >
            <Input placeholder="请输入选项D" />
          </Form.Item>
          
          <Form.Item
            name="answer"
            label="正确答案"
            rules={[{ required: true, message: '请选择正确答案!' }]}
          >
            <Select placeholder="请选择正确答案">
              <Option value="">请选择</Option>
              <Option value="A">A</Option>
              <Option value="B">B</Option>
              <Option value="C">C</Option>
              <Option value="D">D</Option>
            </Select>
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                添加
              </Button>
              <Button onClick={() => {
                setAddModalVisible(false);
                addForm.resetFields();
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

export default QuestionTable;