import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function seed() {
  // Password for all fictional demo accounts: "Password123!"
  const hash = await bcrypt.hash('Password123!', 10);

  // 1. Internal Admin (SRS BR-02: never created via public registration)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@nexora.demo' },
    update: {},
    create: { email: 'admin@nexora.demo', passwordHash: hash, role: 'ADMIN' },
  });

  // 2. Categories (6 domains)
  const categoryList = [
    { name: 'Artificial Intelligence', slug: 'ai', description: 'Machine learning, computer vision, and NLP challenges.' },
    { name: 'Cybersecurity', slug: 'cybersecurity', description: 'Network defense, threat detection, and secure systems.' },
    { name: 'FinTech & Systems', slug: 'fintech', description: 'Scalable backends, fraud scoring, and ledger analytics.' },
    { name: 'IoT & Smart Cities', slug: 'iot', description: 'Embedded sensors, edge telemetry, and smart logistics.' },
    { name: 'HealthTech & BioSystems', slug: 'healthtech', description: 'Clinical workflows, triage tools, and medical imaging.' },
    { name: 'Green Energy & Sustainability', slug: 'greentech', description: 'Smart grids, solar forecasting, and energy analytics.' },
  ];
  const categories = {};
  for (const c of categoryList) {
    categories[c.slug] = await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }

  // 3. Fictional Companies (SRS 2.5: clearly labelled as fictional)
  const companySpecs = [
    {
      key: 'nimbus',
      email: 'nimbus@company.demo',
      profile: {
        companyName: 'Nimbus Cloud Labs (Fictional Demo)',
        industry: 'Cloud & AI Infrastructure',
        description: 'Fictional demonstration partner building cloud observability, anomaly detection, and developer automation.',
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
    {
      key: 'veridian',
      email: 'veridian@company.demo',
      profile: {
        companyName: 'Veridian Energy Grid (Fictional Demo)',
        industry: 'Smart Grid & Renewables',
        description: 'Fictional clean-tech partner optimizing solar microgrids and smart cold-chain telemetry.',
        website: 'https://veridian.example.com',
        location: 'Alexandria, Egypt',
        size: '200-500',
        registrationRef: 'DEMO-REG-1002',
        verificationStatus: 'APPROVED',
        verificationNotes: 'Verified industrial energy partner.',
        verifiedAt: new Date(),
        verifiedById: admin.id,
      },
    },
    {
      key: 'medipulse',
      email: 'medipulse@company.demo',
      profile: {
        companyName: 'MediPulse Diagnostics (Fictional Demo)',
        industry: 'HealthTech & Medical AI',
        description: 'Fictional healthcare technology firm building clinic triage tools and Arabic clinical NLP.',
        website: 'https://medipulse.example.com',
        location: 'New Cairo, Egypt',
        size: '50-200',
        registrationRef: 'DEMO-REG-1003',
        verificationStatus: 'APPROVED',
        verificationNotes: 'Verified healthcare partner.',
        verifiedAt: new Date(),
        verifiedById: admin.id,
      },
    },
    {
      key: 'paybridge',
      email: 'paybridge@company.demo',
      profile: {
        companyName: 'PayBridge Digital (Fictional Demo)',
        industry: 'FinTech & Risk Analytics',
        description: 'Fictional financial technology company researching invoice fraud detection and anti-phishing systems.',
        website: 'https://paybridge.example.com',
        location: 'Smart Village, Giza',
        size: '100-300',
        registrationRef: 'DEMO-REG-1004',
        verificationStatus: 'APPROVED',
        verificationNotes: 'Verified FinTech partner.',
        verifiedAt: new Date(),
        verifiedById: admin.id,
      },
    },
    {
      key: 'orion',
      email: 'pending@company.demo',
      profile: {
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
    {
      key: 'delta',
      email: 'delta@company.demo',
      profile: {
        companyName: 'Delta Logistics AI (Fictional Demo)',
        industry: 'Supply Chain & Fleet IoT',
        description: 'Fictional fleet routing startup requesting verification to publish IoT challenges.',
        website: 'https://delta.example.com',
        location: '10th of Ramadan City, Egypt',
        size: '10-50',
        registrationRef: 'DEMO-REG-2003',
        verificationStatus: 'PENDING',
      },
    },
  ];

  const companies = {};
  for (const spec of companySpecs) {
    companies[spec.key] = await prisma.user.upsert({
      where: { email: spec.email },
      update: {},
      create: {
        email: spec.email,
        passwordHash: hash,
        role: 'COMPANY',
        companyProfile: { create: spec.profile },
      },
      include: { companyProfile: true },
    });
  }

  // 4. Fictional Students (6 students)
  const studentSpecs = [
    {
      key: 'sara',
      email: 'student@nexora.demo',
      profile: {
        fullName: 'Sara Hassan (Fictional Demo)',
        university: 'Northstar Demo University (Fictional)',
        faculty: 'Computer Science & Information Systems',
        department: 'Computer Science',
        level: 'Senior (Year 4)',
        graduationYear: 2027,
        gpa: '3.75',
        specialization: 'Full-Stack & AI',
        skills: 'React, Node.js, MySQL, Python',
        bio: 'Fictional demo student leading Team Nova on cloud & security challenges.',
        portfolioLinks: 'https://github.com/example-student',
      },
    },
    {
      key: 'omar',
      email: 'member@nexora.demo',
      profile: {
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
    {
      key: 'youssef',
      email: 'youssef@nexora.demo',
      profile: {
        fullName: 'Youssef Adel (Fictional Demo)',
        university: 'Horizon Tech University (Fictional)',
        faculty: 'Engineering & Computing',
        department: 'Computer Science',
        level: 'Senior (Year 4)',
        graduationYear: 2027,
        gpa: '3.85',
        specialization: 'Machine Learning',
        skills: 'Python, PyTorch, SQL, FastAPI',
        bio: 'Fictional ML team leader interested in energy forecasting and FinTech.',
      },
    },
    {
      key: 'mariam',
      email: 'mariam@nexora.demo',
      profile: {
        fullName: 'Mariam Khaled (Fictional Demo)',
        university: 'Horizon Tech University (Fictional)',
        faculty: 'Engineering & Computing',
        department: 'Information Systems',
        level: 'Senior (Year 4)',
        graduationYear: 2027,
        gpa: '3.70',
        specialization: 'Data Engineering',
        skills: 'MySQL, Python, PowerBI, React',
        bio: 'Fictional data engineering student working on analytics pipelines.',
      },
    },
    {
      key: 'karim',
      email: 'karim@nexora.demo',
      profile: {
        fullName: 'Karim Nabil (Fictional Demo)',
        university: 'Delta Demo Institute (Fictional)',
        faculty: 'Computer & Systems Engineering',
        department: 'Network Technology',
        level: 'Senior (Year 4)',
        graduationYear: 2027,
        gpa: '3.52',
        specialization: 'Embedded & IoT',
        skills: 'C++, MQTT, Node.js, Linux',
        bio: 'Fictional IoT team leader building smart sensor prototypes.',
      },
    },
    {
      key: 'nour',
      email: 'nour@nexora.demo',
      profile: {
        fullName: 'Nour El-Din (Fictional Demo)',
        university: 'Northstar Demo University (Fictional)',
        faculty: 'Computer Science & Information Systems',
        department: 'Computer Science',
        level: 'Senior (Year 4)',
        graduationYear: 2027,
        gpa: '3.68',
        specialization: 'Frontend & UX',
        skills: 'React, Tailwind CSS, Figma, JavaScript',
        bio: 'Fictional UI engineer invited to collaborate on Team Nova.',
      },
    },
  ];

  const students = {};
  for (const spec of studentSpecs) {
    students[spec.key] = await prisma.user.upsert({
      where: { email: spec.email },
      update: {},
      create: {
        email: spec.email,
        passwordHash: hash,
        role: 'STUDENT',
        studentProfile: { create: spec.profile },
      },
      include: { studentProfile: true },
    });
  }

  // 5. Teams, 10 Challenges, Proposals, Sponsorships, Projects, Milestones, Reviews, Notifications, Reports
  const existingChallenges = await prisma.challenge.count();
  if (existingChallenges === 0) {
    const teamNova = await prisma.team.create({
      data: {
        name: 'Team Nova (Fictional Demo)',
        description: 'Senior graduation team building resilient cloud and security platforms.',
        university: 'Northstar Demo University (Fictional)',
        specialization: 'AI & Distributed Systems',
        maxSize: 5,
        creatorId: students.sara.studentProfile.id,
        members: {
          create: [
            { studentId: students.sara.studentProfile.id, role: 'LEADER' },
            { studentId: students.omar.studentProfile.id, role: 'MEMBER' },
          ],
        },
        invitations: {
          create: [{ invitedStudentId: students.nour.studentProfile.id, status: 'PENDING' }],
        },
      },
    });

    const teamApex = await prisma.team.create({
      data: {
        name: 'Team Apex (Fictional Demo)',
        description: 'Applied machine learning and data engineering graduation group.',
        university: 'Horizon Tech University (Fictional)',
        specialization: 'Applied AI & Analytics',
        maxSize: 4,
        creatorId: students.youssef.studentProfile.id,
        members: {
          create: [
            { studentId: students.youssef.studentProfile.id, role: 'LEADER' },
            { studentId: students.mariam.studentProfile.id, role: 'MEMBER' },
          ],
        },
      },
    });

    const teamCircuit = await prisma.team.create({
      data: {
        name: 'Team Circuit (Fictional Demo)',
        description: 'Embedded telemetry and healthcare software team.',
        university: 'Delta Demo Institute (Fictional)',
        specialization: 'IoT & Smart Systems',
        maxSize: 4,
        creatorId: students.karim.studentProfile.id,
        members: {
          create: [{ studentId: students.karim.studentProfile.id, role: 'LEADER' }],
        },
      },
    });

    const chSpecs = [
      {
        key: 'logAnomaly',
        companyId: companies.nimbus.companyProfile.id,
        categoryId: categories.ai.id,
        title: 'Automated Log Anomaly Detector (Fictional Demo)',
        summary: 'Detect unusual traffic spikes and error clusters from microservice logs in real time.',
        description: 'Build a lightweight pipeline that ingests JSON service logs, clusters recurring errors, and flags anomalies with explainable alerts for SRE teams.',
        deliverables: 'Working prototype, REST API, alert dashboard, and benchmark evaluation report.',
        requiredSkills: 'Python, Node.js, React, MySQL',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: daysFromNow(55),
        budgetMin: 15000,
        budgetMax: 30000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: true,
      },
      {
        key: 'zeroTrust',
        companyId: companies.nimbus.companyProfile.id,
        categoryId: categories.cybersecurity.id,
        title: 'Zero-Trust API Gateway Monitor (Fictional Demo)',
        summary: 'Visualize API token usage and detect brute-force or credential stuffing patterns.',
        description: 'Design an educational security dashboard that audits authentication endpoints, scores anomalous IP bursts, and alerts engineers in real time.',
        deliverables: 'Detection engine, React security console, and threat simulation test suite.',
        requiredSkills: 'Node.js, Security, Networking, React',
        difficulty: 'ADVANCED',
        visibility: 'PUBLIC',
        deadline: daysFromNow(45),
        budgetMin: 20000,
        budgetMax: 40000,
        teamSize: 5,
        status: 'OPEN',
        isFeatured: true,
      },
      {
        key: 'solarGrid',
        companyId: companies.veridian.companyProfile.id,
        categoryId: categories.greentech.id,
        title: 'Solar Microgrid Load Forecaster (Fictional Demo)',
        summary: 'Forecast 24-hour solar generation and building demand using weather and smart-meter feeds.',
        description: 'Create a forecasting service and operator dashboard that predicts peak power deficits and recommends battery discharge schedules for campus microgrids.',
        deliverables: 'Forecasting model, MySQL time-series pipeline, and React operator view.',
        requiredSkills: 'Python, Machine Learning, React, MySQL',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: daysFromNow(35),
        budgetMin: 25000,
        budgetMax: 45000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: true,
      },
      {
        key: 'triageQueue',
        companyId: companies.medipulse.companyProfile.id,
        categoryId: categories.healthtech.id,
        title: 'Clinic Triage Queue Optimizer (Fictional Demo)',
        summary: 'Reduce outpatient wait times with dynamic priority scheduling and live room availability.',
        description: 'Build a clean hospital reception portal that estimates consultation durations, prioritizes urgent symptoms, and displays live queue status.',
        deliverables: 'Full-stack web prototype, queue simulation dataset, and usability walkthrough.',
        requiredSkills: 'React, Node.js, MySQL, UX',
        difficulty: 'BEGINNER',
        visibility: 'PUBLIC',
        deadline: daysFromNow(50),
        budgetMin: 18000,
        budgetMax: 35000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: true,
      },
      {
        key: 'invoiceFraud',
        companyId: companies.paybridge.companyProfile.id,
        categoryId: categories.fintech.id,
        title: 'Real-Time Invoice Fraud Scorer (Fictional Demo)',
        summary: 'Flag duplicate vendor invoices, abnormal amounts, and suspicious bank-detail edits.',
        description: 'Develop an explainable risk-scoring API that evaluates incoming B2B invoices against historical vendor profiles and surfaces audit flags.',
        deliverables: 'Risk API, rule + ML scorer, audit dashboard, and synthetic test invoices.',
        requiredSkills: 'Node.js, Python, MySQL, FinTech',
        difficulty: 'ADVANCED',
        visibility: 'PUBLIC',
        deadline: daysFromNow(65),
        budgetMin: 30000,
        budgetMax: 50000,
        teamSize: 5,
        status: 'OPEN',
        isFeatured: false,
      },
      {
        key: 'coldChain',
        companyId: companies.veridian.companyProfile.id,
        categoryId: categories.iot.id,
        title: 'Smart Warehouse Cold-Chain Tracker (Fictional Demo)',
        summary: 'Monitor refrigerated storage units and trigger alerts before temperature excursions spoil stock.',
        description: 'Simulate IoT temperature/humidity sensors streaming over HTTP/MQTT into a Node.js collector with threshold rules and incident logs.',
        deliverables: 'Sensor simulator, ingestion backend, and live alert map.',
        requiredSkills: 'IoT, Node.js, MQTT, React',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: daysFromNow(40),
        budgetMin: 12000,
        budgetMax: 24000,
        teamSize: 3,
        status: 'OPEN',
        isFeatured: false,
      },
      {
        key: 'arabicMedical',
        companyId: companies.medipulse.companyProfile.id,
        categoryId: categories.ai.id,
        title: 'Bilingual Medical Discharge Summarizer (Fictional Demo)',
        summary: 'Turn structured clinical notes into patient-friendly Arabic and English care checklists.',
        description: 'Build an assistive tool that extracts medication schedules and follow-up warnings from sample synthetic discharge notes for readability testing.',
        deliverables: 'NLP service, web interface, and clinical readability benchmark.',
        requiredSkills: 'Python, NLP, React, API',
        difficulty: 'ADVANCED',
        visibility: 'PUBLIC',
        deadline: daysFromNow(70),
        budgetMin: 22000,
        budgetMax: 38000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: false,
      },
      {
        key: 'phishingSandbox',
        companyId: companies.paybridge.companyProfile.id,
        categoryId: categories.cybersecurity.id,
        title: 'Phishing URL Risk Analyzer (Fictional Demo)',
        summary: 'Inspect suspicious links for typosquatting, redirect chains, and certificate anomalies.',
        description: 'Mentorship-only challenge: create a lightweight link analyzer that scores URLs using lexical features and domain metadata without executing untrusted scripts.',
        deliverables: 'Analyzer API, browser-friendly checker UI, and evaluation metrics.',
        requiredSkills: 'Cybersecurity, Node.js, Python, Networking',
        difficulty: 'BEGINNER',
        visibility: 'PUBLIC',
        deadline: daysFromNow(30),
        budgetMin: null,
        budgetMax: null,
        teamSize: 3,
        status: 'OPEN',
        isFeatured: false,
      },
      {
        key: 'legacyErp',
        companyId: companies.nimbus.companyProfile.id,
        categoryId: categories.fintech.id,
        title: 'Legacy CSV-to-SQL Schema Migrator (Fictional Demo)',
        summary: 'Validate and migrate messy spreadsheet exports into normalized relational MySQL tables.',
        description: 'Closed showcase challenge for an automated data-cleaning wizard that detects encoding issues, duplicates, and broken foreign keys.',
        deliverables: 'CLI + web validation previewer.',
        requiredSkills: 'MySQL, Node.js, React',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: daysFromNow(15),
        budgetMin: 10000,
        budgetMax: 20000,
        teamSize: 3,
        status: 'CLOSED',
        isFeatured: false,
      },
      {
        key: 'edgeDraft',
        companyId: companies.nimbus.companyProfile.id,
        categoryId: categories.iot.id,
        title: 'Edge Telemetry Compression Study (Fictional Demo Draft)',
        summary: 'Compare lightweight compression formats for bandwidth-constrained cellular sensors.',
        description: 'Draft challenge prepared by Nimbus engineers to evaluate gzip vs zstd vs delta encoding on synthetic sensor payloads.',
        deliverables: 'Benchmark suite and report.',
        requiredSkills: 'Networking, Node.js, C++',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: daysFromNow(80),
        budgetMin: 15000,
        budgetMax: 25000,
        teamSize: 3,
        status: 'DRAFT',
        isFeatured: false,
      },
    ];

    const challenges = {};
    for (const { key, ...data } of chSpecs) {
      challenges[key] = await prisma.challenge.create({ data });
    }

    // Proposal 1: ACCEPTED -> ACCEPTED Sponsorship -> ACTIVE Project (with APPROVED, SUBMITTED, PENDING milestones)
    const prop1 = await prisma.proposal.create({
      data: {
        challengeId: challenges.logAnomaly.id,
        teamId: teamNova.id,
        description: 'Team Nova proposes a sliding-window anomaly scorer with a Node.js ingestion queue, MySQL incident store, and live React alert board.',
        status: 'ACCEPTED',
        feedback: 'Strong architecture and realistic milestone breakdown.',
      },
    });
    const sp1 = await prisma.sponsorship.create({
      data: {
        proposalId: prop1.id,
        supportType: 'Mentorship + Research Grant (Fictional Demo)',
        offeredAmount: 25000,
        terms: 'Fictional demo summary: bi-weekly SRE mentorship sessions and grant disbursed upon milestone completion.',
        expiryDate: daysFromNow(45),
        status: 'ACCEPTED',
      },
    });
    await prisma.project.create({
      data: {
        proposalId: prop1.id,
        sponsorshipId: sp1.id,
        title: 'Automated Log Anomaly Detector — Team Nova',
        status: 'ACTIVE',
        milestones: {
          create: [
            {
              title: 'Architecture & Dataset Setup',
              description: 'Finalize MySQL schema and synthetic JSON microservice log generator.',
              dueDate: daysFromNow(10),
              sortOrder: 1,
              status: 'APPROVED',
              submissionNotes: 'Schema and synthetic log generator uploaded and verified.',
              deliverableLink: 'https://github.com/example-student/milestone-1',
              reviewNotes: 'Clean schema and realistic traffic spikes — approved!',
            },
            {
              title: 'Anomaly Scoring Engine MVP',
              description: 'Implement rolling Z-score detector and REST ingestion endpoint.',
              dueDate: daysFromNow(22),
              sortOrder: 2,
              status: 'SUBMITTED',
              submissionNotes: 'Completed ingestion pipeline with 94% precision on synthetic bursts.',
              deliverableLink: 'https://github.com/example-student/milestone-2',
            },
            {
              title: 'Alert Dashboard & Final Report',
              description: 'Build interactive React alert triage view and write evaluation paper.',
              dueDate: daysFromNow(40),
              sortOrder: 3,
              status: 'PENDING',
            },
          ],
        },
      },
    });

    // Proposal 2: ACCEPTED -> ACCEPTED Sponsorship -> COMPLETED Project with Mutual Reviews!
    const prop2 = await prisma.proposal.create({
      data: {
        challengeId: challenges.solarGrid.id,
        teamId: teamApex.id,
        description: 'Team Apex combines gradient-boosted weather features with smart-meter history to forecast 24h net campus load.',
        status: 'ACCEPTED',
        feedback: 'Impressive baseline error rate and clear deployment plan.',
      },
    });
    const sp2 = await prisma.sponsorship.create({
      data: {
        proposalId: prop2.id,
        supportType: 'Hardware Credits + Stipend (Fictional Demo)',
        offeredAmount: 35000,
        terms: 'Fictional demo summary: cloud GPU credits plus graduation project stipend.',
        expiryDate: daysFromNow(30),
        status: 'ACCEPTED',
      },
    });
    await prisma.project.create({
      data: {
        proposalId: prop2.id,
        sponsorshipId: sp2.id,
        title: 'Solar Microgrid Load Forecaster — Team Apex',
        status: 'COMPLETED',
        completionNotes: 'All forecasting accuracy targets met under 4.2% MAPE. Excellent graduation team!',
        completedAt: new Date(),
        milestones: {
          create: [
            {
              title: 'Weather & Meter ETL Pipeline',
              description: 'Ingest historical hourly irradiance and campus load CSVs.',
              dueDate: daysFromNow(-14),
              sortOrder: 1,
              status: 'APPROVED',
              submissionNotes: 'Automated ETL pipeline and cleaned 18-month synthetic dataset.',
              deliverableLink: 'https://github.com/example-apex/etl',
              reviewNotes: 'Approved.',
            },
            {
              title: 'Forecasting API & Operator Dashboard',
              description: 'Serve 24-hour predictions with battery discharge recommendations.',
              dueDate: daysFromNow(-3),
              sortOrder: 2,
              status: 'APPROVED',
              submissionNotes: 'Deployed demo API and operator dashboard.',
              deliverableLink: 'https://github.com/example-apex/dashboard',
              reviewNotes: 'Outstanding work — approved!',
            },
          ],
        },
        reviews: {
          create: [
            {
              reviewerId: companies.veridian.id,
              rating: 5,
              comment: 'Team Apex delivered ahead of schedule with crystal-clear engineering documentation.',
            },
            {
              reviewerId: students.youssef.id,
              rating: 5,
              comment: 'Veridian engineers gave super practical feedback on real grid constraints.',
            },
          ],
        },
      },
    });

    // Proposal 3: ACCEPTED + PENDING Sponsorship Offer (so Team Nova leader can Accept/Decline!)
    const prop3 = await prisma.proposal.create({
      data: {
        challengeId: challenges.zeroTrust.id,
        teamId: teamNova.id,
        description: 'We propose a lightweight Express telemetry collector paired with sliding-window rate heuristics and a real-time token audit console.',
        status: 'ACCEPTED',
        isConfidential: true,
        feedback: 'Great fit for our security track — sending a sponsorship offer now!',
      },
    });
    await prisma.sponsorship.create({
      data: {
        proposalId: prop3.id,
        supportType: 'Security Mentorship + Award Grant (Fictional Demo)',
        offeredAmount: 28000,
        terms: 'Fictional demo summary: weekly security architecture reviews and completion grant.',
        expiryDate: daysFromNow(20),
        status: 'PENDING',
      },
    });

    // Proposal 4: UNDER_REVIEW
    await prisma.proposal.create({
      data: {
        challengeId: challenges.invoiceFraud.id,
        teamId: teamApex.id,
        description: 'Hybrid rules + isolation forest anomaly scorer with vendor bank-account change verification.',
        status: 'UNDER_REVIEW',
        feedback: 'Shortlisted — reviewing your feature engineering section with our risk team.',
      },
    });

    // Proposal 5: SUBMITTED (awaiting review)
    await prisma.proposal.create({
      data: {
        challengeId: challenges.triageQueue.id,
        teamId: teamCircuit.id,
        description: 'Priority queue scheduler built with React + Node.js featuring live waiting-room board and urgency scoring.',
        status: 'SUBMITTED',
      },
    });

    // Proposal 6: SUBMITTED (confidential)
    await prisma.proposal.create({
      data: {
        challengeId: challenges.arabicMedical.id,
        teamId: teamNova.id,
        description: 'Confidential prototype proposal for bilingual medication checklist extraction with doctor verification step.',
        status: 'SUBMITTED',
        isConfidential: true,
      },
    });

    // Sample Notifications
    await prisma.notification.createMany({
      data: [
        {
          userId: students.sara.id,
          type: 'SPONSORSHIP_OFFER',
          title: 'New Sponsorship Offer Received',
          message: 'Nimbus Cloud Labs sent a pending sponsorship offer for "Zero-Trust API Gateway Monitor".',
          link: '/proposals',
          isRead: false,
        },
        {
          userId: students.sara.id,
          type: 'MILESTONE_REVIEWED',
          title: 'Milestone Approved',
          message: '"Architecture & Dataset Setup" was approved by Nimbus Cloud Labs.',
          link: '/projects',
          isRead: true,
        },
        {
          userId: companies.nimbus.id,
          type: 'MILESTONE_SUBMITTED',
          title: 'Milestone Update Submitted',
          message: 'Team Nova submitted progress for "Anomaly Scoring Engine MVP".',
          link: '/projects',
          isRead: false,
        },
        {
          userId: admin.id,
          type: 'COMPANY_VERIFICATION',
          title: '2 Companies Awaiting Verification',
          message: 'Orion Robotics and Delta Logistics AI are waiting in the verification queue.',
          link: '/admin',
          isRead: false,
        },
      ],
    });

    // Sample Moderation Reports for Admin Queue
    await prisma.report.createMany({
      data: [
        {
          reporterId: students.omar.id,
          targetType: 'CHALLENGE',
          targetId: challenges.phishingSandbox.id,
          reason: 'Clarify dataset usage rules',
          description: 'Please confirm whether synthetic phishing URLs should be provided by the company.',
          status: 'OPEN',
        },
        {
          reporterId: companies.nimbus.id,
          targetType: 'COMPANY',
          targetId: companies.orion.companyProfile.id,
          reason: 'Verify registration reference',
          description: 'Sample moderation entry in review to demonstrate Admin report workflow.',
          status: 'UNDER_REVIEW',
          resolutionNotes: 'Checking registration reference document.',
        },
      ],
    });
  }

  console.log('NEXORA seed completed (6 categories, 6 companies, 6 students, 3 teams, 10 challenges, 6 proposals, 2 projects).');
  console.log('Demo accounts (password: Password123!):');
  console.log('  Admin:     admin@nexora.demo');
  console.log('  Companies: nimbus@company.demo, veridian@company.demo, medipulse@company.demo, paybridge@company.demo, pending@company.demo');
  console.log('  Students:  student@nexora.demo, member@nexora.demo, youssef@nexora.demo, mariam@nexora.demo, karim@nexora.demo, nour@nexora.demo');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
