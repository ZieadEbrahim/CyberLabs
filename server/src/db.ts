import mysql from 'mysql2/promise'

export const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  port: Number(process.env.MYSQL_PORT ?? 3306),
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
  // Return DATE/DATETIME/TIMESTAMP columns as their raw 'YYYY-MM-DD[ HH:MM:SS]'
  // strings instead of JS Date objects — avoids the server's local timezone
  // reinterpreting an activity_date on read (streak logic compares plain
  // date strings, same as the Postgres/PostgREST behavior this replaces).
  dateStrings: true,
})
