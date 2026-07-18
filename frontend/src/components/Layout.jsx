import React, { useContext } from 'react';
import { Layout, Menu, Badge, Avatar, Dropdown, Space } from 'antd';
import {
  DashboardOutlined,
  ProjectOutlined,
  TeamOutlined,
  DollarOutlined,
  FileOutlined,
  AuditOutlined,
  BarChartOutlined,
  BellOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../App';

const { Header, Sider, Content } = Layout;

function Layout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/projects', icon: <ProjectOutlined />, label: 'Đề tài KHCN' },
    { key: '/members', icon: <TeamOutlined />, label: 'Thành viên' },
    { key: '/budget', icon: <DollarOutlined />, label: 'Kinh phí' },
    { key: '/documents', icon: <FileOutlined />, label: 'Hồ sơ' },
    { key: '/panels', icon: <AuditOutlined />, label: 'Hội đồng' },
    { key: '/reports', icon: <BarChartOutlined />, label: 'Thống kê' },
    { type: 'divider' },
    { key: '/notifications', icon: <BellOutlined />, label: 'Thông báo', badge: 3 },
    { key: '/settings', icon: <SettingOutlined />, label: 'Cài đặt' },
  ];

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: 'Hồ sơ' },
    { key: 'change-password', icon: <SettingOutlined />, label: 'Đổi mật khẩu' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Đăng xuất', danger: true },
  ];

  const handleMenuClick = ({ key }) => {
    if (key === 'logout') {
      logout();
      navigate('/login');
    } else {
      navigate(key);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={250} breakpoint="lg" collapsedWidth={80}>
        <div style={{ padding: '16px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <h2 style={{ color: '#1890ff', fontSize: 16 }}>⚖️ Quản lý Đề tài KHCN</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>Sở KH&CN Tây Ninh</p>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          borderBottom: '1px solid #f0f0f0',
        }}>
          <Dropdown menu={{ items: userMenuItems, onClick: handleMenuClick }}>
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }}>
                {user?.fullName?.charAt(0)}
              </Avatar>
              <span>{user?.fullName}</span>
            </Space>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, minHeight: 280 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}

export default Layout;
