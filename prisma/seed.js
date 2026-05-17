const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

// Simple password hashing (use bcrypt in production)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function main() {
  console.log('Seeding database...');

  // 1. Create default admin
  const admin = await prisma.admin.upsert({
    where: { email: 'admin@jokibilhaq.site' },
    update: {},
    create: {
      email: 'admin@jokibilhaq.site',
      password: hashPassword('admin123'), // Change in production!
      name: 'Super Admin',
      role: 'SUPER_ADMIN',
    },
  });
  console.log('Created admin:', admin.email);

  // 2. Create default packages
  const packages = [
    {
      name: 'Bimbingan Skripsi Intensif',
      description: 'Paket pendampingan Bab 1-3 dengan revisi tak terbatas. Cocok untuk mahasiswa yang butuh bimbingan mendalam.',
      price: 1500000,
      dpPercentage: 50,
      isActive: true,
      isBestSeller: true,
      features: JSON.stringify([
        'Bimbingan Bab 1-3',
        'Revisi tak terbatas',
        'Konsultasi WhatsApp 24/7',
        'Garansi ACC dosen',
        'Free referensi jurnal'
      ]),
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA7EENK1FRIOsGhMOcBQ-J_dDPNPCZX-3WaKzw14fwVRDb7UrOsJUtWYqcE61dmU1oxFzhu5KbRxuFZldZ5Ki-uESbAFCMGzgx2tGD_SQBooZ7v6ltB51UeQEjX6JJf89bPr6cb1ihnCBkLCdLWLxcOwOyJMup-WDiG5jMxhouUHuN-nqIFLJts6b4mLYkaWa-Dqwv3D-3pJfyfqUT0cAGxXFIZqaQtUXSYz1NB9zy8NwweOu-MjTwITOcirm9su2UXyEMLgusJ7Q89',
    },
    {
      name: 'Pembuatan Aplikasi Skripsi',
      description: 'Pembuatan aplikasi web/mobile untuk skripsi informatika. Lengkap dengan source code dan dokumentasi.',
      price: 2500000,
      dpPercentage: 50,
      isActive: true,
      isBestSeller: false,
      features: JSON.stringify([
        'Aplikasi Web/Mobile',
        'Source code lengkap',
        'Dokumentasi teknis',
        'Video demo',
        'Support deployment'
      ]),
      imageUrl: null,
    },
    {
      name: 'Paket Hemat - Konsultasi',
      description: 'Konsultasi online untuk review dan perbaikan skripsi yang sudah ada.',
      price: 500000,
      dpPercentage: 100,
      isActive: true,
      isBestSeller: false,
      features: JSON.stringify([
        'Review skripsi',
        '3x sesi konsultasi',
        'Feedback detail',
        'Via Zoom/Google Meet'
      ]),
      imageUrl: null,
    },
  ];

  for (const pkg of packages) {
    await prisma.package.upsert({
      where: { id: pkg.name.toLowerCase().replace(/\s+/g, '-') },
      update: pkg,
      create: pkg,
    });
  }
  console.log('Created', packages.length, 'packages');

  // 3. Create default site content
  const contents = [
    { key: 'hero_title', value: 'Tugas & Skripsi Bikin Stres? Kami Bantu Sampai Beres.', type: 'TEXT' },
    { key: 'hero_subtitle', value: 'Pendampingan tugas, pembuatan aplikasi web skripsi, sistem informasi, dan revisi akademik. Dijamin aman, dosen-friendly, dan bebas drama.', type: 'TEXT' },
    { key: 'hero_cta', value: 'Konsultasi Gratis Sekarang', type: 'TEXT' },
    { key: 'services', value: JSON.stringify([
      { icon: 'edit_document', title: 'Bimbingan Skripsi', desc: 'Pendampingan dari proposal hingga sidang' },
      { icon: 'code', title: 'Pembuatan Aplikasi', desc: 'Web app, mobile app, sistem informasi' },
      { icon: 'rate_review', title: 'Revisi & Review', desc: 'Perbaikan dan review tugas akademik' },
    ]), type: 'JSON' },
    { key: 'testimonials', value: JSON.stringify([
      { name: 'Budi Santoso', university: 'Universitas Indonesia', text: 'Sangat membantu! Skripsi saya ACC dalam 2 bulan.', rating: 5 },
      { name: 'Dewi Lestari', university: 'ITB', text: 'Aplikasi skripsi dibuat dengan sangat profesional.', rating: 5 },
    ]), type: 'JSON' },
  ];

  for (const content of contents) {
    await prisma.siteContent.upsert({
      where: { key: content.key },
      update: { value: content.value, type: content.type },
      create: content,
    });
  }
  console.log('Created', contents.length, 'site contents');

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
