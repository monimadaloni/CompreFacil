const amqp = require('amqplib');
const AMQP_URL = process.env.AMQP_URL || 'amqp://localhost';


function sendNotification(userId, message) {
  console.log(`\n==============================================`);
  console.log(`✉️ ENVIANDO NOTIFICAÇÃO PARA: ${userId}`);
  console.log(`📝 CONTEÚDO: ${message}`);
  console.log(`==============================================\n`);
}

async function startConsumer() {
  try {
    const connection = await amqp.connect(AMQP_URL);
    const channel = await connection.createChannel();
    console.log("Conectado ao RabbitMQ como Consumer.");

    const receivedQueue = 'payment.status.received';
    await channel.assertQueue(receivedQueue, { durable: true });
    console.log(`[*] Aguardando mensagens em ${receivedQueue}.`);

    channel.consume(receivedQueue, (msg) => {
      if (msg !== null) {
        const payload = JSON.parse(msg.content.toString());

        const message = `Olá, sua solicitação de transação ${payload.transactionId} foi recebida e está PENDENTE de processamento.`;
        sendNotification(payload.userId, message);

        channel.ack(msg);
      }
    }, {
      noAck: false
    });


    const confirmedQueue = 'payment.status.confirmed';
    await channel.assertQueue(confirmedQueue, { durable: true });
    console.log(`[*] Aguardando mensagens em ${confirmedQueue}.`);

    channel.consume(confirmedQueue, (msg) => {
      if (msg !== null) {
        const payload = JSON.parse(msg.content.toString());


        const message = `Parabéns! Sua transação ${payload.transactionId} foi CONFIRMADA com sucesso.`;
        sendNotification(payload.userId, message);


        channel.ack(msg);
      }
    }, {
      noAck: false
    });

  } catch (error) {
    console.error("Erro ao iniciar o Consumer AMQP:", error.message);
    setTimeout(startConsumer, 5000);
  }
}

module.exports = {
  startConsumer
};