import { Pool as NeonPool, neonConfig } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import pg from "pg";
import ws from "ws";
import * as schema from "@shared/schema";

const { Pool: PgPool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set. Did you forget to provision a database?");
}

function shouldUseNodePg(connectionString: string) {
  try {
    const url = new URL(connectionString);
    return !url.hostname.endsWith(".neon.tech");
  } catch {
    return true;
  }
}

const databaseUrl = process.env.DATABASE_URL;
const useNodePg = shouldUseNodePg(databaseUrl);

if (!useNodePg) {
  neonConfig.webSocketConstructor = ws;
}

export const pool = useNodePg
  ? new PgPool({ connectionString: databaseUrl })
  : new NeonPool({ connectionString: databaseUrl });

export const db = useNodePg
  ? drizzlePg(pool as PgPool, { schema })
  : drizzleNeon(pool as NeonPool, { schema });

export async function ensureTestCertificateColumns() {
  const client = await pool.connect();
  try {
    const cols = [
      'drawing_number TEXT', 'drawing_revision TEXT', 'part_number TEXT',
      'material_grade_id VARCHAR', 'material_spec TEXT',
      "en10204_type TEXT DEFAULT '3.1'",
      'supply_condition TEXT', 'mtc_reference TEXT',
      'piece_count INTEGER', 'weight_kg DECIMAL(15,4)',
      'chem_c DECIMAL(6,4)', 'chem_mn DECIMAL(6,4)', 'chem_si DECIMAL(6,4)',
      'chem_s DECIMAL(6,4)', 'chem_p DECIMAL(6,4)', 'chem_cr DECIMAL(6,4)',
      'chem_ni DECIMAL(6,4)', 'chem_mo DECIMAL(6,4)', 'chem_cu DECIMAL(6,4)',
      'chem_v DECIMAL(6,4)', 'chem_al DECIMAL(6,4)', 'chem_ti DECIMAL(6,4)',
      'chem_nb DECIMAL(6,4)', 'chem_b DECIMAL(6,4)', 'chem_n DECIMAL(6,4)',
      'mech_tensile DECIMAL(8,2)', 'mech_yield DECIMAL(8,2)',
      'mech_elongation DECIMAL(5,2)', 'mech_reduction_of_area DECIMAL(5,2)',
      'mech_hardness DECIMAL(5,1)', 'mech_hardness_unit TEXT',
      'mech_impact_energy DECIMAL(6,2)',
      'sales_order_id VARCHAR', 'sales_order_line_id VARCHAR', 'dispatch_id VARCHAR',
      'inspector_name TEXT', 'inspector_designation TEXT'
    ];
    for (const col of cols) {
      try {
        await client.query('ALTER TABLE test_certificates ADD COLUMN IF NOT EXISTS ' + col);
      } catch {}
    }
  } finally {
    client.release();
  }
}
