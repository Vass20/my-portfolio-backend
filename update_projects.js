import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pg;

async function runUpdate() {
  const dbName = process.env.PGDATABASE || 'freelance';
  const user = process.env.PGUSER || 'postgres';
  const password = process.env.PGPASSWORD || 'Vas2028';
  const host = process.env.PGHOST || 'localhost';
  const port = parseInt(process.env.PGPORT || '5432');

  console.log(`[Database Update] Connecting to "${dbName}"...`);

  const client = new Client({
    user,
    password,
    host,
    port,
    database: dbName,
  });

  try {
    await client.connect();
    console.log(`[Database Update] Connected to "${dbName}". Verifying projects list...`);

    // Check if Agent Tina exists
    const tinaCheck = await client.query("SELECT id FROM projects WHERE title = 'Agent Tina'");
    if (tinaCheck.rowCount === 0) {
      console.log('[Database Update] "Agent Tina" missing. Inserting...');
      await client.query(`
        INSERT INTO projects (title, description, long_description, tech_stack, role, dynamic_features, project_type, live_url, github_url, order_index) VALUES
        (
          'Agent Tina',
          'An advanced AI-powered analytics and reports checking tool developed as a ClaudeCoWork plugin.',
          'An AI-powered co-worker plugin built for the ClaudeCoWork ecosystem. It securely bridges your local PostgreSQL database schemas with the ClaudeCoWork plugin using advanced CData virtualization connectors. It acts as an automated analytics and report checking system, allowing teams to conversationalize their database queries and generate clean, dynamic reports instantly.',
          ARRAY['ClaudeCoWork SDK', 'Node.js', 'CData Connectors', 'PostgreSQL', 'TypeScript', 'React.js', 'Tailwind CSS'],
          'Core Plugin Architect',
          '{"data_linkage": "CData Secure", "query_latency": "<35ms", "accuracy_rate": "99.4%", "report_speed": "Under 3s"}'::jsonb,
          'B2B',
          'https://agent-tina-showcase.vercel.app',
          'https://github.com/vasanthc/agent-tina-plugin',
          3
        )
      `);
      console.log('[Database Update] "Agent Tina" successfully inserted.');
    } else {
      console.log('[Database Update] "Agent Tina" already exists.');
    }

    // Check if Pipeline CRM exists
    const crmCheck = await client.query("SELECT id FROM projects WHERE title = 'Pipeline CRM & Chatbot'");
    if (crmCheck.rowCount === 0) {
      console.log('[Database Update] "Pipeline CRM & Chatbot" missing. Inserting...');
      await client.query(`
        INSERT INTO projects (title, description, long_description, tech_stack, role, dynamic_features, project_type, live_url, github_url, order_index) VALUES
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
      console.log('[Database Update] "Pipeline CRM & Chatbot" successfully inserted.');
    } else {
      console.log('[Database Update] "Pipeline CRM & Chatbot" already exists.');
    }

    console.log('[Database Update] SUCCESS: Local database projects list matches active frontend features.');
  } catch (err) {
    console.error('[Database Update] ERROR:', err.message);
  } finally {
    await client.end();
  }
}

runUpdate();
