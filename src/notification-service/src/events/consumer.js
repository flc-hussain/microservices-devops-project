const amqp = require('amqplib');
const logger = require('../config/logger');
async function startConsumer() {
  if (process.env.SKIP_RABBIT === 'true') return;
  try {
    const conn = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost:5672');
    const ch = await conn.createChannel();
    await ch.assertQueue('order.created', { durable: true });
    ch.consume('order.created', (msg) => {
      if (!msg) return;
      const payload = JSON.parse(msg.content.toString());
      logger.info({ event: 'order.created', message: `Order ${payload.orderId} confirmation notification sent` });
      ch.ack(msg);
    });
  } catch (error) { logger.error(`RabbitMQ consumer failed: ${error.message}`); }
}
module.exports = startConsumer;
