const cron = require('node-cron');

cron.schedule('*/30 * * * *', async () => {
  console.log('Verificando resultados...');
});