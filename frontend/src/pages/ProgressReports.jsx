import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, DatePicker, message, Tag, Tabs, Progress } from 'antd';
import { PlusOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { API } from '../../services/api';

const ProgressReports = ({ projectId }) => {
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);
  const [form] = Form.useForm();
  const [reviewForm] = Form.useForm();

  useEffect(() => {
    fetchReports();
  }, [projectId]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await API.get(`projects/${projectId}/reports`);
      setReports(response.data);
    } catch (error) {
      message.error('Không thể tải danh sách báo cáo');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values) => {
    try {
      await API.post(`projects/${projectId}/reports`, values);
      message.success('Nộp báo cáo thành công');
      setModalVisible(false);
      form.resetFields();
      fetchReports();
    } catch (error) {
      message.error('Không thể nộp báo cáo');
    }
  };

  const handleReview = async (values) => {
    try {
      await API.put(`projects/${projectId}/reports/${currentReport.id}/review`, {
        approved: values.approved,
        comment: values.comment,
      });
      message.success('Đã xem xét báo cáo');
      setReviewModalVisible(false);
      reviewForm.resetFields();
      fetchReports();
    } catch (error) {
      message.error('Không thể xem xét báo cáo');
    }
  };

  const columns = [
    { title: 'Kỳ', dataIndex: 'period', key: 'period' },
    { title: 'Phần trăm', dataIndex: 'progressPercent', key: 'progressPercent', render: (v) => v ? `${v}%` : '-' },
    { title: 'Trạng thái', dataIndex: 'status', key: 'status', render: (s) => {
      const colorMap = { SUBMITTED: 'processing', APPROVED: 'success', REJECTED: 'error' };
      return <Tag color={colorMap[s]}>{s}</Tag>;
    }},
    { title: 'Người nộp', dataIndex: 'submittedBy', key: 'submittedBy', render: (u) => u?.fullName },
    { title: 'Ngày nộp', dataIndex: 'submittedAt', key: 'submittedAt', render: (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '-' },
    { title: 'Người duyệt', dataIndex: 'reviewer', key: 'reviewer', render: (u) => u?.fullName },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          onClick={() => {
            setCurrentReport(record);
            setReviewModalVisible(true);
          }}
          disabled={record.status !== 'SUBMITTED'}
        >
          Xem xét
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="Báo cáo tiến độ"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
            Nộp báo cáo
          </Button>
        }
      >
        <Table
          dataSource={reports}
          loading={loading}
          columns={columns}
          rowKey="id"
          pagination={false}
        />
      </Card>

      {/* Create Report Modal */}
      <Modal
        title="Nộp báo cáo tiến độ"
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="period" label="Kỳ báo cáo" rules={[{ required: true }]}>
            <Select placeholder="Chọn kỳ">
              <Select.Option value="MONTHLY">Tháng</Select.Option>
              <Select.Option value="QUARTERLY">Quý</Select.Option>
              <Select.Option value="HALF_YEAR">Nửa năm</Select.Option>
              <Select.Option value="ANNUAL">Năm</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="content" label="Nội dung">
            <Input.TextArea rows={4} placeholder="Nội dung báo cáo" />
          </Form.Item>

          <Form.Item name="progressPercent" label="Phần trăm tiến độ">
            <Input type="number" min={0} max={100} placeholder="0-100" />
          </Form.Item>

          <Form.Item name="difficulties" label="Khó khăn">
            <Input.TextArea rows={2} placeholder="Khó khăn gặp phải" />
          </Form.Item>

          <Form.Item name="nextPlan" label="Kế hoạch tiếp theo">
            <Input.TextArea rows={2} placeholder="Kế hoạch sắp tới" />
          </Form.Item>

          <Form.Item name="achievements" label="Kết quả đạt được">
            <Input.TextArea rows={2} placeholder="Kết quả đạt được" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Review Modal */}
      <Modal
        title={`Xem xét báo cáo ${currentReport?.period || ''}`}
        open={reviewModalVisible}
        onOk={() => reviewForm.submit()}
        onCancel={() => setReviewModalVisible(false)}
        width={600}
      >
        <Form form={reviewForm} layout="vertical" onFinish={handleReview}>
          <Form.Item name="approved" label="Kết quả" rules={[{ required: true }]}>
            <Select placeholder="Chọn kết quả">
              <Select.Option value={true}>Đã duyệt</Select.Option>
              <Select.Option value={false}>Từ chối</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="comment" label="Nhận xét" rules={[{ required: true }]}>
            <Input.TextArea rows={4} placeholder="Nhận xét chi tiết" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProgressReports;
