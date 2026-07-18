import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Departments
  await prisma.department.createMany({
    data: [
      { name: 'Văn phòng', code: 'VP', directorId: null },
      { name: 'Phòng Quản lý Khoa học', code: 'QLKH', directorId: null },
      { name: 'Phòng Hợp tác Quốc tế', code: 'HCTQ', directorId: null },
      { name: 'Phòng Khoa học Công nghệ', code: 'KHCT', directorId: null },
      { name: 'Phòng Tổ chức - Hành chính', code: 'TCHC', directorId: null },
      { name: 'Phòng Tài chính - Kế toán', code: 'TC-KT', directorId: null },
      { name: 'Ban Chỉ đạo', code: 'BCD', directorId: null },
      { name: 'Khảo thí và Đánh giá chất lượng', code: 'KTDCL', directorId: null },
      { name: 'Thanh tra - Pháp chế', code: 'TT-PC', directorId: null },
    ],
    skipDuplicates: true,
  });

  // Super Admin
  const adminPassword = await require('bcrypt').hash('Admin@123456', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sohcn-tayninh.gov.vn' },
    update: {},
    create: {
      email: 'admin@sohcn-tayninh.gov.vn',
      password: adminPassword,
      fullName: 'Quản trị viên',
      role: 'SUPER_ADMIN',
      departmentId: 1,
    },
  });

  console.log('✅ Created super admin:', admin.email);

  // Sample users
  const sampleUsers = [
    { email: 'director@sohcn-tayninh.gov.vn', fullName: 'Giám đốc Sở', role: 'DIRECTOR' as any, departmentId: 1 },
    { email: 'deputy@sohcn-tayninh.gov.vn', fullName: 'Phó Giám đốc', role: 'DEPUTY_DIRECTOR' as any, departmentId: 1 },
    { email: 'dept-head@sohcn-tayninh.gov.vn', fullName: 'Trưởng phòng QLKH', role: 'DEPARTMENT_HEAD' as any, departmentId: 2 },
    { email: 'project-leader@sohcn-tayninh.gov.vn', fullName: 'GS.TS. Nguyễn Văn A', role: 'PROJECT_LEADER' as any, departmentId: 2 },
    { email: 'member@sohcn-tayninh.gov.vn', fullName: 'TS. Trần Thị B', role: 'MEMBER' as any, departmentId: 2 },
    { email: 'finance@sohcn-tayninh.gov.vn', fullName: 'Giáo viên Tài chính', role: 'FINANCE' as any, departmentId: 6 },
    { email: 'reviewer@sohcn-tayninh.gov.vn', fullName: 'GS.TS. Lê Văn C', role: 'REVIEW_PANEL' as any, departmentId: null },
    { email: 'viewer@sohcn-tayninh.gov.vn', fullName: 'Nhân viên Xem', role: 'VIEWER' as any, departmentId: 5 },
  ];

  for (const user of sampleUsers) {
    const password = await require('bcrypt').hash('Password@123', 12);
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        ...user,
        password,
        phone: '0901234567',
      },
    });
    console.log('✅ Created user:', user.email);
  }

  // Sample project
  await prisma.project.createMany({
    data: [
      {
        code: 'TN.2026.001',
        title: 'Nghiên cứu ứng dụng công nghệ sinh học trong trồng trọt tại tỉnh Tây Ninh',
        description: 'Đề tài nghiên cứu ứng dụng công nghệ sinh học...',
        type: 'PROVINCIAL',
        field: 'Công nghệ sinh học',
        leaderId: admin.id,
        departmentId: 2,
        status: 'IN_PROGRESS',
        startDate: new Date('2026-01-01'),
        endDate: new Date('2026-12-31'),
        budgetPlanned: 50000000,
        budgetApproved: 45000000,
        budgetSpent: 15000000,
      },
      {
        code: 'TN.2026.002',
        title: 'Đề tài nghiên cứu biến đổi khí hậu và tác động đến nông nghiệp',
        description: 'Nghiên cứu tác động của biến đổi khí hậu...',
        type: 'PROVINCIAL',
        field: 'Môi trường',
        leaderId: admin.id,
        departmentId: 2,
        status: 'APPROVED',
        startDate: new Date('2026-03-01'),
        endDate: new Date('2027-02-28'),
        budgetPlanned: 80000000,
        budgetApproved: 75000000,
        budgetSpent: 0,
      },
      {
        code: 'TN.2026.003',
        title: 'Nghiên cứu phát triển nguồn nhân lực công nghệ thông tin',
        description: 'Phát triển nguồn nhân lực CNTT...',
        type: 'INSTITUTION',
        field: 'Công nghệ thông tin',
        leaderId: admin.id,
        departmentId: 2,
        status: 'COMPLETED',
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-12-31'),
        completedAt: new Date('2025-12-15'),
        budgetPlanned: 30000000,
        budgetApproved: 28000000,
        budgetSpent: 27500000,
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Created sample projects');

  // Sample budget plans for first project
  await prisma.budgetPlan.createMany({
    data: [
      {
        projectId: 1,
        lineName: 'Nhân sự',
        category: 'Chi thường xuyên',
        plannedAmount: 20000000,
        approvedAmount: 18000000,
        spentAmount: 8000000,
      },
      {
        projectId: 1,
        lineName: 'Thiết bị',
        category: 'Chi đầu tư',
        plannedAmount: 15000000,
        approvedAmount: 15000000,
        spentAmount: 5000000,
      },
      {
        projectId: 1,
        lineName: 'Vận hành',
        category: 'Chi thường xuyên',
        plannedAmount: 10000000,
        approvedAmount: 12000000,
        spentAmount: 2000000,
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Created sample budget plans');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
