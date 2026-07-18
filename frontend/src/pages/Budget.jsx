import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, InputNumber, message, Tag, Space } from 'antd';
import { PlusOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { API } from '../../services/api';

const Budget = ({ projectId }) => {
  const [loading, setLoading] = useState(false);
  const [budgetData, setBudgetData] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [disbursementModalVisible, setDisbursementModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [disbursementForm] = Form.useForm();

  useEffect(() => {
    fetchBudget();
  }, [projectId]);

  const fetchBudget = async () => {
    setLoading(true);
    try {
      const response = await API.get(`projects/${projectId}/budget`);
      setBudgetData(response.data);
    } catch (error) {
      message.error('Không thể tải thông tin kinh phí');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDisbursement = async (values) => {
    try {
      await API.post(`projects/${projectId}/budget/disbursements`, values);
      message.success('Yêu cầu giải ngân thành công');
      setDisbursementModalVisible(false);
      disbursementForm.resetFields();
      fetchBudget();
    } catch (error) {
      message.error('Không thể tạo yêu cầu giải ngân');
    }
  };

  const columns = [
    { title: 'STT', key: 'index', render: (_, __, index) => index + 1 },
    { title: 'Hạng mục', dataIndex: 'lineName', key: 'lineName' },
    { title: 'Phân loại', dataIndex: 'category', key: 'category' },
    {
      title: 'Dự kiến',
      dataIndex: 'plannedAmount',
      key: 'plannedAmount',
      render: (v) => v ? `${v} đ` : '-',
    },
    {
      title: 'Được duyệt',
      dataIndex: 'approvedAmount',
      key: 'approvedAmount',
      render: (v) => v ? `${v} đ` : '-',
    },
    {
      title: 'Đã chi',
      dataIndex: 'spentAmount',
      key: 'spentAmount',
      render: (v) => v ? `${v} đ` : '-',
    },
    {
      title: 'Còn lại',
      key: 'remaining',
      render: (_, record) => {
        const remaining = (record.approvedAmount || 0) - (record.spentAmount || 0);
        return <span style={{ color: remaining >= 0 ? '#52c41a' : '#ff4d4f' }}>{remaining} đ</span>;
      },
    },
  ];

  const disbursementColumns = [
    { title: 'STT', key: 'index', render: (_, __, index) => index + 1 },
    { title: 'Số tiền', dataIndex: 'amount', render: (v) => `${v} đ` },
    { title: 'Lý do', dataIndex: 'reason', key: 'reason' },
    { title: 'Ngày giải ngân', dataIndex: 'disbursementDate', render: (v) => v ? new Date(v).toLocaleDateString('vi-VN') : '-' },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colorMap = {
          PENDING: 'processing',
          APPROVED: 'success',
          REJECTED: 'error',
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      },
    },
  ];

  if (!budgetData) {
    return <Card loading={loading} />;
  }

  return (
    <div>
      {/* Overview */}
      <Card title="Tổng quan kinh phí" style={{ marginBottom: 16 }}>
        <Space size="large">
          <div>
            <strong>Dự kiến:</strong> {budgetData.project.budgetPlanned} đ
          </div>
          <div>
            <strong>Được duyệt:</strong> {budgetData.project.budgetApproved} đ
          </div>
          <div>
            <strong>Đã chi:</strong> {budgetData.project.budgetSpent} đ
          </div>
          <div>
            <strong>Còn lại:</strong> <span style={{ color: budgetData.summary.remaining >= 0 ? '#52c41a' : '#ff4d4f' }}>
              {budgetData.summary.remaining} đ
            </span>
          </div>
        </Space>
      </Card>

      {/* Budget Plans */}
      <Card title="Kế hoạch kinh phí" style={{ marginBottom: 16 }}>
        <Table
          dataSource={budgetData.budgetPlans}
          columns={columns}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      {/* Disbursements */}
      <Card
        title="Giải ngân"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setDisbursementModalVisible(true)}>
            Tạo yêu cầu giải ngân
          </Button>
        }
      >
        <Table
          dataSource={budgetData.disbursements}
          columns={disbursementColumns}
          rowKey="id"
          pagination={{ pageSize: 5 }}
          size="small"
        />
      </Card>

      {/* Create Disbursement Modal */}
      <Modal
        title="Tạo yêu cầu giải ngân"
        open={disbursementModalVisible}
        onOk={() => disbursementForm.submit()}
        onCancel={() => setDisbursementModalVisible(false)}
      >
        <Form form={disbursementForm} layout="vertical" onFinish={handleCreateDisbursement}>
          <Form.Item name="budgetPlanId" label="Kế hoạch kinh phí" rules={[{ required: true }]}>
            <Select
              placeholder="Chọn kế hoạch"
              options={budgetData.budgetPlans.map(bp => ({
                value: bp.id,
                label: `${bp.lineName} - ${bp.plannedAmount} đ`,
              }))}
            />
          </Form.Item>

          <Form.Item name="amount" label="Số tiền" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>

          <Form.Item name="reason" label="Lý do">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item name="referenceDocument" label="Số văn bản/hoá đơn">
            <Input />
          </Form.Item>

          <Form.Item name="disbursementDate" label="Ngày giải ngân" rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Budget;
