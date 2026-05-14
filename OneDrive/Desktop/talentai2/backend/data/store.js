const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// ─── JOBS ───
const jobs = [
  { id: '1', tag: 'Engineering', title: 'Senior Frontend Developer', company: 'TechCorp Pakistan', location: 'Lahore · Remote', salary: 'PKR 3–5L/mo', type: 'Full-time', description: 'We are looking for an experienced Frontend Developer proficient in React, Vue, or Angular with 4+ years of experience building scalable web applications.', requirements: ['React/Vue/Angular', 'TypeScript', 'CSS/Tailwind', 'REST APIs', 'Git'], posted: new Date(Date.now() - 2*86400000).toISOString(), active: true },
  { id: '2', tag: 'Data Science', title: 'ML Engineer', company: 'AI Ventures', location: 'Karachi · Hybrid', salary: 'PKR 4–7L/mo', type: 'Full-time', description: 'Join our ML team to build cutting-edge AI solutions. Experience with PyTorch or TensorFlow required.', requirements: ['Python', 'PyTorch/TensorFlow', 'MLOps', 'SQL', 'Statistics'], posted: new Date(Date.now() - 86400000).toISOString(), active: true },
  { id: '3', tag: 'Design', title: 'UI/UX Lead Designer', company: 'DesignStudio', location: 'Islamabad · On-site', salary: 'PKR 2–4L/mo', type: 'Full-time', description: 'Lead design for multiple product lines. Figma expertise and strong portfolio required.', requirements: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Adobe Suite'], posted: new Date(Date.now() - 3*86400000).toISOString(), active: true },
  { id: '4', tag: 'Backend', title: 'Node.js Developer', company: 'CloudBase Inc.', location: 'Remote · Pakistan', salary: 'PKR 2.5–4L/mo', type: 'Contract', description: 'Build scalable microservices and REST APIs. Experience with AWS or GCP is a plus.', requirements: ['Node.js', 'Express', 'MongoDB/PostgreSQL', 'Docker', 'REST/GraphQL'], posted: new Date(Date.now() - 4*86400000).toISOString(), active: true },
  { id: '5', tag: 'DevOps', title: 'Cloud Infrastructure Engineer', company: 'SkyOps', location: 'Faisalabad · Remote', salary: 'PKR 3–6L/mo', type: 'Full-time', description: 'Manage cloud infrastructure on AWS. Terraform and Kubernetes experience essential.', requirements: ['AWS/GCP', 'Kubernetes', 'Terraform', 'CI/CD', 'Linux'], posted: new Date().toISOString(), active: true },
  { id: '6', tag: 'Product', title: 'Product Manager', company: 'Startup Hub', location: 'Lahore · Hybrid', salary: 'PKR 2–3.5L/mo', type: 'Full-time', description: 'Drive product vision and roadmap. Work cross-functionally with engineering and design teams.', requirements: ['Product Strategy', 'Agile/Scrum', 'Data Analysis', 'Roadmapping', 'Stakeholder Mgmt'], posted: new Date(Date.now() - 5*86400000).toISOString(), active: true },
];

// ─── QUESTION BANK ───
const questionBank = {
  'Engineering': [
    { q: 'What does HTML stand for?', opts: ['HyperText Markup Language','High Tech Modern Language','HyperTransfer Markup Language','Home Tool Markup Language'], ans: 0 },
    { q: 'Which CSS property controls text size?', opts: ['font-weight','text-size','font-size','letter-size'], ans: 2 },
    { q: 'What is the correct way to declare a JavaScript variable?', opts: ['variable x = 5;','var x = 5;','x := 5;','int x = 5;'], ans: 1 },
    { q: 'Which HTTP method is used to submit form data?', opts: ['GET','PUT','POST','DELETE'], ans: 2 },
    { q: 'What does CSS stand for?', opts: ['Computer Style Sheets','Cascading Style Sheets','Creative Style System','Coded Styling Script'], ans: 1 },
    { q: 'In React, what hook manages local component state?', opts: ['useEffect','useState','useContext','useRef'], ans: 1 },
    { q: 'What is the time complexity of binary search?', opts: ['O(n)','O(n²)','O(log n)','O(1)'], ans: 2 },
    { q: 'What does DOM stand for?', opts: ['Document Object Model','Data Object Manager','Display Object Module','Document Order Map'], ans: 0 },
    { q: 'Which is NOT a JavaScript data type?', opts: ['String','Boolean','Float','Undefined'], ans: 2 },
    { q: 'What does API stand for?', opts: ['Application Programming Interface','Automated Protocol Integration','App Process Integration','Application Process Interface'], ans: 0 },
  ],
  'Data Science': [
    { q: 'What does ML stand for?', opts: ['Manual Learning','Machine Learning','Model Logic','Memory Layer'], ans: 1 },
    { q: 'Which Python library is most used for data manipulation?', opts: ['NumPy','Pandas','Matplotlib','Scikit-learn'], ans: 1 },
    { q: 'What is overfitting in machine learning?', opts: ['Model is too simple','Model performs well on training but poorly on test data','Model has too few parameters','None of the above'], ans: 1 },
    { q: 'What does CNN stand for in deep learning?', opts: ['Central Neural Network','Convolutional Neural Network','Connected Node Network','Core Network Node'], ans: 1 },
    { q: 'Which metric is used for classification accuracy?', opts: ['RMSE','MAE','F1-Score','R²'], ans: 2 },
    { q: 'What is gradient descent?', opts: ['A data sorting algorithm','An optimization algorithm','A normalization technique','A data split method'], ans: 1 },
    { q: 'What is a confusion matrix used for?', opts: ['Visualizing neural networks','Evaluating classification models','Preprocessing data','Feature selection'], ans: 1 },
  ],
  'Design': [
    { q: 'What does UX stand for?', opts: ['Unified Experience','User Experience','Ultra eXtended','User eXecution'], ans: 1 },
    { q: 'Which color model is used for screens?', opts: ['CMYK','RGB','HSL only','Pantone'], ans: 1 },
    { q: 'What is a wireframe in design?', opts: ['A final design mockup','A low-fidelity skeletal layout','A CSS framework','An icon set'], ans: 1 },
    { q: 'What is the 60-30-10 rule in design?', opts: ['Page load rule','Color distribution rule','Font sizing rule','Grid rule'], ans: 1 },
    { q: 'Which principle means grouping related elements together?', opts: ['Contrast','Proximity','Alignment','Repetition'], ans: 1 },
    { q: 'What is kerning?', opts: ['Line height adjustment','Spacing between letters','Font weight','Text shadow'], ans: 1 },
    { q: "What does 'affordance' mean in UI design?", opts: ['Color scheme','Visual cue that suggests how to interact','Animation speed','Navigation depth'], ans: 1 },
  ],
  'Backend': [
    { q: 'What is REST?', opts: ['A sleep API','Representational State Transfer','Remote Event Service Transfer','Runtime Express Stack Transfer'], ans: 1 },
    { q: 'What does CRUD stand for?', opts: ['Create, Read, Update, Delete','Copy, Run, Update, Deploy','Create, Render, Use, Delete','Connect, Read, Undo, Deploy'], ans: 0 },
    { q: 'Which HTTP status code means "Not Found"?', opts: ['200','401','404','500'], ans: 2 },
    { q: 'What is middleware in Express.js?', opts: ['A database layer','Functions that execute during req/res cycle','A templating engine','An ORM'], ans: 1 },
    { q: 'What is JWT used for?', opts: ['Database queries','Authentication tokens','HTML rendering','File uploads'], ans: 1 },
    { q: 'What does SQL stand for?', opts: ['Structured Query Language','Simple Question Language','System Query Logic','Standard Query Loader'], ans: 0 },
    { q: 'What is the purpose of indexing in databases?', opts: ['Encrypt data','Speed up data retrieval','Delete duplicate rows','Create backups'], ans: 1 },
  ],
  'DevOps': [
    { q: 'What does CI/CD stand for?', opts: ['Code Integration/Code Deployment','Continuous Integration/Continuous Delivery','Container Infrastructure/Cloud Deploy','Custom Integration/Cloud Delivery'], ans: 1 },
    { q: 'What is Docker used for?', opts: ['Frontend styling','Containerizing applications','Database management','Version control'], ans: 1 },
    { q: 'What is Kubernetes?', opts: ['A programming language','A container orchestration platform','A cloud storage service','A monitoring tool'], ans: 1 },
    { q: 'What is Infrastructure as Code (IaC)?', opts: ['Writing frontend code','Managing infra through config files','A cloud pricing model','An API standard'], ans: 1 },
    { q: 'Which tool is used for infrastructure provisioning by HashiCorp?', opts: ['Ansible','Terraform','Puppet','Chef'], ans: 1 },
    { q: 'What is a load balancer?', opts: ['Measures CPU load','Distributes traffic across servers','Compresses files','Encrypts data'], ans: 1 },
    { q: 'What does SLA stand for?', opts: ['Server Latency Agreement','Service Level Agreement','Software License Agreement','System Load Allocation'], ans: 1 },
  ],
  'Product': [
    { q: 'What is an MVP in product development?', opts: ['Most Valuable Player','Minimum Viable Product','Maximum Value Proposition','Master Version Plan'], ans: 1 },
    { q: 'What is the purpose of a product roadmap?', opts: ['Track bugs','Plan and prioritize product direction','Write user stories','Manage team salaries'], ans: 1 },
    { q: 'What does KPI stand for?', opts: ['Key Product Indicator','Key Performance Indicator','Knowledge Process Index','Key Priority Item'], ans: 1 },
    { q: 'What is A/B testing?', opts: ['Testing two databases','Comparing two versions to see which performs better','Alpha and Beta software testing','Two-factor authentication test'], ans: 1 },
    { q: 'What is a user story?', opts: ['A product marketing story','A description of a feature from the user perspective','A bug report','A technical spec'], ans: 1 },
    { q: 'What is the Agile methodology?', opts: ['A waterfall variant','Iterative, flexible development approach','A strict project plan','A DevOps pipeline'], ans: 1 },
    { q: 'What is churn rate?', opts: ['Revenue growth rate','Percentage of customers who stop using a product','Number of new features','Load time metric'], ans: 1 },
  ],
};

// ─── APPLICATIONS ───
const applications = [];

// ─── TEST SESSIONS ───
const testSessions = new Map();

// ─── ACTIVITY LOGS ───
const activityLogs = [];

// ─── BANNED CANDIDATES ───
const bannedEmails = new Set();

// ─── ADMINS ───
const admins = [
  { id: 'admin-1', username: 'admin', passwordHash: bcrypt.hashSync('admin123', 10), name: 'TalentAI Admin', role: 'superadmin' }
];

// ─── STATS ───
const stats = {
  candidatesTested: 12400,
  companiesHiring: 840,
  integrityScore: 98,
  positionsFilled: 3200,
  totalRevenue: 4250000,
  avgTestScore: 72,
};

// ─── REVENUE DATA ───
const revenueData = [
  { month: 'Jan', revenue: 320000, hires: 45 },
  { month: 'Feb', revenue: 410000, hires: 58 },
  { month: 'Mar', revenue: 380000, hires: 52 },
  { month: 'Apr', revenue: 520000, hires: 71 },
  { month: 'May', revenue: 490000, hires: 68 },
  { month: 'Jun', revenue: 610000, hires: 84 },
  { month: 'Jul', revenue: 580000, hires: 79 },
  { month: 'Aug', revenue: 720000, hires: 98 },
  { month: 'Sep', revenue: 680000, hires: 92 },
  { month: 'Oct', revenue: 850000, hires: 115 },
  { month: 'Nov', revenue: 790000, hires: 107 },
  { month: 'Dec', revenue: 920000, hires: 128 },
];

// ─── LOG ACTIVITY ───
function logActivity(action, details, adminId = null) {
  activityLogs.unshift({
    id: uuidv4(),
    action,
    details,
    adminId,
    timestamp: new Date().toISOString(),
  });
  if (activityLogs.length > 500) activityLogs.pop();
}

module.exports = { jobs, questionBank, applications, testSessions, activityLogs, bannedEmails, admins, stats, revenueData, logActivity };
