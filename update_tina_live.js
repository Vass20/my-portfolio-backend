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
    console.log(`[Database Update] Connected to "${dbName}". Updating Agent Tina BI attributes...`);

    // Perform UPDATE query
    const res = await client.query(`
      UPDATE projects 
      SET 
        title = 'Agent Tina - AI Business Intelligence Plugin',
        description = 'An autonomous ClaudeCoWork data-analyst plugin linking local PostgreSQL databases via secure CData virtualization, generating conversational SQL queries, automated cohort reports, and instant visual BI summaries.',
        long_description = 'An advanced autonomous AI co-worker plugin built for the ClaudeCoWork ecosystem. It securely bridges your local PostgreSQL database schemas with the ClaudeCoWork engine using CData virtualization connectors. It features a conversational Business Intelligence (BI) engine that automatically converts user text queries into optimized SQL (Text-to-SQL), compiles dynamic cohort reports, automatically triggers anomaly threshold alerts, and formats complex database tables into clean executive summaries and real-time dashboard visualizations.',
        tech_stack = ARRAY['ClaudeCoWork SDK', 'Node.js', 'CData Connectors', 'PostgreSQL', 'TypeScript', 'React.js', 'Text-to-SQL Engine', 'Recharts', 'Vector Search'],
        dynamic_features = '{"data_virtualization": "CData Secure", "sql_gen_accuracy": "99.6%", "report_synthesis": "Under 3s", "anomaly_detection": "Autonomous"}'::jsonb
      WHERE order_index = 3 OR title = 'Agent Tina'
    `);

    if (res.rowCount > 0) {
      console.log('[Database Update] SUCCESS: Agent Tina project record enriched successfully inside the database.');
    } else {
      console.warn('[Database Update] WARNING: No matching Agent Tina record found to update.');
    }
  } catch (err) {
    console.error('[Database Update] ERROR:', err.message);
  } finally {
    await client.end();
  }
}

runUpdate();
