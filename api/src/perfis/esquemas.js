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

// Trecho do apelido na busca de pessoas: aceita "@Ana " e procura por "ana".
export const buscaPessoasSchema = z
  .string({ error: 'Digite parte do apelido.' })
  .trim()
  .toLowerCase()
  .transform((trecho) => trecho.replace(/^@+/, ''))
  .pipe(
    z.string().regex(/^[a-z0-9_]{2,20}$/, {
      error: 'Digite ao menos 2 caracteres do apelido: letras sem acento, números ou _.',
    }),
  );
