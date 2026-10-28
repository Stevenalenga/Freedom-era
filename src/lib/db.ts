import mysql, { Pool, RowDataPacket } from 'mysql2/promise';
import { QueryResult } from 'mysql2';

let pool: Pool | null = null;

function readEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: readEnv('MYSQL_HOST'),
      port: Number(process.env.MYSQL_PORT || 3306),
      user: readEnv('MYSQL_USER'),
      password: readEnv('MYSQL_PASSWORD'),
      database: readEnv('MYSQL_DATABASE'),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  return pool;
}

export async function queryRows<T extends RowDataPacket>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await getPool().query<T[]>(sql, params);
  return rows;
}

export async function executeSql(sql: string, params: (string | number | boolean | null)[] = []): Promise<QueryResult> {
  const [result] = await getPool().execute(sql, params);
  return result as QueryResult;
}
