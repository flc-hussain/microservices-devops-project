const { app, connectDatabase } = require('./app');
const logger = require('./config/logger');
const port = process.env.PORT || 4001;
connectDatabase()
  .then(() => app.listen(port, () => logger.info(`user-service listening on ${port}`)))
  .catch((error) => { logger.error(error); process.exit(1); });
