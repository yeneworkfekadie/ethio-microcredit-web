/**
 * Ethio Microcredit Providers S.C - REST API Server
 * Layer 3: Backend & CMS Integration Gateway
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// In-memory Database / Initial State
const db = {
  loanApplications: [
    {
      refId: EMC-2025-0841,
      applicantName: Alemayehu Bekele Mengistu,
      phone: +251 91 142 8831,
      email: alemayehu.b@gmail.com,
      subcity: Bole Sub-City (Kebele 03),
      city: Addis Ababa,
      productName: SME & Business Expansion Credit,
      loanAmount: 350000,
      termMonths: 18,
      monthlyIncome: 85000,
      purpose: Inventory expansion for wholesale grain store in Bole Bulbula,
      collateralType: Commercial inventory & co-guarantor,
      status: Under Review,
      submissionDate: 2025-02-28 14:22,
      assignedOfficer: Selamawit Bekele
    },
    {
      refId: EMC-2025-0842,
      applicantName: Hiwot Gebremedhin Teklu,
      phone: +251 92 384 1092,
      email: hiwot.g@outlook.com,
      subcity: Kirkos Sub-City,
      city: Addis Ababa,
      productName: Women Entrepreneurship Fund (WEF),
      loanAmount: 180000,
      termMonths: 12,
      monthlyIncome: 45000,
      purpose: Procurement of specialized sewing machines for garment workshop,
      collateralType: Peer Solidarity Group Guarantee (Group #14),
      status: Approved,
      submissionDate: 2025-03-01 09:45,
      assignedOfficer: Abigya Mesfin
    }
  ],
  inquiries: []
};

// Health Check & System Status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Ethio Microcredit Core API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    security: {
      tls: '1.3 Enforced',
      waf: 'Cloudflare Edge Active',
      nbeCompliance: 'Proclamation No. 626/2009'
    }
  });
});

// GET /api/v1/loan-applications - Staff Lead Retrieval (RBAC simulated)
app.get('/api/v1/loan-applications', (req, res) => {
  const { status, search } = req.query;
  let results = [...db.loanApplications];

  if (status && status !== 'all') {
    results = results.filter(app => app.status.toLowerCase() === status.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    results = results.filter(app => 
      app.refId.toLowerCase().includes(q) ||
      app.applicantName.toLowerCase().includes(q) ||
      app.phone.includes(q)
    );
  }

  res.json({
    success: true,
    count: results.length,
    data: results
  });
});

// POST /api/v1/loan-applications - Inbound Lead Intake
app.post('/api/v1/loan-applications', (req, res) => {
  const {
    applicantName,
    phone,
    email,
    city,
    subcity,
    productId,
    productName,
    loanAmount,
    termMonths,
    monthlyIncome,
    purpose,
    collateralType,
    preferredBranch
  } = req.body;

  // Validation
  if (!applicantName || !phone || !loanAmount || !termMonths) {
    return res.status(400).json({
      success: false,
      error: 'Missing mandatory fields (applicantName, phone, loanAmount, termMonths)'
    });
  }

  const refId = EMC-2025-;
  const newApplication = {
    refId,
    applicantName,
    phone,
    email: email || '',
    city: city || 'Addis Ababa',
    subcity: subcity || '',
    productName: productName || 'SME & Business Expansion Credit',
    loanAmount: Number(loanAmount),
    termMonths: Number(termMonths),
    monthlyIncome: Number(monthlyIncome || 0),
    purpose: purpose || 'Working Capital',
    collateralType: collateralType || 'Guarantor',
    preferredBranch: preferredBranch || 'Head Office (Bole Bulbula)',
    status: 'Under Review',
    submissionDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
    assignedOfficer: 'Pending Queue (' + (preferredBranch || 'Bole Bulbula') + ')'
  };

  db.loanApplications.unshift(newApplication);

  // Simulated automated lead routing to credit officer inbox
  console.log([LEAD ROUTED] Application  from  dispatched to credit@ethiomicrocredit.com);

  res.status(201).json({
    success: true,
    message: 'Application successfully received and queued for credit assessment.',
    trackingCode: refId,
    assignedQueue: credit@ethiomicrocredit.com (Branch: ),
    data: newApplication
  });
});

// PATCH /api/v1/loan-applications/:refId/status - Update Underwriting Status
app.patch('/api/v1/loan-applications/:refId/status', (req, res) => {
  const { refId } = req.params;
  const { status, officerNotes } = req.body;

  const appIndex = db.loanApplications.findIndex(a => a.refId === refId);
  if (appIndex === -1) {
    return res.status(404).json({ success: false, error: 'Application not found' });
  }

  db.loanApplications[appIndex].status = status;
  if (officerNotes) {
    db.loanApplications[appIndex].officerNotes = officerNotes;
  }

  res.json({
    success: true,
    message: Application  status updated to ,
    data: db.loanApplications[appIndex]
  });
});

// POST /api/v1/inquiries - Contact Form Intake
app.post('/api/v1/inquiries', (req, res) => {
  const { name, email, phone, category, message, branch } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
  }

  const inquiry = {
    id: INQ-,
    name,
    email,
    phone,
    category: category || 'General Inquiry',
    branch: branch || 'Head Office',
    message,
    date: new Date().toISOString()
  };

  db.inquiries.push(inquiry);
  console.log([INQUIRY DISPATCH] Received inquiry from  () - );

  res.json({
    success: true,
    message: 'Inquiry received and routed to customer relations desk.',
    inquiryId: inquiry.id
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(Ethio Microcredit REST API running on http://localhost:);
  console.log(Health endpoint: http://localhost:/api/health);
});
