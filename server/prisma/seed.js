import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  // Password for all fictional demo accounts: "Password123!"
  const hash = await bcrypt.hash('Password123!', 10);

  // 1. Internal Admin (SRS BR-02: never created via public registration)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@nexora.demo' },
    update: {},
    create: { email: 'admin@nexora.demo', passwordHash: hash, role: 'ADMIN' },
  });

  // 2. Categories
  const categoryList = [
    { name: 'Artificial Intelligence', slug: 'ai', description: 'Machine learning, vision, and NLP challenges.' },
    { name: 'Cybersecurity', slug: 'cybersecurity', description: 'Network defense, threat detection, and secure systems.' },
    { name: 'FinTech & Systems', slug: 'fintech', description: 'Scalable backends, analytics, and payment workflows.' },
    { name: 'IoT & Smart Cities', slug: 'iot', description: 'Embedded sensors, edge computing, and smart logistics.' },
  ];
  const categories = {};
  for (const c of categoryList) {
    categories[c.slug] = await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }

  // 3. Fictional Companies (SRS 2.5: clearly labelled as fictional)
  const companyUser1 = await prisma.user.upsert({
    where: { email: 'nimbus@company.demo' },
    update: {},
    create: {
      email: 'nimbus@company.demo',
      passwordHash: hash,
      role: 'COMPANY',
      companyProfile: {
        create: {
          companyName: 'Nimbus Cloud Labs (Fictional Demo)',
          industry: 'Cloud & AI Infrastructure',
          description: 'Fictional demonstration partner building cloud telemetry and automation tools.',
          website: 'https://nimbus.example.com',
          location: 'Cairo, Egypt',
          size: '50-200',
          registrationRef: 'DEMO-REG-1001',
          verificationStatus: 'APPROVED',
          verificationNotes: 'Verified during demo seed.',
          verifiedAt: new Date(),
          verifiedById: admin.id,
        },
      },
    },
    include: { companyProfile: true },
  });

  await prisma.user.upsert({
    where: { email: 'pending@company.demo' },
    update: {},
    create: {
      email: 'pending@company.demo',
      passwordHash: hash,
      role: 'COMPANY',
      companyProfile: {
        create: {
          companyName: 'Orion Robotics (Fictional Demo)',
          industry: 'Industrial Robotics',
          description: 'Fictional demonstration company awaiting admin verification.',
          website: 'https://orion.example.com',
          location: 'Giza, Egypt',
          size: '10-50',
          registrationRef: 'DEMO-REG-2002',
          verificationStatus: 'PENDING',
        },
      },
    },
  });

  // 4. Fictional Students
  const student1 = await prisma.user.upsert({
    where: { email: 'student@nexora.demo' },
    update: {},
    create: {
      email: 'student@nexora.demo',
      passwordHash: hash,
      role: 'STUDENT',
      studentProfile: {
        create: {
          fullName: 'Sara Hassan (Fictional Demo)',
          university: 'Northstar Demo University (Fictional)',
          faculty: 'Computer Science & Information Systems',
          department: 'Computer Science',
          level: 'Senior (Year 4)',
          graduationYear: 2027,
          gpa: '3.75',
          specialization: 'Full-Stack & AI',
          skills: 'React, Node.js, MySQL, Python',
          bio: 'Fictional demo student leading a graduation project team.',
          portfolioLinks: 'https://github.com/example-student',
        },
      },
    },
    include: { studentProfile: true },
  });

  const student2 = await prisma.user.upsert({
    where: { email: 'member@nexora.demo' },
    update: {},
    create: {
      email: 'member@nexora.demo',
      passwordHash: hash,
      role: 'STUDENT',
      studentProfile: {
        create: {
          fullName: 'Omar Tarek (Fictional Demo)',
          university: 'Northstar Demo University (Fictional)',
          faculty: 'Computer Science & Information Systems',
          department: 'Network Technology',
          level: 'Senior (Year 4)',
          graduationYear: 2027,
          gpa: '3.60',
          specialization: 'Network Security',
          skills: 'Linux, Docker, Security, Node.js',
          bio: 'Fictional demo teammate focused on security and networking.',
        },
      },
    },
    include: { studentProfile: true },
  });

  // 5. Demo Team + Challenges + Active Sponsored Project (only if empty)
  const existingChallenges = await prisma.challenge.count();
  if (existingChallenges === 0) {
    const team = await prisma.team.create({
      data: {
        name: 'Team Nova (Fictional Demo)',
        description: 'Senior graduation team building real-world systems.',
        university: 'Northstar Demo University (Fictional)',
        specialization: 'AI & Distributed Systems',
        maxSize: 5,
        creatorId: student1.studentProfile.id,
        members: {
          create: [
            { studentId: student1.studentProfile.id, role: 'LEADER' },
            { studentId: student2.studentProfile.id, role: 'MEMBER' },
          ],
        },
      },
    });

    const futureDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
    const ch1 = await prisma.challenge.create({
      data: {
        companyId: companyUser1.companyProfile.id,
        categoryId: categories.ai.id,
        title: 'Automated Log Anomaly Detector (Fictional Demo)',
        summary: 'Detect unusual traffic spikes and error clusters from microservice logs in real time.',
        description: 'Build a lightweight pipeline that ingests JSON service logs, clusters recurring errors, and flags anomalies with explainable alerts.',
        deliverables: 'Working prototype, REST API, dashboard, and evaluation report.',
        requiredSkills: 'Python, Node.js, React, MySQL',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: futureDate,
        budgetMin: 15000,
        budgetMax: 30000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: true,
      },
    });

    await prisma.challenge.create({
      data: {
        companyId: companyUser1.companyProfile.id,
        categoryId: categories.cybersecurity.id,
        title: 'Zero-Trust API Gateway Monitor (Fictional Demo)',
        summary: 'Visualize API token usage and detect brute-force or credential stuffing patterns.',
        description: 'Design an educational security dashboard that audits authentication endpoints and alerts engineers about suspicious access bursts.',
        deliverables: 'Security engine, React dashboard, and documentation.',
        requiredSkills: 'Node.js, Security, Networking, React',
        difficulty: 'ADVANCED',
        visibility: 'PUBLIC',
        deadline: futureDate,
        budgetMin: 20000,
        budgetMax: 40000,
        teamSize: 5,
        status: 'OPEN',
        isFeatured: true,
      },
    });

    // Seed one accepted proposal -> accepted sponsorship -> active project with milestones
    const proposal = await prisma.proposal.create({
      data: {
        challengeId: ch1.id,
        teamId: team.id,
        description: 'Our team proposes a hybrid sliding-window detector with a Node.js ingestion service and React alert board.',
        status: 'ACCEPTED',
        feedback: 'Strong architecture and clear milestone breakdown.',
      },
    });

    const sponsorship = await prisma.sponsorship.create({
      data: {
        proposalId: proposal.id,
        supportType: 'Mentorship + Research Grant (Fictional Demo)',
        offeredAmount: 25000,
        terms: 'Fictional demo summary: bi-weekly mentorship sessions and grant disbursed upon milestone completion.',
        expiryDate: futureDate,
        status: 'ACCEPTED',
      },
    });

    await prisma.project.create({
      data: {
        proposalId: proposal.id,
        sponsorshipId: sponsorship.id,
        title: 'Automated Log Anomaly Detector — Team Nova',
        status: 'ACTIVE',
        milestones: {
          create: [
            {
              title: 'Architecture & Dataset Setup',
              description: 'Finalize database schema and synthetic log generator.',
              dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
              sortOrder: 1,
              status: 'APPROVED',
              submissionNotes: 'Schema and sample log generator uploaded.',
              deliverableLink: 'https://github.com/example-student/milestone-1',
              reviewNotes: 'Looks great — approved!',
            },
            {
              title: 'Anomaly Detection MVP',
              description: 'Implement anomaly scoring service and alert view.',
              dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              sortOrder: 2,
              status: 'PENDING',
            },
          ],
        },
      },
    });
  }

  console.log('NEXORA seed completed.');
  console.log('Demo accounts (password: Password123!):');
  console.log('  Admin:   admin@nexora.demo');
  console.log('  Company: nimbus@company.demo (approved), pending@company.demo (pending)');
  console.log('  Student: student@nexora.demo (leader), member@nexora.demo (member)');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
