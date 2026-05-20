const amqp = require('amqplib');
let channel;
async function getChannel() {
  if (channel) return channel;
  const conn = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost:5672');
  channel = await conn.createChannel();
  await channel.assertQueue('order.created', { durable: true });
  return channel;
}
async function publishOrderCreated(order) {
  try {
    const ch = await getChannel();
    ch.sendToQueue('order.created', Buffer.from(JSON.stringify(order)), { persistent: true });
  } catch (error) {
    console.error('RabbitMQ publish failed:', error.message);
  }
}
module.exports = { publishOrderCreated };
