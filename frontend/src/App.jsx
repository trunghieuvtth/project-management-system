import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import viVN from 'antd/locale/vi_VN';
import zhCN from 'antd/locale/zh_CN';

import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProjectList from './pages/ProjectList';
import Reports from './pages/Reports';
import ReviewPanels from './pages/ReviewPanels';
import Budget from './pages/Budget';
import Documents from './pages/Documents';
import ProgressReports from './pages/ProgressReports';

function App() {
  return (
    <ConfigProvider locale={viVN} theme={{ token: { colorPrimary: '#667eea' } }}>
      <AntApp>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="projects" element={<ProjectList />} />
              <Route path="projects/:id" element={<ProjectDetail />} />
              <Route path="reports" element={<Reports />} />
              <Route path="reports/monthly" element={<Reports type="monthly" />} />
              <Route path="reports/quarterly" element={<Reports type="quarterly" />} />
              <Route path="reports/annual" element={<Reports type="annual" />} />
              <Route path="budget" element={<Budget />} />
              <Route path="documents" element={<Documents />} />
              <Route path="progress-reports" element={<ProgressReports />} />
              <Route path="review-panels" element={<ReviewPanels />} />
            </Route>
          </Routes>
        </Router>
      </AntApp>
    </ConfigProvider>
  );
}

// Placeholder for ProjectDetail page
const ProjectDetail = () => (
  <div>
    <h2>Chi tiết đề tài</h2>
    <p>Trang đang được phát triển...</p>
  </div>
);

export default App;
