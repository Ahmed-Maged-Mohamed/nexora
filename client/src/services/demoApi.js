// Browser-only demo backend used ONLY when built with VITE_DEMO_MODE=true (GitHub Pages).
// Normal runs talk directly to the real Node.js + Express + MySQL server.

const STORAGE_KEY = 'nexora_demo_db_v2';
const USER_KEY = 'nexora_demo_user_id';

function futureIso(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function createInitialDb() {
  const now = new Date().toISOString();
  return {
    nextId: 200,
    users: [
      { id: 1, email: 'admin@nexora.demo', password: 'Password123!', role: 'ADMIN', status: 'ACTIVE', createdAt: now },
      {
        id: 2,
        email: 'nimbus@company.demo',
        password: 'Password123!',
        role: 'COMPANY',
        status: 'ACTIVE',
        createdAt: now,
        companyProfile: {
          id: 1,
          userId: 2,
          companyName: 'Nimbus Cloud Labs (Fictional Demo)',
          industry: 'Cloud & AI Infrastructure',
          description: 'Fictional demonstration partner building cloud observability, anomaly detection, and developer automation.',
          website: 'https://nimbus.example.com',
          location: 'Cairo, Egypt',
          size: '50-200',
          registrationRef: 'DEMO-REG-1001',
          verificationStatus: 'APPROVED',
          verificationNotes: 'Verified during demo seed.',
          verifiedAt: now,
          verifiedById: 1,
        },
      },
      {
        id: 3,
        email: 'pending@company.demo',
        password: 'Password123!',
        role: 'COMPANY',
        status: 'ACTIVE',
        createdAt: now,
        companyProfile: {
          id: 2,
          userId: 3,
          companyName: 'Orion Robotics (Fictional Demo)',
          industry: 'Industrial Robotics',
          description: 'Fictional demonstration company awaiting admin verification.',
          website: 'https://orion.example.com',
          location: 'Giza, Egypt',
          size: '10-50',
          registrationRef: 'DEMO-REG-2002',
          verificationStatus: 'PENDING',
          verificationNotes: '',
          verifiedAt: null,
          verifiedById: null,
        },
      },
      {
        id: 6,
        email: 'veridian@company.demo',
        password: 'Password123!',
        role: 'COMPANY',
        status: 'ACTIVE',
        createdAt: now,
        companyProfile: {
          id: 3,
          userId: 6,
          companyName: 'Veridian Energy Grid (Fictional Demo)',
          industry: 'Smart Grid & Renewables',
          description: 'Fictional clean-tech partner optimizing solar microgrids and smart cold-chain telemetry.',
          website: 'https://veridian.example.com',
          location: 'Alexandria, Egypt',
          size: '200-500',
          registrationRef: 'DEMO-REG-1002',
          verificationStatus: 'APPROVED',
          verificationNotes: 'Verified industrial energy partner.',
          verifiedAt: now,
          verifiedById: 1,
        },
      },
      {
        id: 7,
        email: 'medipulse@company.demo',
        password: 'Password123!',
        role: 'COMPANY',
        status: 'ACTIVE',
        createdAt: now,
        companyProfile: {
          id: 4,
          userId: 7,
          companyName: 'MediPulse Diagnostics (Fictional Demo)',
          industry: 'HealthTech & Medical AI',
          description: 'Fictional healthcare technology firm building clinic triage tools and bilingual clinical NLP.',
          website: 'https://medipulse.example.com',
          location: 'New Cairo, Egypt',
          size: '50-200',
          registrationRef: 'DEMO-REG-1003',
          verificationStatus: 'APPROVED',
          verificationNotes: 'Verified healthcare partner.',
          verifiedAt: now,
          verifiedById: 1,
        },
      },
      {
        id: 8,
        email: 'paybridge@company.demo',
        password: 'Password123!',
        role: 'COMPANY',
        status: 'ACTIVE',
        createdAt: now,
        companyProfile: {
          id: 5,
          userId: 8,
          companyName: 'PayBridge Digital (Fictional Demo)',
          industry: 'FinTech & Risk Analytics',
          description: 'Fictional financial technology company researching invoice fraud detection and anti-phishing systems.',
          website: 'https://paybridge.example.com',
          location: 'Smart Village, Giza',
          size: '100-300',
          registrationRef: 'DEMO-REG-1004',
          verificationStatus: 'APPROVED',
          verificationNotes: 'Verified FinTech partner.',
          verifiedAt: now,
          verifiedById: 1,
        },
      },
      {
        id: 9,
        email: 'delta@company.demo',
        password: 'Password123!',
        role: 'COMPANY',
        status: 'ACTIVE',
        createdAt: now,
        companyProfile: {
          id: 6,
          userId: 9,
          companyName: 'Delta Logistics AI (Fictional Demo)',
          industry: 'Supply Chain & Fleet IoT',
          description: 'Fictional fleet routing startup requesting verification to publish IoT challenges.',
          website: 'https://delta.example.com',
          location: '10th of Ramadan City, Egypt',
          size: '10-50',
          registrationRef: 'DEMO-REG-2003',
          verificationStatus: 'PENDING',
          verificationNotes: '',
          verifiedAt: null,
          verifiedById: null,
        },
      },
      {
        id: 4,
        email: 'student@nexora.demo',
        password: 'Password123!',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: now,
        studentProfile: {
          id: 1,
          userId: 4,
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
        id: 5,
        email: 'member@nexora.demo',
        password: 'Password123!',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: now,
        studentProfile: {
          id: 2,
          userId: 5,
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
          portfolioLinks: '',
        },
      },
      {
        id: 10,
        email: 'youssef@nexora.demo',
        password: 'Password123!',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: now,
        studentProfile: {
          id: 3,
          userId: 10,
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
          portfolioLinks: '',
        },
      },
      {
        id: 11,
        email: 'mariam@nexora.demo',
        password: 'Password123!',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: now,
        studentProfile: {
          id: 4,
          userId: 11,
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
          portfolioLinks: '',
        },
      },
      {
        id: 12,
        email: 'karim@nexora.demo',
        password: 'Password123!',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: now,
        studentProfile: {
          id: 5,
          userId: 12,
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
          portfolioLinks: '',
        },
      },
      {
        id: 13,
        email: 'nour@nexora.demo',
        password: 'Password123!',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: now,
        studentProfile: {
          id: 6,
          userId: 13,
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
          portfolioLinks: '',
        },
      },
    ],
    categories: [
      { id: 1, name: 'Artificial Intelligence', slug: 'ai', description: 'Machine learning, computer vision, and NLP challenges.', isActive: true },
      { id: 2, name: 'Cybersecurity', slug: 'cybersecurity', description: 'Network defense, threat detection, and secure systems.', isActive: true },
      { id: 3, name: 'FinTech & Systems', slug: 'fintech', description: 'Scalable backends, fraud scoring, and ledger analytics.', isActive: true },
      { id: 4, name: 'IoT & Smart Cities', slug: 'iot', description: 'Embedded sensors, edge telemetry, and smart logistics.', isActive: true },
      { id: 5, name: 'HealthTech & BioSystems', slug: 'healthtech', description: 'Clinical workflows, triage tools, and medical imaging.', isActive: true },
      { id: 6, name: 'Green Energy & Sustainability', slug: 'greentech', description: 'Smart grids, solar forecasting, and energy analytics.', isActive: true },
    ],
    teams: [
      {
        id: 1,
        name: 'Team Nova (Fictional Demo)',
        description: 'Senior graduation team building resilient cloud and security platforms.',
        university: 'Northstar Demo University (Fictional)',
        specialization: 'AI & Distributed Systems',
        maxSize: 5,
        creatorId: 1,
        members: [
          { id: 1, teamId: 1, studentId: 1, role: 'LEADER' },
          { id: 2, teamId: 1, studentId: 2, role: 'MEMBER' },
        ],
        invitations: [
          { id: 1, teamId: 1, invitedStudentId: 6, status: 'PENDING' },
        ],
      },
      {
        id: 2,
        name: 'Team Apex (Fictional Demo)',
        description: 'Applied machine learning and data engineering graduation group.',
        university: 'Horizon Tech University (Fictional)',
        specialization: 'Applied AI & Analytics',
        maxSize: 4,
        creatorId: 3,
        members: [
          { id: 3, teamId: 2, studentId: 3, role: 'LEADER' },
          { id: 4, teamId: 2, studentId: 4, role: 'MEMBER' },
        ],
        invitations: [],
      },
      {
        id: 3,
        name: 'Team Circuit (Fictional Demo)',
        description: 'Embedded telemetry and healthcare software team.',
        university: 'Delta Demo Institute (Fictional)',
        specialization: 'IoT & Smart Systems',
        maxSize: 4,
        creatorId: 5,
        members: [{ id: 5, teamId: 3, studentId: 5, role: 'LEADER' }],
        invitations: [],
      },
    ],
    challenges: [
      {
        id: 1,
        companyId: 1,
        categoryId: 1,
        title: 'Automated Log Anomaly Detector (Fictional Demo)',
        summary: 'Detect unusual traffic spikes and error clusters from microservice logs in real time.',
        description: 'Build a lightweight pipeline that ingests JSON service logs, clusters recurring errors, and flags anomalies with explainable alerts for SRE teams.',
        deliverables: 'Working prototype, REST API, alert dashboard, and benchmark evaluation report.',
        requiredSkills: 'Python, Node.js, React, MySQL',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: futureIso(55),
        budgetMin: 15000,
        budgetMax: 30000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: true,
        createdAt: now,
      },
      {
        id: 2,
        companyId: 1,
        categoryId: 2,
        title: 'Zero-Trust API Gateway Monitor (Fictional Demo)',
        summary: 'Visualize API token usage and detect brute-force or credential stuffing patterns.',
        description: 'Design an educational security dashboard that audits authentication endpoints, scores anomalous IP bursts, and alerts engineers in real time.',
        deliverables: 'Detection engine, React security console, and threat simulation test suite.',
        requiredSkills: 'Node.js, Security, Networking, React',
        difficulty: 'ADVANCED',
        visibility: 'PUBLIC',
        deadline: futureIso(45),
        budgetMin: 20000,
        budgetMax: 40000,
        teamSize: 5,
        status: 'OPEN',
        isFeatured: true,
        createdAt: now,
      },
      {
        id: 3,
        companyId: 3,
        categoryId: 6,
        title: 'Solar Microgrid Load Forecaster (Fictional Demo)',
        summary: 'Forecast 24-hour solar generation and building demand using weather and smart-meter feeds.',
        description: 'Create a forecasting service and operator dashboard that predicts peak power deficits and recommends battery discharge schedules for campus microgrids.',
        deliverables: 'Forecasting model, MySQL time-series pipeline, and React operator view.',
        requiredSkills: 'Python, Machine Learning, React, MySQL',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: futureIso(35),
        budgetMin: 25000,
        budgetMax: 45000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: true,
        createdAt: now,
      },
      {
        id: 4,
        companyId: 4,
        categoryId: 5,
        title: 'Clinic Triage Queue Optimizer (Fictional Demo)',
        summary: 'Reduce outpatient wait times with dynamic priority scheduling and live room availability.',
        description: 'Build a clean hospital reception portal that estimates consultation durations, prioritizes urgent symptoms, and displays live queue status.',
        deliverables: 'Full-stack web prototype, queue simulation dataset, and usability walkthrough.',
        requiredSkills: 'React, Node.js, MySQL, UX',
        difficulty: 'BEGINNER',
        visibility: 'PUBLIC',
        deadline: futureIso(50),
        budgetMin: 18000,
        budgetMax: 35000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: true,
        createdAt: now,
      },
      {
        id: 5,
        companyId: 5,
        categoryId: 3,
        title: 'Real-Time Invoice Fraud Scorer (Fictional Demo)',
        summary: 'Flag duplicate vendor invoices, abnormal amounts, and suspicious bank-detail edits.',
        description: 'Develop an explainable risk-scoring API that evaluates incoming B2B invoices against historical vendor profiles and surfaces audit flags.',
        deliverables: 'Risk API, rule + ML scorer, audit dashboard, and synthetic test invoices.',
        requiredSkills: 'Node.js, Python, MySQL, FinTech',
        difficulty: 'ADVANCED',
        visibility: 'PUBLIC',
        deadline: futureIso(65),
        budgetMin: 30000,
        budgetMax: 50000,
        teamSize: 5,
        status: 'OPEN',
        isFeatured: false,
        createdAt: now,
      },
      {
        id: 6,
        companyId: 3,
        categoryId: 4,
        title: 'Smart Warehouse Cold-Chain Tracker (Fictional Demo)',
        summary: 'Monitor refrigerated storage units and trigger alerts before temperature excursions spoil stock.',
        description: 'Simulate IoT temperature/humidity sensors streaming over HTTP/MQTT into a Node.js collector with threshold rules and incident logs.',
        deliverables: 'Sensor simulator, ingestion backend, and live alert map.',
        requiredSkills: 'IoT, Node.js, MQTT, React',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: futureIso(40),
        budgetMin: 12000,
        budgetMax: 24000,
        teamSize: 3,
        status: 'OPEN',
        isFeatured: false,
        createdAt: now,
      },
      {
        id: 7,
        companyId: 4,
        categoryId: 1,
        title: 'Bilingual Medical Discharge Summarizer (Fictional Demo)',
        summary: 'Turn structured clinical notes into patient-friendly Arabic and English care checklists.',
        description: 'Build an assistive tool that extracts medication schedules and follow-up warnings from sample synthetic discharge notes for readability testing.',
        deliverables: 'NLP service, web interface, and clinical readability benchmark.',
        requiredSkills: 'Python, NLP, React, API',
        difficulty: 'ADVANCED',
        visibility: 'PUBLIC',
        deadline: futureIso(70),
        budgetMin: 22000,
        budgetMax: 38000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: false,
        createdAt: now,
      },
      {
        id: 8,
        companyId: 5,
        categoryId: 2,
        title: 'Phishing URL Risk Analyzer (Fictional Demo)',
        summary: 'Inspect suspicious links for typosquatting, redirect chains, and certificate anomalies.',
        description: 'Mentorship-only challenge: create a lightweight link analyzer that scores URLs using lexical features and domain metadata without executing untrusted scripts.',
        deliverables: 'Analyzer API, browser-friendly checker UI, and evaluation metrics.',
        requiredSkills: 'Cybersecurity, Node.js, Python, Networking',
        difficulty: 'BEGINNER',
        visibility: 'PUBLIC',
        deadline: futureIso(30),
        budgetMin: null,
        budgetMax: null,
        teamSize: 3,
        status: 'OPEN',
        isFeatured: false,
        createdAt: now,
      },
      {
        id: 9,
        companyId: 1,
        categoryId: 3,
        title: 'Legacy CSV-to-SQL Schema Migrator (Fictional Demo)',
        summary: 'Validate and migrate messy spreadsheet exports into normalized relational MySQL tables.',
        description: 'Closed showcase challenge for an automated data-cleaning wizard that detects encoding issues, duplicates, and broken foreign keys.',
        deliverables: 'CLI + web validation previewer.',
        requiredSkills: 'MySQL, Node.js, React',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: futureIso(15),
        budgetMin: 10000,
        budgetMax: 20000,
        teamSize: 3,
        status: 'CLOSED',
        isFeatured: false,
        createdAt: now,
      },
      {
        id: 10,
        companyId: 1,
        categoryId: 4,
        title: 'Edge Telemetry Compression Study (Fictional Demo Draft)',
        summary: 'Compare lightweight compression formats for bandwidth-constrained cellular sensors.',
        description: 'Draft challenge prepared by Nimbus engineers to evaluate gzip vs zstd vs delta encoding on synthetic sensor payloads.',
        deliverables: 'Benchmark suite and report.',
        requiredSkills: 'Networking, Node.js, C++',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: futureIso(80),
        budgetMin: 15000,
        budgetMax: 25000,
        teamSize: 3,
        status: 'DRAFT',
        isFeatured: false,
        createdAt: now,
      },
    ],
    proposals: [
      {
        id: 1,
        challengeId: 1,
        teamId: 1,
        description: 'Team Nova proposes a sliding-window anomaly scorer with a Node.js ingestion queue, MySQL incident store, and live React alert board.',
        status: 'ACCEPTED',
        isConfidential: false,
        feedback: 'Strong architecture and realistic milestone breakdown.',
        attachments: [],
        createdAt: now,
      },
      {
        id: 2,
        challengeId: 3,
        teamId: 2,
        description: 'Team Apex combines gradient-boosted weather features with smart-meter history to forecast 24h net campus load.',
        status: 'ACCEPTED',
        isConfidential: false,
        feedback: 'Impressive baseline error rate and clear deployment plan.',
        attachments: [],
        createdAt: now,
      },
      {
        id: 3,
        challengeId: 2,
        teamId: 1,
        description: 'We propose a lightweight Express telemetry collector paired with sliding-window rate heuristics and a real-time token audit console.',
        status: 'ACCEPTED',
        isConfidential: true,
        feedback: 'Great fit for our security track — sending a sponsorship offer now!',
        attachments: [],
        createdAt: now,
      },
      {
        id: 4,
        challengeId: 5,
        teamId: 2,
        description: 'Hybrid rules + isolation forest anomaly scorer with vendor bank-account change verification.',
        status: 'UNDER_REVIEW',
        isConfidential: false,
        feedback: 'Shortlisted — reviewing your feature engineering section with our risk team.',
        attachments: [],
        createdAt: now,
      },
      {
        id: 5,
        challengeId: 4,
        teamId: 3,
        description: 'Priority queue scheduler built with React + Node.js featuring live waiting-room board and urgency scoring.',
        status: 'SUBMITTED',
        isConfidential: false,
        feedback: '',
        attachments: [],
        createdAt: now,
      },
      {
        id: 6,
        challengeId: 7,
        teamId: 1,
        description: 'Confidential prototype proposal for bilingual medication checklist extraction with doctor verification step.',
        status: 'SUBMITTED',
        isConfidential: true,
        feedback: '',
        attachments: [],
        createdAt: now,
      },
    ],
    sponsorships: [
      {
        id: 1,
        proposalId: 1,
        supportType: 'Mentorship + Research Grant (Fictional Demo)',
        offeredAmount: 25000,
        terms: 'Fictional demo summary: bi-weekly SRE mentorship sessions and grant disbursed upon milestone completion.',
        expiryDate: futureIso(45),
        status: 'ACCEPTED',
        createdAt: now,
      },
      {
        id: 2,
        proposalId: 2,
        supportType: 'Hardware Credits + Stipend (Fictional Demo)',
        offeredAmount: 35000,
        terms: 'Fictional demo summary: cloud GPU credits plus graduation project stipend.',
        expiryDate: futureIso(30),
        status: 'ACCEPTED',
        createdAt: now,
      },
      {
        id: 3,
        proposalId: 3,
        supportType: 'Security Mentorship + Award Grant (Fictional Demo)',
        offeredAmount: 28000,
        terms: 'Fictional demo summary: weekly security architecture reviews and completion grant.',
        expiryDate: futureIso(20),
        status: 'PENDING',
        createdAt: now,
      },
    ],
    projects: [
      {
        id: 1,
        proposalId: 1,
        sponsorshipId: 1,
        title: 'Automated Log Anomaly Detector — Team Nova',
        status: 'ACTIVE',
        completionNotes: '',
        createdAt: now,
        milestones: [
          {
            id: 1,
            projectId: 1,
            title: 'Architecture & Dataset Setup',
            description: 'Finalize MySQL schema and synthetic JSON microservice log generator.',
            dueDate: futureIso(10),
            sortOrder: 1,
            status: 'APPROVED',
            submissionNotes: 'Schema and synthetic log generator uploaded and verified.',
            deliverableLink: 'https://github.com/example-student/milestone-1',
            reviewNotes: 'Clean schema and realistic traffic spikes — approved!',
          },
          {
            id: 2,
            projectId: 1,
            title: 'Anomaly Scoring Engine MVP',
            description: 'Implement rolling Z-score detector and REST ingestion endpoint.',
            dueDate: futureIso(22),
            sortOrder: 2,
            status: 'SUBMITTED',
            submissionNotes: 'Completed ingestion pipeline with 94% precision on synthetic bursts.',
            deliverableLink: 'https://github.com/example-student/milestone-2',
            reviewNotes: '',
          },
          {
            id: 3,
            projectId: 1,
            title: 'Alert Dashboard & Final Report',
            description: 'Build interactive React alert triage view and write evaluation paper.',
            dueDate: futureIso(40),
            sortOrder: 3,
            status: 'PENDING',
            submissionNotes: '',
            deliverableLink: '',
            reviewNotes: '',
          },
        ],
        reviews: [],
      },
      {
        id: 2,
        proposalId: 2,
        sponsorshipId: 2,
        title: 'Solar Microgrid Load Forecaster — Team Apex',
        status: 'COMPLETED',
        completionNotes: 'All forecasting accuracy targets met under 4.2% MAPE. Excellent graduation team!',
        createdAt: now,
        milestones: [
          {
            id: 4,
            projectId: 2,
            title: 'Weather & Meter ETL Pipeline',
            description: 'Ingest historical hourly irradiance and campus load CSVs.',
            dueDate: futureIso(-14),
            sortOrder: 1,
            status: 'APPROVED',
            submissionNotes: 'Automated ETL pipeline and cleaned 18-month synthetic dataset.',
            deliverableLink: 'https://github.com/example-apex/etl',
            reviewNotes: 'Approved.',
          },
          {
            id: 5,
            projectId: 2,
            title: 'Forecasting API & Operator Dashboard',
            description: 'Serve 24-hour predictions with battery discharge recommendations.',
            dueDate: futureIso(-3),
            sortOrder: 2,
            status: 'APPROVED',
            submissionNotes: 'Deployed demo API and operator dashboard.',
            deliverableLink: 'https://github.com/example-apex/dashboard',
            reviewNotes: 'Outstanding work — approved!',
          },
        ],
        reviews: [
          {
            id: 1,
            projectId: 2,
            reviewerId: 6,
            rating: 5,
            comment: 'Team Apex delivered ahead of schedule with crystal-clear engineering documentation.',
          },
          {
            id: 2,
            projectId: 2,
            reviewerId: 10,
            rating: 5,
            comment: 'Veridian engineers gave super practical feedback on real grid constraints.',
          },
        ],
      },
    ],
    notifications: [
      {
        id: 1,
        userId: 4,
        type: 'SPONSORSHIP_OFFER',
        title: 'New Sponsorship Offer Received',
        message: 'Nimbus Cloud Labs sent a pending sponsorship offer for "Zero-Trust API Gateway Monitor".',
        link: '/proposals',
        isRead: false,
        createdAt: now,
      },
      {
        id: 2,
        userId: 4,
        type: 'MILESTONE_REVIEWED',
        title: 'Milestone Approved',
        message: '"Architecture & Dataset Setup" was approved by Nimbus Cloud Labs.',
        link: '/projects',
        isRead: true,
        createdAt: now,
      },
      {
        id: 3,
        userId: 2,
        type: 'MILESTONE_SUBMITTED',
        title: 'Milestone Update Submitted',
        message: 'Team Nova submitted progress for "Anomaly Scoring Engine MVP".',
        link: '/projects',
        isRead: false,
        createdAt: now,
      },
      {
        id: 4,
        userId: 1,
        type: 'COMPANY_VERIFICATION',
        title: '2 Companies Awaiting Verification',
        message: 'Orion Robotics and Delta Logistics AI are waiting in the verification queue.',
        link: '/admin',
        isRead: false,
        createdAt: now,
      },
    ],
    reports: [
      {
        id: 1,
        reporterId: 5,
        reporter: { id: 5, email: 'member@nexora.demo', role: 'STUDENT' },
        targetType: 'CHALLENGE',
        targetId: 8,
        reason: 'Clarify dataset usage rules',
        description: 'Please confirm whether synthetic phishing URLs should be provided by the company.',
        status: 'OPEN',
        resolutionNotes: '',
        createdAt: now,
      },
      {
        id: 2,
        reporterId: 2,
        reporter: { id: 2, email: 'nimbus@company.demo', role: 'COMPANY' },
        targetType: 'COMPANY',
        targetId: 2,
        reason: 'Verify registration reference',
        description: 'Sample moderation entry in review to demonstrate Admin report workflow.',
        status: 'UNDER_REVIEW',
        resolutionNotes: 'Checking registration reference document.',
        createdAt: now,
      },
    ],
    contactMessages: [],
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage parse failure
  }
  const fresh = createInitialDb();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDemoDb() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(USER_KEY);
  window.location.reload();
}

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

function stripPassword(u) {
  if (!u) return null;
  const copy = { ...u };
  delete copy.password;
  return copy;
}

function getCurrentUser(db) {
  const id = Number(localStorage.getItem(USER_KEY) || 0);
  const u = db.users.find((x) => x.id === id) || null;
  if (u && u.status === 'SUSPENDED') return null;
  return u;
}

function pushNotification(db, userId, type, title, message, link = '') {
  db.notifications.unshift({
    id: ++db.nextId,
    userId,
    type,
    title,
    message,
    link,
    isRead: false,
    createdAt: new Date().toISOString(),
  });
}

function hydrateChallenge(db, c) {
  const category = db.categories.find((x) => x.id === c.categoryId);
  const companyUser = db.users.find((u) => u.companyProfile?.id === c.companyId);
  return {
    ...c,
    category,
    company: companyUser?.companyProfile || { companyName: 'Unknown' },
    _count: { proposals: db.proposals.filter((p) => p.challengeId === c.id).length },
  };
}

function hydrateProposal(db, p) {
  const ch = hydrateChallenge(db, db.challenges.find((c) => c.id === p.challengeId));
  const team = db.teams.find((t) => t.id === p.teamId);
  const sponsorships = db.sponsorships.filter((s) => s.proposalId === p.id);
  const project = db.projects.find((pr) => pr.proposalId === p.id) || null;
  return { ...p, challenge: ch, team, sponsorships, project };
}

function hydrateProject(db, pr) {
  const proposal = hydrateProposal(db, db.proposals.find((p) => p.id === pr.proposalId));
  const sponsorship = db.sponsorships.find((s) => s.id === pr.sponsorshipId);
  const reviews = pr.reviews.map((r) => ({
    ...r,
    reviewer: stripPassword(db.users.find((u) => u.id === r.reviewerId)),
  }));
  return { ...pr, proposal, sponsorship, reviews };
}

export async function handleDemoRequest(method, rawPath, body) {
  const db = loadDb();
  const [path, queryStr = ''] = rawPath.split('?');
  const params = new URLSearchParams(queryStr);
  const user = getCurrentUser(db);

  // Auth & CSRF
  if (path === '/auth/csrf') return { csrfToken: 'demo-csrf-token' };
  if (path === '/auth/me') {
    if (!user) fail('Authentication required.', 401);
    return { user: stripPassword(user) };
  }
  if (path === '/auth/logout') {
    localStorage.removeItem(USER_KEY);
    return { message: 'Logged out.' };
  }
  if (path === '/auth/login' && method === 'POST') {
    const found = db.users.find((u) => u.email.toLowerCase() === String(body.email || '').toLowerCase());
    if (!found || found.password !== body.password) fail('Invalid email or password.', 401);
    if (found.status === 'SUSPENDED') fail('Your account has been suspended.', 403);
    localStorage.setItem(USER_KEY, String(found.id));
    return { user: stripPassword(found) };
  }
  if (path === '/auth/register' && method === 'POST') {
    if (!['STUDENT', 'COMPANY'].includes(body.role)) fail('Role must be STUDENT or COMPANY.', 400);
    const email = String(body.email || '').toLowerCase();
    if (db.users.some((u) => u.email === email)) fail('An account with this email already exists.', 409);
    const id = ++db.nextId;
    const pid = ++db.nextId;
    const created = {
      id,
      email,
      password: body.password,
      role: body.role,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      ...(body.role === 'STUDENT'
        ? { studentProfile: { id: pid, userId: id, fullName: body.name, university: '', faculty: '', department: '', level: '', graduationYear: null, gpa: '', specialization: '', skills: '', bio: '', portfolioLinks: '' } }
        : { companyProfile: { id: pid, userId: id, companyName: body.name, industry: '', description: '', website: '', location: '', size: '', registrationRef: '', verificationStatus: 'PENDING', verificationNotes: '' } }),
    };
    db.users.push(created);
    saveDb(db);
    localStorage.setItem(USER_KEY, String(created.id));
    return { user: stripPassword(created) };
  }
  if (path === '/auth/password' && method === 'PATCH') {
    if (!user) fail('Unauthorized', 401);
    if (user.password !== body.currentPassword) fail('Current password is incorrect.', 400);
    user.password = body.newPassword;
    saveDb(db);
    return { message: 'Password updated.' };
  }

  // Public routes
  if (path === '/public/overview') {
    const approvedCompanies = db.users.filter((u) => u.companyProfile?.verificationStatus === 'APPROVED');
    return {
      stats: {
        challenges: db.challenges.filter((c) => c.status === 'OPEN').length,
        verifiedCompanies: approvedCompanies.length,
        teams: db.teams.length,
        sponsoredProjects: db.projects.length,
      },
      featuredChallenges: db.challenges.filter((c) => c.status === 'OPEN' && c.isFeatured).map((c) => hydrateChallenge(db, c)),
      featuredCompanies: approvedCompanies.map((u) => ({
        ...u.companyProfile,
        _count: { challenges: db.challenges.filter((c) => c.companyId === u.companyProfile.id && c.status === 'OPEN').length },
      })),
    };
  }
  if (path === '/public/contact' && method === 'POST') {
    db.contactMessages.push({ id: ++db.nextId, ...body, status: 'NEW', createdAt: new Date().toISOString() });
    saveDb(db);
    return { message: 'Saved' };
  }
  if (path === '/categories') return { categories: db.categories.filter((c) => c.isActive) };
  if (path === '/companies' && method === 'GET') {
    const companies = db.users
      .filter((u) => u.companyProfile?.verificationStatus === 'APPROVED')
      .map((u) => ({
        ...u.companyProfile,
        _count: { challenges: db.challenges.filter((c) => c.companyId === u.companyProfile.id && c.status === 'OPEN').length },
      }));
    return { companies };
  }

  // Profiles
  if (path === '/students/profile' && method === 'PUT') {
    Object.assign(user.studentProfile, body);
    saveDb(db);
    return { profile: user.studentProfile };
  }
  if (path === '/companies/profile' && method === 'PUT') {
    Object.assign(user.companyProfile, body);
    saveDb(db);
    return { profile: user.companyProfile };
  }

  // Dashboard
  if (path === '/users/dashboard') {
    if (!user) fail('Unauthorized', 401);
    if (user.role === 'STUDENT') {
      const sid = user.studentProfile.id;
      const myTeamIds = db.teams.filter((t) => t.members.some((m) => m.studentId === sid)).map((t) => t.id);
      const myProps = db.proposals.filter((p) => myTeamIds.includes(p.teamId));
      const myProjs = db.projects.filter((pr) => myProps.some((p) => p.id === pr.proposalId));
      return {
        metrics: [
          { label: 'My Teams', value: myTeamIds.length },
          { label: 'Proposals Sent', value: myProps.length },
          { label: 'Sponsored Projects', value: myProjs.length },
          { label: 'Unread Alerts', value: db.notifications.filter((n) => n.userId === user.id && !n.isRead).length },
        ],
        chart: {
          title: 'Proposals by Status',
          items: ['SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].map((s) => ({
            label: s.replace('_', ' '),
            value: myProps.filter((p) => p.status === s).length,
          })),
        },
      };
    }
    if (user.role === 'COMPANY') {
      const cid = user.companyProfile.id;
      const myCh = db.challenges.filter((c) => c.companyId === cid);
      const myChIds = myCh.map((c) => c.id);
      const myProps = db.proposals.filter((p) => myChIds.includes(p.challengeId));
      return {
        verificationStatus: user.companyProfile.verificationStatus,
        metrics: [
          { label: 'My Challenges', value: myCh.length },
          { label: 'Proposals Received', value: myProps.length },
          { label: 'Pending Offers', value: db.sponsorships.filter((s) => s.status === 'PENDING' && myProps.some((p) => p.id === s.proposalId)).length },
          { label: 'Sponsored Projects', value: db.projects.filter((pr) => myProps.some((p) => p.id === pr.proposalId)).length },
        ],
        chart: {
          title: 'Challenges by Status',
          items: ['DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED'].map((s) => ({ label: s, value: myCh.filter((c) => c.status === s).length })),
        },
      };
    }
    return {
      metrics: [
        { label: 'Total Users', value: db.users.length },
        { label: 'Pending Companies', value: db.users.filter((u) => u.companyProfile?.verificationStatus === 'PENDING').length },
        { label: 'Open Challenges', value: db.challenges.filter((c) => c.status === 'OPEN').length },
        { label: 'Open Reports', value: db.reports.filter((r) => ['OPEN', 'UNDER_REVIEW'].includes(r.status)).length },
      ],
      chart: {
        title: 'Platform Funnel',
        items: [
          { label: 'Users', value: db.users.length },
          { label: 'Open Challenges', value: db.challenges.filter((c) => c.status === 'OPEN').length },
          { label: 'Proposals', value: db.proposals.length },
          { label: 'Projects', value: db.projects.length },
        ],
      },
    };
  }

  // Challenges (with real pagination!)
  if (path === '/challenges' && method === 'GET') {
    let list = db.challenges.map((c) => hydrateChallenge(db, c));
    if (params.get('mine') === 'true' && user?.role === 'COMPANY') {
      list = list.filter((c) => c.companyId === user.companyProfile.id);
    } else {
      list = list.filter((c) => ['OPEN', 'CLOSED'].includes(c.status) && c.company.verificationStatus === 'APPROVED');
      if (params.get('status')) list = list.filter((c) => c.status === params.get('status'));
    }
    const q = (params.get('q') || '').toLowerCase();
    if (q) list = list.filter((c) => `${c.title} ${c.summary} ${c.requiredSkills}`.toLowerCase().includes(q));
    if (params.get('categoryId')) list = list.filter((c) => c.categoryId === Number(params.get('categoryId')));
    if (params.get('skill')) list = list.filter((c) => (c.requiredSkills || '').toLowerCase().includes(params.get('skill').toLowerCase()));
    if (params.get('hasBudget') === 'true') list = list.filter((c) => c.budgetMax != null);
    if (params.get('sort') === 'deadline') list.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    if (params.get('sort') === 'budget') list.sort((a, b) => (b.budgetMax || 0) - (a.budgetMax || 0));

    const limit = Math.max(1, Number(params.get('limit') || 6));
    const page = Math.max(1, Number(params.get('page') || 1));
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / limit));
    const paged = list.slice((page - 1) * limit, page * limit);
    return { items: paged, pagination: { page, limit, total, pages } };
  }
  if (/^\/challenges\/\d+$/.test(path) && method === 'GET') {
    const id = Number(path.split('/')[2]);
    const ch = db.challenges.find((c) => c.id === id);
    if (!ch) fail('Challenge not found.', 404);
    return { challenge: hydrateChallenge(db, ch) };
  }
  if (path === '/challenges' && method === 'POST') {
    if (user?.companyProfile?.verificationStatus !== 'APPROVED') fail('Only approved companies can publish challenges.', 403);
    const created = { id: ++db.nextId, companyId: user.companyProfile.id, isFeatured: false, createdAt: new Date().toISOString(), ...body };
    db.challenges.unshift(created);
    saveDb(db);
    return { challenge: hydrateChallenge(db, created) };
  }
  if (/^\/challenges\/\d+$/.test(path) && method === 'PUT') {
    const ch = db.challenges.find((c) => c.id === Number(path.split('/')[2]));
    Object.assign(ch, body);
    saveDb(db);
    return { challenge: hydrateChallenge(db, ch) };
  }
  if (/^\/challenges\/\d+\/status$/.test(path) && method === 'PATCH') {
    const ch = db.challenges.find((c) => c.id === Number(path.split('/')[2]));
    ch.status = body.status;
    saveDb(db);
    return { challenge: ch };
  }

  // Teams
  if (path === '/teams' && method === 'GET') {
    const sid = user.studentProfile.id;
    const hydrateStudent = (studentId) => {
      const u = db.users.find((x) => x.studentProfile?.id === studentId);
      return { ...u.studentProfile, user: { id: u.id, email: u.email } };
    };
    const teams = db.teams
      .filter((t) => t.members.some((m) => m.studentId === sid))
      .map((t) => ({
        ...t,
        myRole: t.members.find((m) => m.studentId === sid).role,
        members: t.members.map((m) => ({ ...m, student: hydrateStudent(m.studentId) })),
        invitations: t.invitations.map((inv) => ({ ...inv, invitedStudent: hydrateStudent(inv.invitedStudentId) })),
      }));
    const incomingInvitations = db.teams.flatMap((t) =>
      t.invitations
        .filter((inv) => inv.invitedStudentId === sid && inv.status === 'PENDING')
        .map((inv) => ({ ...inv, team: { id: t.id, name: t.name, university: t.university, specialization: t.specialization } }))
    );
    return { teams, incomingInvitations };
  }
  if (path === '/teams' && method === 'POST') {
    const id = ++db.nextId;
    const team = {
      id,
      ...body,
      maxSize: Number(body.maxSize || 5),
      creatorId: user.studentProfile.id,
      members: [{ id: ++db.nextId, teamId: id, studentId: user.studentProfile.id, role: 'LEADER' }],
      invitations: [],
    };
    db.teams.push(team);
    saveDb(db);
    return { team };
  }
  if (/^\/teams\/\d+\/invitations$/.test(path) && method === 'POST') {
    const team = db.teams.find((t) => t.id === Number(path.split('/')[2]));
    const target = db.users.find((u) => u.email.toLowerCase() === String(body.email || '').toLowerCase() && u.role === 'STUDENT');
    if (!target) fail('No registered student found with that email.', 404);
    const inv = { id: ++db.nextId, teamId: team.id, invitedStudentId: target.studentProfile.id, status: 'PENDING' };
    team.invitations.push(inv);
    pushNotification(db, target.id, 'TEAM_INVITATION', 'New Team Invitation', `Invited to join "${team.name}".`, '/teams');
    saveDb(db);
    return { invitation: inv };
  }
  if (/^\/teams\/invitations\/\d+\/(accept|decline|cancel)$/.test(path)) {
    const [, , , invIdStr, action] = path.split('/');
    const invId = Number(invIdStr);
    for (const t of db.teams) {
      const inv = t.invitations.find((x) => x.id === invId);
      if (inv) {
        inv.status = action === 'accept' ? 'ACCEPTED' : action === 'decline' ? 'DECLINED' : 'CANCELLED';
        if (action === 'accept') t.members.push({ id: ++db.nextId, teamId: t.id, studentId: inv.invitedStudentId, role: 'MEMBER' });
        saveDb(db);
        return { invitation: inv };
      }
    }
  }
  if (/^\/teams\/\d+\/members\/\d+$/.test(path) && method === 'DELETE') {
    const parts = path.split('/');
    const team = db.teams.find((t) => t.id === Number(parts[2]));
    team.members = team.members.filter((m) => m.studentId !== Number(parts[4]));
    saveDb(db);
    return { message: 'Removed' };
  }

  // Proposals
  if (path === '/proposals' && method === 'GET') {
    let list = db.proposals.map((p) => hydrateProposal(db, p));
    if (user.role === 'STUDENT') list = list.filter((p) => p.team.members.some((m) => m.studentId === user.studentProfile.id));
    if (user.role === 'COMPANY') list = list.filter((p) => p.challenge.companyId === user.companyProfile.id);
    return { proposals: list };
  }
  if (path === '/proposals' && method === 'POST') {
    const challengeId = Number(body instanceof FormData ? body.get('challengeId') : body.challengeId);
    const teamId = Number(body instanceof FormData ? body.get('teamId') : body.teamId);
    const description = String(body instanceof FormData ? body.get('description') : body.description);
    const isConfidential = String(body instanceof FormData ? body.get('isConfidential') : body.isConfidential) === 'true';
    if (db.proposals.some((p) => p.challengeId === challengeId && p.teamId === teamId)) {
      fail('Your team has already submitted a proposal for this challenge.', 409);
    }
    const prop = { id: ++db.nextId, challengeId, teamId, description, status: 'SUBMITTED', isConfidential, feedback: '', attachments: [], createdAt: new Date().toISOString() };
    db.proposals.unshift(prop);
    saveDb(db);
    return { proposal: hydrateProposal(db, prop) };
  }
  if (/^\/proposals\/\d+\/withdraw$/.test(path)) {
    const p = db.proposals.find((x) => x.id === Number(path.split('/')[2]));
    p.status = 'WITHDRAWN';
    saveDb(db);
    return { proposal: p };
  }
  if (/^\/proposals\/\d+\/evaluate$/.test(path)) {
    const p = db.proposals.find((x) => x.id === Number(path.split('/')[2]));
    p.status = body.status;
    p.feedback = body.feedback || '';
    saveDb(db);
    return { proposal: p };
  }

  // Sponsorships
  if (path === '/sponsorships' && method === 'POST') {
    const offer = { id: ++db.nextId, ...body, status: 'PENDING', createdAt: new Date().toISOString() };
    db.sponsorships.push(offer);
    saveDb(db);
    return { sponsorship: offer };
  }
  if (/^\/sponsorships\/\d+\/(accept|decline|cancel)$/.test(path)) {
    const [, , idStr, action] = path.split('/');
    const offer = db.sponsorships.find((s) => s.id === Number(idStr));
    offer.status = action === 'accept' ? 'ACCEPTED' : action === 'decline' ? 'DECLINED' : 'CANCELLED';
    let project = null;
    if (action === 'accept') {
      const prop = hydrateProposal(db, db.proposals.find((p) => p.id === offer.proposalId));
      project = { id: ++db.nextId, proposalId: offer.proposalId, sponsorshipId: offer.id, title: `${prop.challenge.title} — ${prop.team.name}`, status: 'ACTIVE', completionNotes: '', createdAt: new Date().toISOString(), milestones: [], reviews: [] };
      db.projects.unshift(project);
    }
    saveDb(db);
    return { offer, project };
  }

  // Projects, Milestones & Reviews
  if (path === '/projects' && method === 'GET') {
    let list = db.projects.map((pr) => hydrateProject(db, pr));
    if (user.role === 'STUDENT') list = list.filter((pr) => pr.proposal.team.members.some((m) => m.studentId === user.studentProfile.id));
    if (user.role === 'COMPANY') list = list.filter((pr) => pr.proposal.challenge.companyId === user.companyProfile.id);
    return { projects: list };
  }
  if (/^\/projects\/\d+\/complete$/.test(path)) {
    const pr = db.projects.find((x) => x.id === Number(path.split('/')[2]));
    pr.status = 'COMPLETED';
    pr.completionNotes = body.completionNotes || '';
    saveDb(db);
    return { project: pr };
  }
  if (path === '/milestones' && method === 'POST') {
    const pr = db.projects.find((x) => x.id === Number(body.projectId));
    const ms = { id: ++db.nextId, ...body, status: 'PENDING', submissionNotes: '', deliverableLink: '', reviewNotes: '' };
    pr.milestones.push(ms);
    saveDb(db);
    return { milestone: ms };
  }
  if (/^\/milestones\/\d+$/.test(path) && method === 'PUT') {
    const id = Number(path.split('/')[2]);
    for (const pr of db.projects) {
      const ms = pr.milestones.find((m) => m.id === id);
      if (ms) { Object.assign(ms, body); saveDb(db); return { milestone: ms }; }
    }
  }
  if (/^\/milestones\/\d+\/(submit|review)$/.test(path)) {
    const [, , idStr, action] = path.split('/');
    for (const pr of db.projects) {
      const ms = pr.milestones.find((m) => m.id === Number(idStr));
      if (ms) {
        if (action === 'submit') Object.assign(ms, { status: 'SUBMITTED', ...body });
        else Object.assign(ms, { status: body.status, reviewNotes: body.reviewNotes || '' });
        saveDb(db);
        return { milestone: ms };
      }
    }
  }
  if (path === '/reviews' && method === 'POST') {
    const pr = db.projects.find((x) => x.id === Number(body.projectId));
    const rev = { id: ++db.nextId, projectId: pr.id, reviewerId: user.id, rating: Number(body.rating), comment: body.comment || '' };
    pr.reviews.push(rev);
    saveDb(db);
    return { review: rev };
  }

  // Notifications & Reports
  if (path === '/notifications' && method === 'GET') return { notifications: db.notifications.filter((n) => n.userId === user.id) };
  if (path === '/notifications/read-all') {
    db.notifications.filter((n) => n.userId === user.id).forEach((n) => { n.isRead = true; });
    saveDb(db);
    return { message: 'Done' };
  }
  if (/^\/notifications\/\d+\/read$/.test(path)) {
    const n = db.notifications.find((x) => x.id === Number(path.split('/')[2]));
    if (n) n.isRead = true;
    saveDb(db);
    return { message: 'Done' };
  }
  if (path === '/reports' && method === 'POST') {
    const report = { id: ++db.nextId, reporterId: user.id, reporter: { id: user.id, email: user.email, role: user.role }, ...body, status: 'OPEN', resolutionNotes: '', createdAt: new Date().toISOString() };
    db.reports.unshift(report);
    saveDb(db);
    return { report };
  }

  // Admin
  if (path === '/admin/companies') {
    return { companies: db.users.filter((u) => u.companyProfile).map((u) => ({ ...u.companyProfile, user: { id: u.id, email: u.email, status: u.status } })) };
  }
  if (/^\/admin\/companies\/\d+\/verify$/.test(path)) {
    const cid = Number(path.split('/')[3]);
    const coUser = db.users.find((u) => u.companyProfile?.id === cid);
    coUser.companyProfile.verificationStatus = body.status;
    coUser.companyProfile.verificationNotes = body.notes || '';
    coUser.companyProfile.verifiedAt = new Date().toISOString();
    coUser.companyProfile.verifiedById = user.id;
    pushNotification(db, coUser.id, 'COMPANY_VERIFICATION', `Company ${body.status}`, `Your company was ${body.status.toLowerCase()}.`, '/profile');
    saveDb(db);
    return { company: coUser.companyProfile };
  }
  if (path === '/admin/users') {
    let users = db.users.map(stripPassword);
    if (params.get('role')) users = users.filter((u) => u.role === params.get('role'));
    if (params.get('q')) users = users.filter((u) => u.email.toLowerCase().includes(params.get('q').toLowerCase()));
    return { users };
  }
  if (/^\/admin\/users\/\d+\/status$/.test(path)) {
    const u = db.users.find((x) => x.id === Number(path.split('/')[3]));
    u.status = body.status;
    saveDb(db);
    return { user: stripPassword(u) };
  }
  if (path === '/admin/challenges') return { challenges: db.challenges.map((c) => hydrateChallenge(db, c)) };
  if (/^\/admin\/challenges\/\d+$/.test(path)) {
    const ch = db.challenges.find((c) => c.id === Number(path.split('/')[3]));
    Object.assign(ch, body);
    saveDb(db);
    return { challenge: ch };
  }
  if (path === '/admin/categories' && method === 'GET') return { categories: db.categories };
  if (path === '/admin/categories' && method === 'POST') {
    const cat = { id: ++db.nextId, isActive: true, ...body };
    db.categories.push(cat);
    saveDb(db);
    return { category: cat };
  }
  if (/^\/admin\/categories\/\d+$/.test(path)) {
    const cat = db.categories.find((c) => c.id === Number(path.split('/')[3]));
    Object.assign(cat, body);
    saveDb(db);
    return { category: cat };
  }
  if (path === '/admin/reports') return { reports: db.reports };
  if (/^\/admin\/reports\/\d+$/.test(path)) {
    const r = db.reports.find((x) => x.id === Number(path.split('/')[3]));
    Object.assign(r, body);
    saveDb(db);
    return { report: r };
  }

  fail(`Demo endpoint not found: ${method} ${path}`, 404);
}
