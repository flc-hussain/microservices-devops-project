process.env.SKIP_DB = 'true';
const request = require('supertest');
const { app } = require('../src/app');
test('GET /health returns service status', async () => {
  const res = await request(app).get('/health');
  expect(res.statusCode).toBe(200);
  expect(res.body.service).toBe('notification-service');
});
