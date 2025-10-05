const express = require('express');
const { initDB, createTransaction, updateTransactionStatus } = require('./db');
const { connectAMQP, publishMessage } = require('./amqp_producer');

const app = express();
const PORT = 3000;

app.use(express.json());

async function simulateTransactionConfirmation(transactionId) {
  console.log(`Simulando processamento da transação ${transactionId}...`);


  await new Promise(resolve => setTimeout(resolve, 5000));


  await updateTransactionStatus(transactionId, 'SUCESSO');
  console.log(`Transação ${transactionId} confirmada (SUCESSO) no DB.`);


  publishMessage('payment.status.confirmed', {
    transactionId: transactionId,
    status: 'SUCESSO',
    userId: 'cliente_123'
  });
}


app.post('/api/transactions', async (req, res) => {
  const { userId, amount } = req.body;

  if (!userId || !amount) {
    return res.status(400).send('userId e amount são obrigatórios.');
  }

  try {

    const transactionId = await createTransaction(userId, amount);


    publishMessage('payment.status.received', {
      transactionId: transactionId,
      status: 'PENDENTE',
      userId: userId
    });

    simulateTransactionConfirmation(transactionId);

    return res.status(202).json({
      message: 'Solicitação de transação recebida. Processamento assíncrono iniciado.',
      transactionId: transactionId,
      initialStatus: 'PENDENTE'
    });

  } catch (error) {
    console.error('Erro ao processar transação:', error);
    res.status(500).send('Erro interno do servidor.');
  }
});


async function start() {
  await initDB();
  await connectAMQP();

  app.listen(PORT, () => {
    console.log(`Serviço de Pagamento rodando na porta ${PORT}`);
  });
}

start();