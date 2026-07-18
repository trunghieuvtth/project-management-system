import React from 'react';
import { Table, Button, Tag } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

const columns = [
  {
    title: 'Mã đề tài',
    dataIndex: 'code',
    key: 'code',
    width: 150,
  },
  {
    title: 'Tên đề tài',
    dataIndex: 'title',
    key: 'title',
    ellipsis: true,
  },
  {
    title: 'Chủ nhiệm',
    dataIndex: ['leader', 'fullName'],
    key: 'leader',
  },
  {
    title: 'Kinh phí (triệu đ)',
    dataIndex: 'budgetApproved',
    key: 'budget',
    render: (val) => val?.toLocaleString('vi-VN'),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    render: (status) => {
      const colorMap = {
        DRAFT: 'default',
        PENDING_REVIEW: 'orange',
        APPROVED: 'blue',
        IN_PROGRESS: 'green',
        COMPLETED: 'success',
        REJECTED: 'red',
      };
      const labelMap = {
        DRAFT: 'Nháp',
        PENDING_REVIEW: 'Đang xét duyệt',
        APPROVED: 'Đã phê duyệt',
        IN_PROGRESS: 'Đang thực hiện',
        COMPLETED: 'Hoàn thành',
        REJECTED: 'Từ chối',
      };
      return <Tag color={colorMap[status] || 'default'}>{labelMap[status] || status}</Tag>;
    },
  },
  {
    title: 'Thời gian',
    key: 'period',
    render: (_, record) => `${record.startDate?.slice(0, 7) || '-'} → ${record.endDate?.slice(0, 7) || '-'}`,
  },
  {
    title: 'Thao tác',
    key: 'action',
    render: (_, record) => (
      <Button type="link" size="small">
        Xem chi tiết
      </Button>
    ),
  },
];

const dataSource = [
  {
    key: '1',
    code: '01/2026-ĐTCS',
    title: 'Nghiên cứu ứng dụng công nghệ sinh học trong nông nghiệp',
    leader: { fullName: 'TS. Nguyễn Văn A' },
    budgetApproved: 250000000,
    status: 'IN_PROGRESS',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
  },
  {
    key: '2',
    code: '02/2026-ĐTPT',
    title: 'Phát triển mô hình đô thị thông minh',
    leader: { fullName: 'GS. Trần Văn B' },
    budgetApproved: 1500000000,
    status: 'PENDING_REVIEW',
    startDate: '2026-03-01',
    endDate: '2027-03-31',
  },
  {
    key: '3',
    code: '03/2025-ĐTCS',
    title: 'Nghiên cứu vật liệu mới phục vụ xây dựng',
    leader: { fullName: 'ThS. Lê Thị C' },
    budgetApproved: 180000000,
    status: 'COMPLETED',
    startDate: '2025-01-01',
    endDate: '2025-12-31',
  },
];

function ProjectList() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>Danh sách Đề tài KHCN</h2>
        <Button type="primary" icon={<PlusOutlined />}>
          Tạo đề tài mới
        </Button>
      </div>
      <Table columns={columns} dataSource={dataSource} />
    </div>
  );
}

export default ProjectList;
