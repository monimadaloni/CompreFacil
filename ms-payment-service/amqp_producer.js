const amqp = require('amqplib');
const AMQP_URL = process.env.AMQP_URL || 'amqp://localhost';

let connection = null;
let channel = null;

async function connectAMQP() {
  try {
    connection = await amqp.connect(AMQP_URL);
    channel = await connection.createChannel();
    console.log("Conectado ao RabbitMQ como Produtor.");
  } catch (error) {
    console.error("Erro ao conectar ao RabbitMQ:", error.message);

    setTimeout(connectAMQP, 5000);
  }
}

function publishMessage(queue, payload) {
  if (!channel) {
    console.error("Canal AMQP não estabelecido. Mensagem não enviada.");
    return;
  }


  channel.assertQueue(queue, { durable: true });


  channel.sendToQueue(
    queue,
    Buffer.from(JSON.stringify(payload)),
    { persistent: true }
  );
  console.log(`[x] Publicado na fila '${queue}': ID ${payload.transactionId}, Status ${payload.status}`);
}

module.exports = {
  connectAMQP,
  publishMessage
};