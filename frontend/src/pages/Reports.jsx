import React, { useState, useEffect } from 'react';
import { Card, Table, Select, DatePicker, Button, message, Tag, Space } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';
import { API } from '../../services/api';
import dayjs from 'dayjs';

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);
  const [reportType, setReportType] = useState('monthly');

  const handleGenerate = async (type, params) => {
    setLoading(true);
    try {
      let response;
      switch (type) {
        case 'monthly':
          response = await API.get('reports/monthly', {
            params: { year: params.year, month: params.month },
          });
          break;
        case 'quarterly':
          response = await API.get('reports/quarterly', {
            params: { year: params.year, quarter: params.quarter },
          });
          break;
        case 'yearly':
          response = await API.get('reports/yearly', {
            params: { year: params.year },
          });
          break;
        default:
          response = await API.get('reports/dashboard');
      }
      setCurrentReport(response.data);
      message.success('Tạo báo cáo thành công');
    } catch (error) {
      message.error('Không thể tạo báo cáo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Báo cáo & Thống kê</h2>

      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Select
            value={reportType}
            onChange={setReportType}
            style={{ width: 200 }}
          >
            <Select.Option value="monthly">Báo cáo Tháng</Select.Option>
            <Select.Option value="quarterly">Báo cáo Quý</Select.Option>
            <Select.Option value="yearly">Báo cáo Năm</Select.Option>
          </Select>

          {reportType === 'monthly' && (
            <>
              <DatePicker
                picker="month"
                onChange={(date, dateString) => handleGenerate('monthly', {
                  year: dayjs(date).year(),
                  month: dayjs(date).month() + 1,
                })}
              />
            </>
          )}

          {reportType === 'quarterly' && (
            <DatePicker
              picker="quarter"
              onChange={(date, dateString) => handleGenerate('quarterly', {
                year: dayjs(date).year(),
                quarter: dayjs(date).quarter(),
              })}
            />
          )}

          {reportType === 'yearly' && (
            <DatePicker
              picker="year"
              onChange={(date, dateString) => handleGenerate('yearly', {
                year: dayjs(date).year(),
              })}
            />
          )}
        </Space>
      </Card>

      {currentReport && (
        <Card title={`Báo cáo: ${currentReport.period}`}>
          {/* Summary Stats */}
          <div style={{ marginBottom: 16 }}>
            <Space size="large">
              <div>
                <strong>Tổng đề tài:</strong> {currentReport.totalProjects || currentReport.summary?.totalProjects}
              </div>
              <div>
                <strong>Tổng kinh phí:</strong> {currentReport.totalBudget || currentReport.summary?.totalBudget} đ
              </div>
              {currentReport.utilizationRate && (
                <div>
                  <strong>Tỷ lệ sử dụng:</strong> {currentReport.utilizationRate}%
                </div>
              )}
            </Space>
          </div>

          {/* Monthly breakdown */}
          {currentReport.months && (
            <Card title="Chi tiết theo tháng" style={{ marginBottom: 16 }}>
              <Table
                dataSource={currentReport.months}
                rowKey="period"
                pagination={false}
                columns={[
                  { title: 'Tháng', dataIndex: 'period', key: 'period' },
                  { title: 'Tổng đề tài', dataIndex: 'totalProjects', key: 'totalProjects' },
                  { title: 'Mới', dataIndex: 'newProjects', key: 'newProjects' },
                  { title: 'Đã duyệt', dataIndex: 'approvedProjects', key: 'approvedProjects' },
                  { title: 'Kinh phí', dataIndex: 'totalBudget', key: 'totalBudget', render: (v) => `${v} đ` },
                ]}
              />
            </Card>
          )}

          {/* Projects table */}
          {currentReport.projects && (
            <Card title="Danh sách đề tài">
              <Table
                dataSource={currentReport.projects}
                rowKey="id"
                pagination={{ pageSize: 10 }}
                columns={[
                  { title: 'Mã', dataIndex: 'code', key: 'code', width: 100 },
                  { title: 'Tên', dataIndex: 'title', key: 'title', ellipsis: true },
                  { title: 'Chủ nhiệm', dataIndex: 'leader', key: 'leader' },
                  { title: 'Đơn vị', dataIndex: 'department', key: 'department' },
                  {
                    title: 'Trạng thái',
                    dataIndex: 'status',
                    key: 'status',
                    render: (status) => {
                      const colorMap = {
                        DRAFT: 'default',
                        PENDING_REVIEW: 'processing',
                        APPROVED: 'success',
                        REJECTED: 'error',
                        ASSIGNED: 'warning',
                        IN_PROGRESS: 'processing',
                        COMPLETED: 'success',
                      };
                      return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
                    },
                  },
                  {
                    title: 'Kinh phí',
                    dataIndex: 'budgetApproved',
                    key: 'budgetApproved',
                    render: (v) => v ? `${v} đ` : '-',
                  },
                  {
                    title: 'Ngày tạo',
                    dataIndex: 'createdAt',
                    key: 'createdAt',
                    render: (date) => new Date(date).toLocaleDateString('vi-VN'),
                  },
                ]}
              />
            </Card>
          )}
        </Card>
      )}
    </div>
  );
};

export default Reports;
