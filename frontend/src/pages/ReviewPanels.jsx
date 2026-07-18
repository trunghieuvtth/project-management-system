import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, DatePicker, Select, message, Tag } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { API } from '../../services/api';

const ReviewPanels = ({ projectId }) => {
  const [loading, setLoading] = useState(false);
  const [panels, setPanels] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchPanels();
  }, [projectId]);

  const fetchPanels = async () => {
    setLoading(true);
    try {
      const response = await API.get(`projects/${projectId}/panels`);
      setPanels(response.data);
    } catch (error) {
      message.error('Không thể tải danh sách hội đồng');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values) => {
    try {
      await API.post(`projects/${projectId}/panels`, {
        ...values,
        membersString: JSON.stringify(values.members || []),
      });
      message.success('Thành lập hội đồng thành công');
      setModalVisible(false);
      form.resetFields();
      fetchPanels();
    } catch (error) {
      message.error('Không thể thành lập hội đồng');
    }
  };

  const columns = [
    {
      title: 'Số HĐ',
      dataIndex: 'panelNumber',
      key: 'panelNumber',
    },
    {
      title: 'Chủ tịch',
      dataIndex: 'chairName',
      key: 'chairName',
    },
    {
      title: 'Học hàm',
      dataIndex: 'chairTitle',
      key: 'chairTitle',
    },
    {
      title: 'Ngày họp',
      dataIndex: 'meetingDate',
      key: 'meetingDate',
      render: (date) => date ? new Date(date).toLocaleDateString('vi-VN') : '-',
    },
    {
      title: 'Địa điểm',
      dataIndex: 'meetingLocation',
      key: 'meetingLocation',
    },
    {
      title: 'Kết quả',
      dataIndex: 'result',
      key: 'result',
      render: (result) => {
        const colorMap = {
          PASSED: 'success',
          CONDITIONAL_PASS: 'warning',
          FAILED: 'error',
          NEEDS_REVISION: 'processing',
        };
        return result ? <Tag color={colorMap[result]}>{result}</Tag> : '-';
      },
    },
  ];

  return (
    <div>
      <Card
        title="Hội đồng nghiệm thu"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
            Thành lập hội đồng
          </Button>
        }
      >
        <Table
          dataSource={panels}
          loading={loading}
          columns={columns}
          rowKey="id"
          pagination={false}
        />
      </Card>

      <Modal
        title="Thành lập hội đồng nghiệm thu"
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="panelNumber" label="Số hội đồng">
            <Input placeholder="VD: HĐNT-001/2026" />
          </Form.Item>

          <Form.Item name="chairName" label="Tên chủ tịch" rules={[{ required: true }]}>
            <Input placeholder="Họ và tên" />
          </Form.Item>

          <Form.Item name="chairTitle" label="Học hàm/học vị">
            <Input placeholder="VD: GS.TS, PGS.TS, TS" />
          </Form.Item>

          <Form.Item name="meetingDate" label="Ngày họp" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="meetingLocation" label="Địa điểm">
            <Input placeholder="Địa điểm họp" />
          </Form.Item>

          <Form.Item name="members" label="Thành viên">
            <Input.TextArea placeholder="Nhập JSON members (tùy chọn)" rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ReviewPanels;
