import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Utility Middlewares
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(morgan('dev'));

// In-Memory Storage for Demo/Mock
let loanApplications = [
  {
    refId: 'EMC-2025-0101',
    applicantName: 'Tadesse Bekele',
    phone: '+251 911 234 567',
    productName: 'Micro-Business Expansion Loan',
    requestedAmount: 150000,
    tenureMonths: 18,
    branchName: 'Head Office - Refenti Building, Bole Bulbula',
    status: 'Approved',
    submittedAt: '2025-09-01T10:30:00Z'
  },
  {
    refId: 'EMC-2025-0102',
    applicantName: 'Hiwot Alemayehu',
    phone: '+251 922 345 678',
    productName: 'Women Entrepreneurship Growth Fund',
    requestedAmount: 85000,
    tenureMonths: 12,
    branchName: 'Merkato Commercial Branch',
    status: 'Under Review',
    submittedAt: '2025-09-02T14:15:00Z'
  },
  {
    refId: 'EMC-2025-0103',
    applicantName: 'Mulugeta Tesfaye',
    phone: '+251 933 456 789',
    productName: 'Agricultural Input & Equipment Credit',
    requestedAmount: 200000,
    tenureMonths: 12,
    branchName: 'Hawassa Central Branch',
    status: 'Pending Review',
    submittedAt: '2025-09-03T09:45:00Z'
  }
];

// Health Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    service: 'Ethio Microcredit API Gateway',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    nbeComplianceStatus: 'VERIFIED'
  });
});

// GET Loan Applications
app.get('/api/v1/loan-applications', (req, res) => {
  const { status, branch } = req.query;
  let results = [...loanApplications];
  if (status) {
    results = results.filter(app => app.status.toLowerCase() === status.toLowerCase());
  }
  if (branch) {
    results = results.filter(app => app.branchName.toLowerCase().includes(branch.toLowerCase()));
  }
  res.json({
    success: true,
    count: results.length,
    data: results
  });
});

// POST Loan Application
app.post('/api/v1/loan-applications', (req, res) => {
  const { applicantName, phone, nationalId, businessType, productName, requestedAmount, tenureMonths, branchName } = req.body;
  if (!applicantName || !phone || !productName || !requestedAmount) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields: applicantName, phone, productName, requestedAmount'
    });
  }

  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const refId = `EMC-${new Date().getFullYear()}-${randomNum}`;

  const newApp = {
    refId,
    applicantName,
    phone,
    nationalId: nationalId || 'N/A',
    businessType: businessType || 'General Retail',
    productName,
    requestedAmount: Number(requestedAmount),
    tenureMonths: Number(tenureMonths) || 12,
    branchName: branchName || 'Head Office - Refenti Building, Bole Bulbula',
    status: 'Pending Review',
    submittedAt: new Date().toISOString()
  };

  loanApplications.unshift(newApp);

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully to Ethio Microcredit Underwriting Gateway.',
    referenceId: refId,
    data: newApp
  });
});

// PATCH Status
app.patch('/api/v1/loan-applications/:refId/status', (req, res) => {
  const { refId } = req.params;
  const { status, notes } = req.body;

  const appIndex = loanApplications.findIndex(a => a.refId === refId);
  if (appIndex === -1) {
    return res.status(404).json({ success: false, error: 'Application not found' });
  }

  loanApplications[appIndex].status = status || loanApplications[appIndex].status;
  loanApplications[appIndex].underwriterNotes = notes || loanApplications[appIndex].underwriterNotes;
  loanApplications[appIndex].updatedAt = new Date().toISOString();

  res.json({
    success: true,
    message: `Application ${refId} status updated to ${status}`,
    data: loanApplications[appIndex]
  });
});

// POST Contact Inquiries
app.post('/api/v1/inquiries', (req, res) => {
  const { fullName, email, phone, subject, message } = req.body;
  res.status(200).json({
    success: true,
    message: 'Inquiry received. A representative will contact you within 24 business hours.',
    ticketId: `TKT-${Math.floor(100000 + Math.random() * 900000)}`
  });
});

app.listen(PORT, () => {
  console.log(`[Ethio Microcredit API] Server running on http://localhost:${PORT}`);
  console.log(`[Health Endpoint] http://localhost:${PORT}/api/health`);
});
