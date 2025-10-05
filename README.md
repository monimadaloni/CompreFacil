Desafio CompreFácil: Microsserviços de Pagamento e Notificação
Este projeto implementa dois microsserviços independentes em Node.js (ms-payment-service e ms-notification-service) que se comunicam de forma assíncrona via RabbitMQ, conforme o desafio proposto. A persistência é realizada em um banco de dados PostgreSQL.

Pré-requisitos

- Docker e Docker Compose instalados.
- Git.

Como Executar o Projeto

1. Clonar o Repositório

Bash

git clone [https://github.com/monimadaloni/CompreFacil.git]
cd DSMD_GR02_Desafio_Agenda

2. Inicializar a Infraestrutura e os Microsserviços
   Execute o comando abaixo na pasta raiz (DSMD_GR02_Desafio_Agenda/). O Docker Compose construirá as imagens e iniciará os quatro containers: postgres, rabbitmq, ms-payment-service (porta 3000) e ms-notification-service (porta 3001).

Bash

docker-compose up --build -d

3. Verificar o Status dos Serviços
   Confirme se os serviços estão ativos:

Bash

docker-compose ps
Você deve ver as mensagens de "Conectado" nos logs dos serviços, indicando que o PostgreSQL e o RabbitMQ estão online.

Bash

docker-compose logs -f ms-payment-service
docker-compose logs -f ms-notification-service

4. Executar o Fluxo de Transação (Teste)
   O fluxo é iniciado com uma chamada REST para o ms-payment-service. Use o comando curl ou uma ferramenta como Postman:

Bash

curl -X POST http://localhost:3000/api/transactions \
-H "Content-Type: application/json" \
-d '{"userId": "cliente_999", "amount": 150.75}'

Resultado Esperado (Verifique os logs do console):

1. ms-payment-service (Log I e II):

Recebe a solicitação.

Insere no DB (Status PENDENTE).

Publica na fila payment.status.received.

Inicia a simulação de 5s para confirmação.

2. ms-notification-service (Log III - Imediato):

Consome a mensagem payment.status.received.

Mostra o envio da Notificação de Recebimento.

3. ms-payment-service (Log IV e V - Após 5s):

Finaliza a simulação.

Atualiza o DB (Status SUCESSO).

Publica na fila payment.status.confirmed.

4. ms-notification-service (Log VI - Imediato):

- Consome a mensagem payment.status.confirmed.

- Mostra o envio da Notificação de Confirmação.

Este processo demonstra a independência e a comunicação assíncrona entre os serviços, atendendo a todos os critérios do desafio.
