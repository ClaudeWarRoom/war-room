import app from './api';
import { config } from './config';

const port = config.port;

app.listen(port, () => {
  console.log(`Trading bot API running on port ${port}`);
  console.log('Available endpoints:');
  console.log('  POST /api/trading/initialize');
  console.log('  POST /api/trading/start');
  console.log('  POST /api/trading/stop');
  console.log('  POST /api/trading/strategy/:agentId/enable');
  console.log('  GET  /api/trading/status');
  console.log('  GET  /api/trading/balances');
  console.log('  GET  /api/trading/history');
});