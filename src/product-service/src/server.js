const { app, connectDatabase } = require('./app');
const logger = require('./config/logger');
const port = process.env.PORT || 4002;
connectDatabase()
  .then(() => app.listen(port, () => logger.info(`product-service listening on ${port}`)))
  .catch((error) => { logger.error(error); process.exit(1); });
