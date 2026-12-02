import { z } from 'zod';

const REGRA = 'Use de 3 a 20 caracteres: letras sem acento, números ou _';

// Apelidos que colidem com rotas fixas de /perfis/... (ex.: GET /perfis/disponivel).
const RESERVADOS = new Set(['disponivel']);

export const apelidoSchema = z
  .string({ error: REGRA })
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,20}$/, { error: REGRA })
  .refine((apelido) => !RESERVADOS.has(apelido), { error: 'Esse apelido é reservado.' });
