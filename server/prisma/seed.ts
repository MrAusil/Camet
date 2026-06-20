import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Starting database seed...');

  // ─── Colleges ──────────────────────────────────────
  const colleges = await Promise.all([
    prisma.college.upsert({
      where: { slug: 'iit-delhi' },
      update: {},
      create: {
        name: 'Indian Institute of Technology Delhi',
        slug: 'iit-delhi',
        domain: 'iitd.ac.in',
        location: 'New Delhi, India',
        status: 'active',
      },
    }),
    prisma.college.upsert({
      where: { slug: 'iit-bombay' },
      update: {},
      create: {
        name: 'Indian Institute of Technology Bombay',
        slug: 'iit-bombay',
        domain: 'iitb.ac.in',
        location: 'Mumbai, India',
        status: 'active',
      },
    }),
    prisma.college.upsert({
      where: { slug: 'bits-pilani' },
      update: {},
      create: {
        name: 'Birla Institute of Technology and Science, Pilani',
        slug: 'bits-pilani',
        domain: 'pilani.bits-pilani.ac.in',
        location: 'Pilani, India',
        status: 'active',
      },
    }),
    prisma.college.upsert({
      where: { slug: 'nit-trichy' },
      update: {},
      create: {
        name: 'National Institute of Technology Tiruchirappalli',
        slug: 'nit-trichy',
        domain: 'nitt.edu',
        location: 'Tiruchirappalli, India',
        status: 'active',
      },
    }),
  ]);

  console.log(`  ✅ ${colleges.length} colleges seeded`);

  // ─── Admin User ────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@12345', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@camet.com' },
    update: {},
    create: {
      email: 'admin@camet.com',
      passwordHash: adminPassword,
      role: 'super_admin',
      status: 'active',
      isVerified: true,
      profile: {
        create: {
          displayName: 'CAMET Admin',
          username: 'camet_admin',
          bio: 'Platform administrator',
          skills: ['platform-management', 'moderation'],
        },
      },
    },
  });

  console.log(`  ✅ Admin user seeded (${admin.email})`);

  // ─── Test Students ─────────────────────────────────
  const studentPassword = await bcrypt.hash('Student@123', 12);

  const students = await Promise.all([
    prisma.user.upsert({
      where: { email: 'rahul@iitd.ac.in' },
      update: {},
      create: {
        email: 'rahul@iitd.ac.in',
        collegeEmail: 'rahul@iitd.ac.in',
        passwordHash: studentPassword,
        role: 'student',
        status: 'active',
        isVerified: true,
        profile: {
          create: {
            displayName: 'Rahul Sharma',
            username: 'rahul_sharma',
            bio: 'Full-stack developer and ML enthusiast',
            department: 'Computer Science',
            year: 3,
            collegeId: colleges[0]!.id,
            location: 'New Delhi',
            skills: ['react', 'node.js', 'python', 'tensorflow'],
            socialLinks: JSON.parse('{"github": "https://github.com/rahulsharma", "linkedin": "https://linkedin.com/in/rahulsharma"}'),
            portfolioLinks: JSON.parse('[{"title": "Portfolio", "url": "https://rahulsharma.dev"}]'),
            verificationStatus: 'verified',
          },
        },
      },
    }),
    prisma.user.upsert({
      where: { email: 'priya@iitb.ac.in' },
      update: {},
      create: {
        email: 'priya@iitb.ac.in',
        collegeEmail: 'priya@iitb.ac.in',
        passwordHash: studentPassword,
        role: 'freelancer',
        status: 'active',
        isVerified: true,
        profile: {
          create: {
            displayName: 'Priya Patel',
            username: 'priya_patel',
            bio: 'UI/UX designer with a passion for accessible design',
            department: 'Design',
            year: 4,
            collegeId: colleges[1]!.id,
            location: 'Mumbai',
            skills: ['figma', 'sketch', 'adobe-xd', 'css', 'accessibility'],
            verificationStatus: 'verified',
          },
        },
      },
    }),
    prisma.user.upsert({
      where: { email: 'arjun@pilani.bits-pilani.ac.in' },
      update: {},
      create: {
        email: 'arjun@pilani.bits-pilani.ac.in',
        collegeEmail: 'arjun@pilani.bits-pilani.ac.in',
        passwordHash: studentPassword,
        role: 'founder',
        status: 'active',
        isVerified: true,
        profile: {
          create: {
            displayName: 'Arjun Reddy',
            username: 'arjun_reddy',
            bio: 'Building the future of edtech. Co-founder at LearnFlow.',
            department: 'Electrical Engineering',
            year: 3,
            collegeId: colleges[2]!.id,
            location: 'Pilani',
            skills: ['entrepreneurship', 'product-management', 'react-native', 'firebase'],
            verificationStatus: 'verified',
          },
        },
      },
    }),
  ]);

  console.log(`  ✅ ${students.length} test students seeded`);
  console.log('\n🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
