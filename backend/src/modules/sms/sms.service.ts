import { Injectable } from '@nestjs/common';

@Injectable()
export class SmsService {
  /**
   * Send SMS notification (placeholder - integrate with actual SMS provider)
   */
  async sendSms(phone: string, message: string): Promise<boolean> {
    // TODO: Integrate with SMS provider (Viettel, VNPAY, etc.)
    console.log(`SMS to ${phone}: ${message}`);

    // Example integration with Viettel SMS API
    // const response = await fetch('https://sms.viettel.vn/api/send', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     phone,
    //     message,
    //     apiKey: process.env.SMS_API_KEY,
    //   }),
    // });

    return true;
  }

  /**
   * Send proposal deadline reminder via SMS
   */
  async sendProposalDeadlineReminder(phone: string, projectCode: string, deadline: string) {
    const message = `[Sở KH&CN] Đề tài ${projectCode} sắp hết hạn nộp. Hạn chót: ${new Date(deadline).toLocaleDateString('vi-VN')}. Vui lòng nộp trước hạn.`;
    return this.sendSms(phone, message);
  }

  /**
   * Send project approval notification via SMS
   */
  async sendProjectApproved(phone: string, projectCode: string) {
    const message = `[Sở KH&CN] Đề tài ${projectCode} đã được phê duyệt. Vui lòng đăng nhập hệ thống để xem chi tiết.`;
    return this.sendSms(phone, message);
  }

  /**
   * Send progress report approved notification via SMS
   */
  async sendReportApproved(phone: string, projectCode: string, period: string) {
    const message = `[Sở KH&CN] Báo cáo tiến độ kỳ ${period} của đề tài ${projectCode} đã được duyệt.`;
    return this.sendSms(phone, message);
  }
}
