const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: 5432,
});


async function initDB() {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS transactions (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255) NOT NULL,
                amount DECIMAL(10, 2) NOT NULL,
                status VARCHAR(50) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
    console.log("Tabela 'transactions' verificada/criada com sucesso.");
  } catch (err) {
    console.error("Erro ao inicializar o banco de dados:", err);
    process.exit(1);
  }
}


async function createTransaction(userId, amount) {
  const res = await pool.query(
    "INSERT INTO transactions (user_id, amount, status) VALUES ($1, $2, 'PENDENTE') RETURNING id",
    [userId, amount]
  );
  return res.rows[0].id;
}


async function updateTransactionStatus(transactionId, status) {
  await pool.query(
    "UPDATE transactions SET status = $1 WHERE id = $2",
    [status, transactionId]
  );
}

module.exports = {
  initDB,
  createTransaction,
  updateTransactionStatus,
};