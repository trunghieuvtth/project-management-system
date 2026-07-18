import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, InputNumber, message, Upload, Tag, Empty } from 'antd';
import { UploadOutlined, FileProtectOutlined } from '@ant-design/icons';
import { API } from '../../services/api';
import Dragger from 'antd/es/upload/Dragger';

const Documents = ({ projectId }) => {
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    fetchDocuments();
  }, [projectId]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await API.get(`projects/${projectId}/documents`);
      setDocuments(response.data);
    } catch (error) {
      message.error('Không thể tải danh sách hồ sơ');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values) => {
    if (fileList.length === 0) {
      message.error('Vui lòng chọn file');
      return;
    }

    try {
      await API.post(`projects/${projectId}/documents`, {
        ...values,
        fileName: fileList[0].originFileObj?.name || fileList[0].name,
        fileSize: fileList[0].size,
        mimeType: fileList[0].type,
      });
      message.success('Upload hồ sơ thành công');
      setModalVisible(false);
      form.resetFields();
      setFileList([]);
      fetchDocuments();
    } catch (error) {
      message.error('Không thể upload hồ sơ');
    }
  };

  const columns = [
    { title: 'STT', key: 'index', render: (_, __, index) => index + 1 },
    {
      title: 'Loại',
      dataIndex: 'docType',
      key: 'docType',
      render: (type) => {
        const labels = {
          PROPOSAL: 'Đề cương',
          APPROVAL: 'Quyết định',
          REPORT: 'Báo cáo',
          FINANCIAL: 'Kinh phí',
          CERTIFICATE: 'Giấy tờ',
          OTHER: 'Khác',
        };
        return labels[type] || type;
      },
    },
    { title: 'Tên', dataIndex: 'title', key: 'title', ellipsis: true },
    { title: 'Mô tả', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: 'Tên file', dataIndex: 'fileName', key: 'fileName', ellipsis: true },
    {
      title: 'Kích thước',
      dataIndex: 'fileSize',
      key: 'fileSize',
      render: (size) => size ? `${(size / 1024).toFixed(1)} KB` : '-',
    },
    {
      title: 'Ngày upload',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString('vi-VN'),
    },
    {
      title: 'Người upload',
      dataIndex: 'uploadedBy',
      key: 'uploadedBy',
      render: (user) => user?.fullName || '-',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colorMap = { ACTIVE: 'success', ARCHIVED: 'default', DELETED: 'error' };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, record) => (
        <Button type="link" size="small">
          Tải xuống
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="Quản lý hồ sơ"
        extra={
          <Button type="primary" icon={<UploadOutlined />} onClick={() => setModalVisible(true)}>
            Upload hồ sơ
          </Button>
        }
      >
        <Dragger
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png,.zip"
          fileList={fileList}
          onChange={({ fileList: newFileList }) => setFileList(newFileList)}
          maxCount={1}
          showUploadList={false}
        >
          <p className="ant-upload-drag-icon">
            <FileProtectOutlined />
          </p>
          <p className="ant-upload-text">Nhấn hoặc kéo file vào đây</p>
          <p className="ant-upload-hint">
            Hỗ trợ: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, ZIP
          </p>
        </Dragger>
      </Card>

      <Card title="Danh sách hồ sơ">
        <Table
          dataSource={documents}
          loading={loading}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="Upload hồ sơ mới"
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="docType" label="Loại hồ sơ" rules={[{ required: true }]}>
            <Select placeholder="Chọn loại">
              <Select.Option value="PROPOSAL">Đề cương</Select.Option>
              <Select.Option value="APPROVAL">Quyết định</Select.Option>
              <Select.Option value="REPORT">Báo cáo</Select.Option>
              <Select.Option value="FINANCIAL">Kinh phí</Select.Option>
              <Select.Option value="CERTIFICATE">Giấy tờ</Select.Option>
              <Select.Option value="OTHER">Khác</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="title" label="Tiêu đề">
            <Input placeholder="Tiêu đề hồ sơ" />
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} placeholder="Mô tả chi tiết" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Documents;
