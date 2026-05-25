import pg from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let isPgMode = false;
let pool = null;

const mockDbPath = path.join(__dirname, 'db.json');

const defaultDbContent = {
  projects: [
    {
      id: 1,
      title: "Truco - Loyalty Platform",
      description: "A white-label, configuration-driven loyalty and rewards platform engineered to dynamically adapt branding, rule engines, and user dashboards.",
      long_description: "A highly scalable, next-generation B2C customer rewards platform. Built using a modular, configuration-driven layout system that empowers business clients to roll out custom-branded loyalty campaigns within minutes. Features gamification mechanisms like live rankings, reward streaks, and scratch cards. Seamlessly integrated with high-speed REST APIs using Node.js, pg pool caching, and WebSockets to handle real-time leaderboard sync.",
      tech_stack: ["React Native", "Expo", "TypeScript", "Node.js", "PostgreSQL", "Redux Toolkit", "Tailwind CSS", "WebSockets"],
      role: "Lead Frontend & Mobile Developer",
      dynamic_features: {
        "Active Users": "50K+",
        "Load Time": "Under 120ms",
        "User Engagement": "+35%",
        "Custom Setup": "Under 5 mins"
      },
      project_type: "B2C",
      live_url: "https://truco-loyalty-showcase.vercel.app",
      github_url: "https://github.com/vasanthc/truco-loyalty",
      order_index: 1
    },
    {
      id: 2,
      title: "Enterprise CRM System",
      description: "A secure, high-performance customer relationship dashboard providing automated sales funnels, live analytics, and real-time client sync.",
      long_description: "An enterprise-grade, high-performance B2B relationship dashboard engineered to streamline sales workflows and customer success operations. Leverages a robust C# .NET Core backend coupled with an ultra-responsive Next.js front-end. Features advanced live charts, automated client tracking, granular role-based access control (RBAC), and interactive pipelines for tracking lead values.",
      tech_stack: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "C# .NET Core", "SQL Server", "PostgreSQL", "Recharts", "Docker"],
      role: "Full Stack Engineer",
      dynamic_features: {
        "Data Sync": "Real-Time (<50ms)",
        "Sales Accuracy": "99.8%",
        "Conversion Boost": "28%",
        "Business Volume": "$2.4M/mo"
      },
      project_type: "B2B",
      live_url: "https://enterprise-crm-showcase.vercel.app",
      github_url: "https://github.com/vasanthc/enterprise-crm",
      order_index: 2
    }
  ],
  experience: [
    {
      id: 1,
      company: "Avaniko Technologies",
      role: "Frontend Developer",
      location: "Chennai, India",
      start_date: "10/2023",
      end_date: "Present",
      achievements: [
        "Engineered scalable C# REST APIs and optimized PostgreSQL/SQL Server queries, speeding up dashboard server responses by 25%.",
        "Launched a custom-branded B2C mobile loyalty application using React Native & Expo, increasing active client engagement by 35% in three months.",
        "Spearheaded transition to automated CI/CD pipelines via GitHub Actions, executing test scripts and slicing build-to-deploy pipelines from 40 down to 8 minutes.",
        "Championed the development of a reusable, glassmorphic component library, saving over 30+ engineering hours per project sprint.",
        "Refined application UI/UX during agile sprints, collaborating with design partners to integrate interactive data visualizer panels and smooth spring-based animations."
      ]
    }
  ],
  messages: []
};

const checkDatabaseMode = async () => {
  pool = new Pool({
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    host: process.env.PGHOST || 'localhost',
    port: parseInt(process.env.PGPORT || '5432'),
    database: process.env.PGDATABASE || 'portfolio_db',
    connectionTimeoutMillis: 1500
  });

  try {
    const client = await pool.connect();
    client.release();
    isPgMode = true;
    console.log('[Database] SUCCESS: Connected to PostgreSQL instance.');
  } catch (err) {
    isPgMode = false;
    console.warn(`[Database] WARNING: PostgreSQL connection failed (${err.message}).`);
    console.warn('[Database] FALLBACK ACTIVE: Booting server using local flat-file JSON database.');
    
    if (!fs.existsSync(mockDbPath)) {
      fs.writeFileSync(mockDbPath, JSON.stringify(defaultDbContent, null, 2));
      console.log('[Database] Local database seeded in backend/db.json.');
    }
  }
};

await checkDatabaseMode();

export const query = async (text, params) => {
  if (isPgMode) {
    return pool.query(text, params);
  } else {
    // Read local file
    const rawData = fs.readFileSync(mockDbPath, 'utf8');
    const data = JSON.parse(rawData);

    if (text.includes('SELECT * FROM projects')) {
      return { rows: data.projects };
    }
    
    if (text.includes('SELECT * FROM experience')) {
      return { rows: data.experience };
    }

    if (text.includes('INSERT INTO messages')) {
      const [name, email, message] = params;
      const newMessage = {
        id: data.messages.length + 1,
        name,
        email,
        message,
        created_at: new Date().toISOString()
      };
      data.messages.push(newMessage);
      fs.writeFileSync(mockDbPath, JSON.stringify(data, null, 2));
      return { rows: [newMessage] };
    }

    throw new Error(`Unsupported fallback query: ${text}`);
  }
};

export { isPgMode };
export default pool;
