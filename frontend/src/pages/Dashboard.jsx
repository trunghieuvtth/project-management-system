import React, { useState } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Progress, Space, Select, DatePicker, Button, message } from 'antd';
import {
  TeamOutlined,
  ProjectOutlined,
  DollarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileProtectOutlined,
} from '@ant-design/icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { API } from '../services/api';

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);

  React.useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await API.get('reports/dashboard');
      setStats(response.data);
    } catch (error) {
      message.error('Không thể tải số liệu');
    } finally {
      setLoading(false);
    }
  };

  if (!stats) {
    return <div>Đang tải...</div>;
  }

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];

  return (
    <div className="dashboard-page">
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tổng số đề tài"
              value={stats.overview.totalProjects}
              prefix={<ProjectOutlined />}
              suffix={
                <Tag color="success">
                  {stats.overview.completedProjects} hoàn thành
                </Tag>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Đang thực hiện"
              value={stats.overview.activeProjects}
              prefix={<ClockCircleOutlined />}
              suffix={
                <Tag color="processing">
                  {stats.overview.pendingProjects} chờ duyệt
                </Tag>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tổng kinh phí"
              value={(stats.budget.planned / 1000).toFixed(2)}
              suffix="triệu VNĐ"
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tỷ lệ hoàn thành"
              value={stats.overview.totalProjects > 0
                ? Math.round((stats.overview.completedProjects / stats.overview.totalProjects) * 100)
                : 0
              }
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Thống kê theo loại đề tài">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.byType}>
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
                <Bar dataKey="approved" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Phân bổ kinh phí">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Đã chi', value: stats.budget.spent },
                    { name: 'Còn lại', value: stats.budget.remaining },
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#8884d8" />
                  <Cell fill="#82ca9d" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Đề tài sắp hết hạn">
            <Table
              dataSource={stats.upcomingDeadlines}
              rowKey="id"
              pagination={false}
              size="small"
              columns={[
                { title: 'Mã', dataIndex: 'code', key: 'code', width: 100 },
                { title: 'Tên', dataIndex: 'title', key: 'title', ellipsis: true },
                { title: 'Chủ nhiệm', dataIndex: 'leader', key: 'leader' },
                { title: 'Hết hạn', dataIndex: 'endDate', key: 'endDate', render: (d) => new Date(d).toLocaleDateString() },
                {
                  title: 'Trạng thái',
                  key: 'status',
                  render: () => <Tag color="error">Sắp hết hạn</Tag>,
                },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Top đề tài tiêu biểu">
            <Table
              dataSource={stats.topProjects}
              rowKey="id"
              pagination={false}
              size="small"
              columns={[
                { title: 'Mã', dataIndex: 'code', key: 'code', width: 100 },
                { title: 'Tên', dataIndex: 'title', key: 'title', ellipsis: true },
                { title: 'Chủ nhiệm', dataIndex: 'leader', key: 'leader' },
                { title: 'Hoàn thành', dataIndex: 'completedAt', key: 'completedAt', render: (d) => new Date(d).toLocaleDateString() },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
