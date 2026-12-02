// Entrada da API na Vercel. A Vercel acha a entrada pelo nome (index.js na raiz vem
// antes de src/app.js) e só aceita um arquivo que importe o express; por isso o app
// montado entra dentro de um app express vazio. Localmente, quem sobe é src/server.js.
import express from 'express';
import { montarApp } from './src/montar.js';

const app = express();
app.use(montarApp(process.env).app);

export default app;
