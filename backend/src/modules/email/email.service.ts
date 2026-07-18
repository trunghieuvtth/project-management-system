import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  /**
   * Send project notification email
   */
  async sendProjectNotification(to: string, subject: string, html: string) {
    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Hệ thống Quản lý Đề tài'}" <${process.env.EMAIL_FROM || 'noreply@sokhcn-tayninh.gov.vn'}>`,
      to,
      subject,
      html,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Email send failed:', error);
      throw error;
    }
  }

  /**
   * Send proposal submission notification
   */
  async sendProposalSubmitted(to: string, projectCode: string, leaderName: string) {
    const subject = `Đề tài ${projectCode} đã được nộp phê duyệt`;
    const html = `
      <h2>Thông báo</h2>
      <p>Đề tài khoa học <strong>${projectCode}</strong> đã được nộp phê duyệt.</p>
      <p><strong>Chủ nhiệm:</strong> ${leaderName}</p>
      <p>Vui lòng đăng nhập hệ thống để xem xét đề tài.</p>
      <hr/>
      <p style="color: #666; font-size: 12px;">
        Đây là email tự động từ Hệ thống Quản lý Đề tài Khoa học và Công nghệ.<br/>
        Sở Khoa học và Công nghệ Tây Ninh
      </p>
    `;

    return this.sendProjectNotification(to, subject, html);
  }

  /**
   * Send approval notification
   */
  async sendProjectApproved(to: string, projectCode: string, projectTitle: string) {
    const subject = `Đề tài ${projectCode} đã được phê duyệt`;
    const html = `
      <h2>Thông báo phê duyệt</h2>
      <p>Đề tài khoa học <strong>${projectCode}</strong> - <em>${projectTitle}</em> đã được phê duyệt.</p>
      <p>Vui lòng đăng nhập hệ thống để xem chi tiết và bắt đầu thực hiện.</p>
      <hr/>
      <p style="color: #666; font-size: 12px;">
        Đây là email tự động từ Hệ thống Quản lý Đề tài Khoa học và Công nghệ.<br/>
        Sở Khoa học và Công nghệ Tây Ninh
      </p>
    `;

    return this.sendProjectNotification(to, subject, html);
  }

  /**
   * Send rejection notification
   */
  async sendProjectRejected(to: string, projectCode: string, projectTitle: string, reason: string) {
    const subject = `Đề tài ${projectCode} bị từ chối`;
    const html = `
      <h2>Thông báo từ chối</h2>
      <p>Đề tài khoa học <strong>${projectCode}</strong> - <em>${projectTitle}</em> bị từ chối.</p>
      <p><strong>Lý do:</strong> ${reason}</p>
      <p>Vui lòng đăng nhập hệ thống để xem chi tiết và điều chỉnh nếu cần.</p>
      <hr/>
      <p style="color: #666; font-size: 12px;">
        Đây là email tự động từ Hệ thống Quản lý Đề tài Khoa học và Công nghệ.<br/>
        Sở Khoa học và Công nghệ Tây Ninh
      </p>
    `;

    return this.sendProjectNotification(to, subject, html);
  }

  /**
   * Send progress report deadline reminder
   */
  async sendDeadlineReminder(to: string, projectCode: string, projectTitle: string, deadline: string) {
    const subject = `Nhắc nhở: Báo cáo tiến độ đề tài ${projectCode} sắp hết hạn`;
    const html = `
      <h2>Nhắc nhở báo cáo tiến độ</h2>
      <p>Đề tài <strong>${projectCode}</strong> - <em>${projectTitle}</em> sắp hết hạn báo cáo.</p>
      <p><strong>Hạn chót:</strong> ${new Date(deadline).toLocaleDateString('vi-VN')}</p>
      <p>Vui lòng nộp báo cáo tiến độ trước hạn chót.</p>
      <hr/>
      <p style="color: #666; font-size: 12px;">
        Đây là email tự động từ Hệ thống Quản lý Đề tài Khoa học và Công nghệ.<br/>
        Sở Khoa học và Công nghệ Tây Ninh
      </p>
    `;

    return this.sendProjectNotification(to, subject, html);
  }
}
