import { expect, test } from 'vitest';
import { formatarData, hojeLocal, mesAnoLocal } from '../lib/datas.js';

test('roda no fuso de São Paulo', () =>
  expect(new Date(2026, 10, 25, 23, 30).getTimezoneOffset()).toBe(180));

test('hojeLocal usa a data local, não UTC', () =>
  expect(hojeLocal(new Date(2026, 10, 25, 23, 30))).toBe('2026-11-25'));

test('formatarData não desloca fuso', () => expect(formatarData('2026-11-25')).toBe('25/11/2026'));

test('mesAnoLocal usa o mês local: 22h30 de 30/11 em Brasília ainda é novembro', () =>
  expect(mesAnoLocal('2026-12-01T01:30:00Z')).toBe('nov/2026'));

test('mesAnoLocal no meio do mês', () =>
  expect(mesAnoLocal('2026-03-15T12:00:00Z')).toBe('mar/2026'));
