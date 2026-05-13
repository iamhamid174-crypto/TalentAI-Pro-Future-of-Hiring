const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');
const { jobs, questionBank, applications, testSessions, activityLogs, bannedEmails, admins, stats, revenueData, logActivity } = require('../data/store');

// ══════════════════════════════════════
// AUTH
// ══════════════════════════════════════
router.post('/auth/login', (req, res) => {
  const { username, password } = req.body;
  const admin = admins.find(a => a.username === username);
  if (!admin || !bcrypt.compareSync(password, admin.passwordHash))
    return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: admin.id, username: admin.username, name: admin.name, role: admin.role }, JWT_SECRET, { expiresIn: '8h' });
  logActivity('ADMIN_LOGIN', `${admin.name} logged in`, admin.id);
  res.json({ token, name: admin.name, role: admin.role });
});

// ══════════════════════════════════════
// JOBS
// ══════════════════════════════════════
router.get('/jobs', (req, res) => {
  const { tag, type, search } = req.query;
  let filtered = jobs.filter(j => j.active);
  if (tag) filtered = filtered.filter(j => j.tag.toLowerCase() === tag.toLowerCase());
  if (type) filtered = filtered.filter(j => j.type.toLowerCase() === type.toLowerCase());
  if (search) filtered = filtered.filter(j => j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase()));
  res.json({ jobs: filtered, total: filtered.length });
});

router.get('/jobs/:id', (req, res) => {
  const job = jobs.find(j => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  res.json(job);
});

router.post('/jobs', authMiddleware, (req, res) => {
  const { tag, title, company, location, salary, type, description, requirements } = req.body;
  if (!title || !company || !tag) return res.status(400).json({ error: 'title, company, tag required' });
  const job = { id: uuidv4(), tag, title, company, location: location || '', salary: salary || 'Negotiable', type: type || 'Full-time', description: description || '', requirements: requirements || [], posted: new Date().toISOString(), active: true };
  jobs.push(job);
  logActivity('JOB_CREATED', `Job "${title}" created`, req.admin.id);
  res.status(201).json(job);
});

router.delete('/jobs/:id', authMiddleware, (req, res) => {
  const idx = jobs.findIndex(j => j.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const title = jobs[idx].title;
  jobs.splice(idx, 1);
  logActivity('JOB_DELETED', `Job "${title}" deleted`, req.admin.id);
  res.json({ message: 'Job deleted' });
});

router.patch('/jobs/:id', authMiddleware, (req, res) => {
  const job = jobs.find(j => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Not found' });
  Object.assign(job, req.body);
  res.json(job);
});

// ══════════════════════════════════════
// APPLICATIONS
// ══════════════════════════════════════
router.post('/applications', (req, res) => {
  const { name, email, phone, experience, jobId } = req.body;
  if (!name || !email || !jobId) return res.status(400).json({ error: 'name, email, jobId required' });

  if (bannedEmails.has(email.toLowerCase()))
    return res.status(403).json({ error: 'Your account has been banned from this platform.' });

  const job = jobs.find(j => j.id === jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  const existing = applications.find(a => a.email === email && a.jobId === jobId);
  if (existing) return res.status(409).json({ error: 'Already applied', applicationId: existing.id });

  const application = {
    id: uuidv4(), name, email,
    phone: phone || '', experience: experience || 0,
    jobId, jobTitle: job.title, company: job.company,
    status: 'applied', appliedAt: new Date().toISOString(),
    testResult: null, resumeScore: Math.floor(Math.random() * 30) + 60,
    aiRank: null, violations: 0, faceDetected: true,
    activityLog: [],
  };
  applications.push(application);
  stats.candidatesTested++;
  logActivity('APPLICATION', `${name} applied for ${job.title}`);
  res.status(201).json({ message: 'Application submitted', applicationId: application.id });
});

router.get('/applications', authMiddleware, (req, res) => {
  const { jobId, status, search } = req.query;
  let filtered = [...applications];
  if (jobId) filtered = filtered.filter(a => a.jobId === jobId);
  if (status) filtered = filtered.filter(a => a.status === status);
  if (search) filtered = filtered.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase()));
  // AI Ranking by score
  filtered.sort((a, b) => {
    const sa = a.testResult?.percentage || 0;
    const sb = b.testResult?.percentage || 0;
    return sb - sa;
  });
  filtered.forEach((a, i) => { a.aiRank = i + 1; });
  res.json({ applications: filtered, total: filtered.length });
});

router.get('/applications/:id', authMiddleware, (req, res) => {
  const app = applications.find(a => a.id === req.params.id);
  if (!app) return res.status(404).json({ error: 'Not found' });
  res.json(app);
});

router.patch('/applications/:id/status', authMiddleware, (req, res) => {
  const { status } = req.body;
  const app = applications.find(a => a.id === req.params.id);
  if (!app) return res.status(404).json({ error: 'Not found' });
  app.status = status;
  logActivity('STATUS_UPDATE', `${app.name}'s status → ${status}`, req.admin.id);
  res.json(app);
});

router.post('/applications/:id/ban', authMiddleware, (req, res) => {
  const app = applications.find(a => a.id === req.params.id);
  if (!app) return res.status(404).json({ error: 'Not found' });
  bannedEmails.add(app.email.toLowerCase());
  app.status = 'banned';
  logActivity('BAN', `${app.name} (${app.email}) banned`, req.admin.id);
  res.json({ message: 'Candidate banned' });
});

router.delete('/applications/:id', authMiddleware, (req, res) => {
  const idx = applications.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const name = applications[idx].name;
  applications.splice(idx, 1);
  logActivity('USER_DELETED', `${name}'s application deleted`, req.admin.id);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════
// TESTS
// ══════════════════════════════════════
router.post('/tests/start', (req, res) => {
  const { applicationId } = req.body;
  const app = applications.find(a => a.id === applicationId);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  if (bannedEmails.has(app.email.toLowerCase())) return res.status(403).json({ error: 'Banned' });
  if (app.testResult) return res.status(409).json({ error: 'Test already completed' });

  const job = jobs.find(j => j.id === app.jobId);
  const tag = job?.tag || 'Engineering';
  const bank = questionBank[tag] || questionBank['Engineering'];
  const shuffled = [...bank].sort(() => Math.random() - 0.5).slice(0, 5);

  const sessionId = uuidv4();
  testSessions.set(sessionId, {
    id: sessionId, applicationId,
    questions: shuffled,
    startedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 22 * 60000).toISOString(),
    violations: 0, completed: false,
    activityLog: [{ event: 'TEST_STARTED', time: new Date().toISOString() }],
  });

  logActivity('TEST_STARTED', `${app.name} started test for ${job?.title}`);
  res.json({ sessionId, questions: shuffled.map(({ q, opts }) => ({ q, opts })), totalTime: 1200, jobTitle: job?.title || 'Assessment' });
});

router.post('/tests/submit', (req, res) => {
  const { sessionId, answers, violations, faceDetected } = req.body;
  const session = testSessions.get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  if (session.completed) return res.status(409).json({ error: 'Already submitted' });
  if (new Date() > new Date(session.expiresAt)) return res.status(410).json({ error: 'Session expired' });

  const totalQ = session.questions.length;
  const correct = (answers || []).filter((a, i) => a === session.questions[i]?.ans).length;
  const pct = Math.round((correct / totalQ) * 100);
  const integrityScore = Math.max(0, 100 - (violations || 0) * 25);
  const aiScore = Math.round(pct * 0.7 + integrityScore * 0.3);

  let status = 'failed';
  let feedback = '';
  if (aiScore >= 80 && integrityScore >= 75) { status = 'passed'; feedback = 'Excellent! HR will contact you within 48 hours.'; }
  else if (aiScore >= 60 && integrityScore >= 50) { status = 'review'; feedback = 'Good performance. We will review and follow up.'; }
  else if (integrityScore < 50) { status = 'flagged'; feedback = 'Session flagged due to integrity violations.'; }
  else { feedback = 'Keep practicing! Reapply in 30 days.'; }

  const result = { correct, total: totalQ, percentage: pct, integrityScore, aiScore, violations: violations || 0, faceDetected: faceDetected !== false, status, feedback, completedAt: new Date().toISOString() };

  const app = applications.find(a => a.id === session.applicationId);
  if (app) { app.testResult = result; app.status = status; app.violations = violations || 0; }
  session.completed = true;
  if (status === 'passed') stats.positionsFilled++;

  logActivity('TEST_SUBMITTED', `Test submitted — Score: ${pct}%, Status: ${status}`);
  res.json(result);
});

router.post('/tests/violation', (req, res) => {
  const { sessionId, type } = req.body;
  const session = testSessions.get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  session.violations++;
  session.activityLog.push({ event: type || 'TAB_SWITCH', time: new Date().toISOString() });
  res.json({ violations: session.violations, terminated: session.violations >= 3 });
});

// ══════════════════════════════════════
// ADMIN - ANALYTICS
// ══════════════════════════════════════
router.get('/admin/stats', authMiddleware, (req, res) => {
  const passed = applications.filter(a => a.status === 'passed').length;
  const flagged = applications.filter(a => a.status === 'flagged').length;
  const banned = applications.filter(a => a.status === 'banned').length;
  const review = applications.filter(a => a.status === 'review').length;
  const avgScore = applications.filter(a => a.testResult).reduce((s, a) => s + (a.testResult.percentage || 0), 0) / (applications.filter(a => a.testResult).length || 1);

  // Heatmap - applications per hour
  const heatmap = Array(24).fill(0);
  applications.forEach(a => { heatmap[new Date(a.appliedAt).getHours()]++; });

  // Tag distribution
  const tagDist = {};
  applications.forEach(a => {
    const job = jobs.find(j => j.id === a.jobId);
    if (job) tagDist[job.tag] = (tagDist[job.tag] || 0) + 1;
  });

  res.json({
    ...stats,
    totalApplications: applications.length,
    totalJobs: jobs.length,
    passed, flagged, banned, review,
    avgScore: Math.round(avgScore),
    heatmap, tagDist,
    revenueData,
  });
});

router.get('/admin/logs', authMiddleware, (req, res) => {
  res.json({ logs: activityLogs.slice(0, 100) });
});

router.get('/admin/pipeline', authMiddleware, (req, res) => {
  const pipeline = {
    applied: applications.filter(a => a.status === 'applied').length,
    review: applications.filter(a => a.status === 'review').length,
    passed: applications.filter(a => a.status === 'passed').length,
    failed: applications.filter(a => a.status === 'failed').length,
    flagged: applications.filter(a => a.status === 'flagged').length,
    banned: applications.filter(a => a.status === 'banned').length,
  };
  res.json(pipeline);
});

// ══════════════════════════════════════
// PUBLIC STATS
// ══════════════════════════════════════
router.get('/stats', (req, res) => {
  res.json({ ...stats, totalApplications: applications.length, totalJobs: jobs.length });
});

// ══════════════════════════════════════
// AI CHATBOT
// ══════════════════════════════════════
router.post('/chat', (req, res) => {
  const { message } = req.body;
  const msg = (message || '').toLowerCase();

  let reply = '';
  if (msg.includes('job') || msg.includes('position') || msg.includes('opening'))
    reply = `We currently have ${jobs.filter(j=>j.active).length} open positions across Engineering, Data Science, Design, Backend, DevOps, and Product roles. Which field interests you?`;
  else if (msg.includes('salary') || msg.includes('pay') || msg.includes('pkr'))
    reply = 'Our salaries range from PKR 2L to 7L/month depending on the role and experience. Senior positions offer the highest packages.';
  else if (msg.includes('test') || msg.includes('exam') || msg.includes('assessment'))
    reply = 'Our AI-proctored assessments are 20 minutes long with 5 role-specific questions. Your camera is monitored and tab switches are tracked. Good luck! 🎯';
  else if (msg.includes('apply') || msg.includes('how'))
    reply = 'To apply: 1) Browse open positions, 2) Click "Apply + Take Test", 3) Fill your details, 4) Complete the proctored assessment. Results are instant!';
  else if (msg.includes('result') || msg.includes('score'))
    reply = 'Test results are shown immediately after submission. Passing score is 80%+ with high integrity. HR contacts you within 48 hours if you pass!';
  else if (msg.includes('ban') || msg.includes('cheat'))
    reply = 'Our AI anti-cheat system monitors tab switches, face detection, and activity patterns. 3+ violations = automatic ban.';
  else if (msg.includes('remote') || msg.includes('work from home'))
    reply = 'We have multiple remote and hybrid positions available! Filter jobs by location to find remote-friendly roles.';
  else if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey'))
    reply = 'Hello! 👋 I\'m the TalentAI assistant. I can help you with job openings, application process, test info, and more. What would you like to know?';
  else if (msg.includes('thank'))
    reply = 'You\'re welcome! Best of luck with your application! 🚀';
  else
    reply = `Great question! I'm here to help with job openings, the application process, test details, and salary info. We have ${jobs.filter(j=>j.active).length} active positions right now — want me to help you find the right fit?`;

  res.json({ reply, timestamp: new Date().toISOString() });
});

module.exports = router;
