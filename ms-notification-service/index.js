const express = require('express');
const { startConsumer } = require('./amqp_consumer');

const app = express();
const PORT = 3001;


startConsumer();

app.listen(PORT, () => {
  console.log(`Serviço de Notificação rodando na porta ${PORT}.`);
  console.log(`Serviço aguardando mensagens no RabbitMQ.`);
});