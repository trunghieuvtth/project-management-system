import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { create } from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PdfExportService {
  constructor(private prisma: PrismaService) {}

  /**
   * Export project proposal as PDF (format NĐ 30)
   */
  async exportProposal(projectId: number) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        leader: { select: { fullName: true, academicTitle: true, position: true } },
        department: { select: { name: true, code: true } },
        members: {
          include: { user: { select: { fullName: true, academicTitle: true, position: true } } },
        },
        budgetPlans: true,
        documents: { where: { docType: 'PROPOSAL' } },
      },
    });

    if (!project) throw new Error('Đề tài không tìm thấy');

    const pdfPath = await this.generateProposalPdf(project);
    return { pdfPath, filename: `de-tai-${project.code}.pdf` };
  }

  /**
   * Generate proposal PDF with NĐ 30 format
   */
  private async generateProposalPdf(project: any): Promise<string> {
    const doc = create();
    const filename = `de-tai-${project.code}-${Date.now()}.pdf`;
    const outputPath = path.join(process.cwd(), 'exports', filename);

    // Ensure exports directory exists
    const exportsDir = path.join(process.cwd(), 'exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }

    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    // NĐ 30 format settings
    doc.font('Helvetica');
    doc.fontSize(12);

    // Title page
    doc.text('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { align: 'center' });
    doc.text('Độc lập - Tự do - Hạnh phúc', { align: 'center' });
    doc.text('---', { align: 'center' });
    doc.text(`ĐỀ TÀI KHOA HỌC VÀ CÔNG NGHỆ`, { align: 'center', fontSize: 16, font: 'Helvetica-Bold' });
    doc.text(`Mã số: ${project.code}`, { align: 'center' });
    doc.text('');

    // Project info
    doc.text(`Tên đề tài: ${project.title}`, { fontSize: 14, font: 'Helvetica-Bold' });
    doc.text(`Loại đề tài: ${project.type}`);
    doc.text(`Lĩnh vực: ${project.field || 'Chưa xác định'}`);
    doc.text(`Thời gian thực hiện: ${project.startDate ? new Date(project.startDate).toLocaleDateString('vi-VN') : '-'} đến ${project.endDate ? new Date(project.endDate).toLocaleDateString('vi-VN') : '-'}`);
    doc.text(`Kinh phí: ${project.budgetApproved ? project.budgetApproved + ' đ' : 'Chưa phê duyệt'}`);
    doc.text('');

    // Leader info
    doc.text(`Chủ nhiệm: ${project.leader.fullName}`, { font: 'Helvetica-Bold' });
    if (project.leader.academicTitle) doc.text(`Học hàm/học vị: ${project.leader.academicTitle}`);
    if (project.leader.position) doc.text(`Chức vụ: ${project.leader.position}`);
    if (project.department) doc.text(`Đơn vị: ${project.department.name}`);
    doc.text('');

    // Members
    if (project.members.length > 0) {
      doc.text(`THÀNH VIÊN ĐỀ TÀI:`, { font: 'Helvetica-Bold' });
      project.members.forEach((member, index) => {
        doc.text(`${index + 1}. ${member.user.fullName} - ${member.role}`);
        if (member.user.academicTitle) doc.text(`   Học hàm/học vị: ${member.user.academicTitle}`);
        if (member.user.position) doc.text(`   Chức vụ: ${member.user.position}`);
      });
    }

    // Budget summary
    if (project.budgetPlans.length > 0) {
      doc.text('');
      doc.text(`KẾ HOẠCH KINH PHÍ:`, { font: 'Helvetica-Bold' });
      project.budgetPlans.forEach((bp, index) => {
        doc.text(`${index + 1}. ${bp.lineName}: ${bp.plannedAmount} đ`);
      });
    }

    // Footer
    doc.text('');
    doc.text('---', { align: 'center' });
    doc.text(`Ngày tạo: ${new Date().toLocaleDateString('vi-VN')}`);
    doc.text('Sở Khoa học và Công nghệ Tây Ninh');

    doc.end();

    return outputPath;
  }

  /**
   * Export monthly report as PDF
   */
  async exportMonthlyReport(year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const projects = await this.prisma.project.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
      },
      include: {
        leader: { select: { fullName: true } },
        department: { select: { name: true } },
      },
    });

    const totalBudget = projects.reduce((sum, p) => sum + Number(p.budgetApproved || 0), 0);

    const doc = create();
    const filename = `bao-cao-thang-${month}-${year}.pdf`;
    const outputPath = path.join(process.cwd(), 'exports', filename);

    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    doc.text('BÁO CÁO THÁNG', { align: 'center', fontSize: 16, font: 'Helvetica-Bold' });
    doc.text(`Tháng ${month}/${year}`, { align: 'center' });
    doc.text('');
    doc.text(`Tổng số đề tài: ${projects.length}`);
    doc.text(`Tổng kinh phí: ${totalBudget} đ`);
    doc.text('');

    // Project list
    doc.text('DANH SÁCH ĐỀ TÀI:');
    projects.forEach((p, index) => {
      doc.text(`${index + 1}. ${p.code} - ${p.title} (${p.status})`);
      doc.text(`   Chủ nhiệm: ${p.leader.fullName} | Đơn vị: ${p.department?.name || '-'}`);
    });

    doc.text('');
    doc.text('---');
    doc.text(`Ngày tạo: ${new Date().toLocaleDateString('vi-VN')}`);
    doc.text('Sở Khoa học và Công nghệ Tây Ninh');

    doc.end();

    return outputPath;
  }

  /**
   * Export annual report as PDF
   */
  async exportAnnualReport(year: number) {
    const projects = await this.prisma.project.findMany({
      where: {
        createdAt: {
          gte: new Date(year, 0, 1),
          lt: new Date(year + 1, 0, 1),
        },
      },
      include: {
        leader: { select: { fullName: true } },
        department: { select: { name: true } },
      },
    });

    const totalBudget = projects.reduce((sum, p) => sum + Number(p.budgetApproved || 0), 0);
    const totalSpent = projects.reduce((sum, p) => sum + Number(p.budgetSpent || 0), 0);
    const completed = projects.filter(p => p.status === 'COMPLETED').length;

    const doc = create();
    const filename = `bao-cao-nam-${year}.pdf`;
    const outputPath = path.join(process.cwd(), 'exports', filename);

    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    doc.text('BÁO CÁO NĂM', { align: 'center', fontSize: 16, font: 'Helvetica-Bold' });
    doc.text(`Năm ${year}`, { align: 'center' });
    doc.text('');

    // Summary
    doc.text(`TỔNG QUAN:`, { font: 'Helvetica-Bold' });
    doc.text(`- Tổng số đề tài: ${projects.length}`);
    doc.text(`- Hoàn thành: ${completed}`);
    doc.text(`- Tỷ lệ hoàn thành: ${projects.length > 0 ? (completed / projects.length * 100).toFixed(1) : 0}%`);
    doc.text(`- Tổng kinh phí: ${totalBudget} đ`);
    doc.text(`- Đã chi tiêu: ${totalSpent} đ`);
    doc.text(`- Tỷ lệ sử dụng: ${totalBudget > 0 ? (totalSpent / totalBudget * 100).toFixed(1) : 0}%`);
    doc.text('');

    // Project list
    doc.text('DANH SÁCH ĐỀ TÀI CHI TIẾT:');
    projects.forEach((p, index) => {
      doc.text(`${index + 1}. ${p.code} - ${p.title}`);
      doc.text(`   Trạng thái: ${p.status} | Kinh phí: ${p.budgetApproved || 0} đ`);
      doc.text(`   Chủ nhiệm: ${p.leader.fullName} | Đơn vị: ${p.department?.name || '-'}`);
      doc.text('');
    });

    doc.text('---');
    doc.text(`Ngày tạo: ${new Date().toLocaleDateString('vi-VN')}`);
    doc.text('Sở Khoa học và Công nghệ Tây Ninh');

    doc.end();

    return outputPath;
  }
}
