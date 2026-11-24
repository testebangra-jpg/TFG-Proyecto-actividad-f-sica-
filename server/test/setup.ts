// Base en memoria, logs silenciados y sin cargar .env durante los tests.
process.env.ARAFIT_MEMORY = '1';
process.env.LOG_LEVEL = 'silent';
process.env.EXEC_ENVIRONMENT = 'TEST';
