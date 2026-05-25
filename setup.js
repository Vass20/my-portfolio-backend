import pg from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const { Client } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSetup() {
  const dbName = process.env.PGDATABASE || 'freelance';
  const user = process.env.PGUSER || 'postgres';
  const password = process.env.PGPASSWORD || 'postgres';
  const host = process.env.PGHOST || 'localhost';
  const port = parseInt(process.env.PGPORT || '5432');

  console.log(`[Database Setup] Connecting to PostgreSQL on ${host}:${port} as user "${user}"...`);

  // Connect to default 'postgres' database first to check/create the target database
  const initialClient = new Client({
    user,
    password,
    host,
    port,
    database: 'postgres',
  });

  try {
    await initialClient.connect();
    console.log('[Database Setup] Connected to default "postgres" database.');
  } catch (err) {
    console.error(`[Database Setup] ERROR connecting to PostgreSQL:`);
    console.error(err.message);
    console.log('\n--- DIAGNOSTIC ACTION REQUIRED ---');
    console.log(`Please make sure your local PostgreSQL service is running on port ${port}.`);
    console.log(`If your "postgres" user password is not "${password}", open "backend/.env" and set PGPASSWORD to your correct database password.`);
    console.log('Then run "npm run setup" again.\n');
    process.exit(1);
  }

  // Check if target database exists
  try {
    const res = await initialClient.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
    if (res.rowCount === 0) {
      console.log(`[Database Setup] Database "${dbName}" does not exist. Creating...`);
      await initialClient.query(`CREATE DATABASE "${dbName}"`);
      console.log(`[Database Setup] Database "${dbName}" created successfully!`);
    } else {
      console.log(`[Database Setup] Database "${dbName}" already exists.`);
    }
  } catch (err) {
    console.error('[Database Setup] Error checking or creating database:', err.message);
    await initialClient.end();
    process.exit(1);
  } finally {
    await initialClient.end();
  }

  // Re-connect directly to the target database to initialize tables and seed data
  console.log(`[Database Setup] Connecting directly to "${dbName}"...`);
  const dbClient = new Client({
    user,
    password,
    host,
    port,
    database: dbName,
  });

  try {
    await dbClient.connect();
    console.log(`[Database Setup] Connected to "${dbName}". Creating schemas if not exist...`);

    const sqlFilePath = path.join(__dirname, 'init.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

    // Run schema migrations (CREATE TABLE IF NOT EXISTS)
    await dbClient.query(sqlContent);
    console.log('[Database Setup] Schemas loaded successfully.');

    // Conditionally seed Projects table
    const projectCountRes = await dbClient.query('SELECT COUNT(*) FROM projects');
    const projectCount = parseInt(projectCountRes.rows[0].count);

    if (projectCount === 0) {
      console.log('[Database Setup] Seeding projects data...');
      await dbClient.query(`
        INSERT INTO projects (title, description, long_description, tech_stack, role, dynamic_features, project_type, live_url, github_url, order_index) VALUES
        (
            'Truco - Loyalty Platform',
            'A white-label, configuration-driven loyalty and rewards platform engineered to dynamically adapt branding, rule engines, and user dashboards.',
            'A highly scalable, next-generation B2C customer rewards platform. Built using a modular, configuration-driven layout system that empowers business clients to roll out custom-branded loyalty campaigns within minutes. Features gamification mechanisms like live rankings, reward streaks, and scratch cards. Seamlessly integrated with high-speed REST APIs using Node.js, pg pool caching, and WebSockets to handle real-time leaderboard sync.',
            ARRAY['React Native', 'Expo', 'TypeScript', 'Node.js', 'PostgreSQL', 'Redux Toolkit', 'Tailwind CSS', 'WebSockets'],
            'Lead Frontend & Mobile Developer',
            '{"active_users": "50K+", "load_time_reduction": "45%", "gamification_engagement": "+35%", "customization_speed": "Under 5 mins"}'::jsonb,
            'B2C',
            'https://truco-loyalty-showcase.vercel.app',
            'https://github.com/vasanthc/truco-loyalty',
            1
        ),
        (
            'Enterprise CRM System',
            'A secure, high-performance customer relationship dashboard providing automated sales funnels, live analytics, and real-time client sync.',
            'An enterprise-grade, high-performance B2B relationship dashboard engineered to streamline sales workflows and customer success operations. Leverages a robust C# .NET Core backend coupled with an ultra-responsive Next.js front-end. Features advanced live charts, automated client tracking, granular role-based access control (RBAC), and interactive pipelines for tracking lead values.',
            ARRAY['Next.js', 'React.js', 'TypeScript', 'Tailwind CSS', 'C# .NET Core', 'SQL Server', 'PostgreSQL', 'Recharts', 'Docker'],
            'Full Stack Engineer',
            '{"sales_pipeline_accuracy": "99.8%", "lead_conversion_boost": "28%", "data_sync_speed": "Real-Time (<50ms)", "monthly_business_volume": "$2.4M"}'::jsonb,
            'B2B',
            'https://enterprise-crm-showcase.vercel.app',
            'https://github.com/vasanthc/enterprise-crm',
            2
        ),
        (
            'Agent Tina - AI Business Intelligence Plugin',
            'An autonomous ClaudeCoWork data-analyst plugin linking local PostgreSQL databases via secure CData virtualization, generating conversational SQL queries, automated cohort reports, and instant visual BI summaries.',
            'An advanced autonomous AI co-worker plugin built for the ClaudeCoWork ecosystem. It securely bridges your local PostgreSQL database schemas with the ClaudeCoWork engine using CData virtualization connectors. It features a conversational Business Intelligence (BI) engine that automatically converts user text queries into optimized SQL (Text-to-SQL), compiles dynamic cohort reports, automatically triggers anomaly threshold alerts, and formats complex database tables into clean executive summaries and real-time dashboard visualizations.',
            ARRAY['ClaudeCoWork SDK', 'Node.js', 'CData Connectors', 'PostgreSQL', 'TypeScript', 'React.js', 'Text-to-SQL Engine', 'Recharts', 'Vector Search'],
            'Core Plugin Architect',
            '{"data_virtualization": "CData Secure", "sql_gen_accuracy": "99.6%", "report_synthesis": "Under 3s", "anomaly_detection": "Autonomous"}'::jsonb,
            'B2B',
            'https://agent-tina-showcase.vercel.app',
            'https://github.com/vasanthc/agent-tina-plugin',
            3
        ),
        (
            'Pipeline CRM & Chatbot',
            'An enterprise-grade CRM board integrated with a custom-trained conversational RAG AI chatbot.',
            'A complete sales pipeline relationship manager (CRM) web application. Features interactive drag-and-drop opportunity boards, analytical dashboards, and an integrated conversational chatbot. The chatbot uses Retrieval-Augmented Generation (RAG) to conversationalize deal routing, answer standard client queries, schedule prospect calendar meetings, and automatically log updates into the database.',
            ARRAY['Next.js', 'React.js', 'TypeScript', 'Node.js', 'Express', 'OpenAI API', 'Tailwind CSS', 'PostgreSQL', 'Framer Motion'],
            'Full Stack Developer',
            '{"chat_retention": "85%", "pipeline_sync": "Real-time", "routing_speed": "+40%", "monthly_active": "$1.8M"}'::jsonb,
            'B2B',
            'https://pipeline-crm-chatbot.vercel.app',
            'https://github.com/vasanthc/pipeline-crm-chatbot',
            4
        )
      `);
      console.log('[Database Setup] Projects seeded successfully.');
    } else {
      console.log('[Database Setup] Projects table already contains records. Skipping seed insertion.');
    }

    // Conditionally seed Experience table
    const expCountRes = await dbClient.query('SELECT COUNT(*) FROM experience');
    const expCount = parseInt(expCountRes.rows[0].count);

    if (expCount === 0) {
      console.log('[Database Setup] Seeding experience timeline...');
      await dbClient.query(`
        INSERT INTO experience (company, role, location, start_date, end_date, achievements) VALUES
        (
            'Avaniko Technologies',
            'Frontend Developer',
            'Chennai, India',
            '10/2023',
            'Present',
            ARRAY[
                'Engineered scalable C# REST APIs and optimized PostgreSQL/SQL Server queries, speeding up dashboard server responses by 25%.',
                'Launched a custom-branded B2C mobile loyalty application using React Native & Expo, increasing active client engagement by 35% in three months.',
                'Spearheaded transition to automated CI/CD pipelines via GitHub Actions, executing test scripts and slicing build-to-deploy pipelines from 40 down to 8 minutes.',
                'Championed the development of a reusable, glassmorphic component library, saving over 30+ engineering hours per project sprint.',
                'Refined application UI/UX during agile sprints, collaborating with design partners to integrate interactive data visualizer panels and smooth spring-based animations.'
            ]
        )
      `);
      console.log('[Database Setup] Experience timeline seeded successfully.');
    } else {
      console.log('[Database Setup] Experience table already contains records. Skipping seed insertion.');
    }

    console.log('[Database Setup] SUCCESS! Safe migrations complete.');
  } catch (err) {
    console.error('[Database Setup] Error running schema initialization:', err.message);
    process.exit(1);
  } finally {
    await dbClient.end();
  }
}

runSetup();
