import { montarApp } from './montar.js';

const { app, config } = montarApp(process.env);

app.listen(config.port, () => {
  console.log(`API do EpiLog em http://localhost:${config.port}/api`);
});
