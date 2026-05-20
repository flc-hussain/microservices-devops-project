const { app, connectDatabase } = require('./app');
const logger = require('./config/logger');
const port = process.env.PORT || 4004;
connectDatabase()
  .then(() => app.listen(port, () => logger.info(`notification-service listening on ${port}`)))
  .catch((error) => { logger.error(error); process.exit(1); });
