import { z } from 'zod';

const MESE_ISO = /^\d{4}-(0[1-9]|1[0-2])$/;
const MESE_IT = /^(0[1-9]|1[0-2])\/(\d{4})$/;

/** Accetta `YYYY-MM` oppure `MM/YYYY` e restituisce sempre `YYYY-MM`. */
export function normalizzaMese(valore: string): string {
  const testo = valore.trim();
  const it = MESE_IT.exec(testo);
  return it ? `${it[2]}-${it[1]}` : testo;
}

const kwhSchema = z.number().nonnegative('Il valore non può essere negativo');
const prezzoSchema = z.number();

export const kwhPerFasciaSchema = z.object({ F1: kwhSchema, F2: kwhSchema, F3: kwhSchema });
export const prezzoPerFasciaSchema = z.object({
  F1: prezzoSchema,
  F2: prezzoSchema,
  F3: prezzoSchema,
});

export const meseSchema = z
  .string()
  .transform(normalizzaMese)
  .refine((valore) => MESE_ISO.test(valore), {
    message: 'Mese non valido: usa il formato YYYY-MM oppure MM/YYYY',
  });

export const meseDatiSchema = z.object({
  mese: meseSchema,
  prelievo: kwhPerFasciaSchema,
});

export const mesiDatiSchema = z.array(meseDatiSchema);

const nomeSchema = z.string().trim().min(1, 'Il nome è obbligatorio');
const commercializzazioneSchema = z.number().nonnegative('Il valore non può essere negativo');

export const offertaFissaSchema = z.object({
  tipo: z.literal('fisso'),
  nome: nomeSchema,
  prezzi: prezzoPerFasciaSchema,
  commercializzazione: commercializzazioneSchema,
});

export const offertaDinamicaSchema = z.object({
  tipo: z.literal('dinamico'),
  nome: nomeSchema,
  spread: prezzoSchema,
  commercializzazione: commercializzazioneSchema,
});

export const offertaSenzaIdSchema = z.discriminatedUnion('tipo', [
  offertaFissaSchema,
  offertaDinamicaSchema,
]);

export const offertaSchema = z.discriminatedUnion('tipo', [
  offertaFissaSchema.extend({ id: z.string().min(1) }),
  offertaDinamicaSchema.extend({ id: z.string().min(1) }),
]);

export const offerteSchema = z.array(offertaSchema);

export const scenariPunSchema = z.object({
  basso: prezzoPerFasciaSchema,
  medio: prezzoPerFasciaSchema,
  alto: prezzoPerFasciaSchema,
});

export const scenarioIdSchema = z.enum(['basso', 'medio', 'alto']);

/** Lo scenario attivo salvato nel browser. Un oggetto, perché il salvataggio accetta solo oggetti. */
export const scenarioSalvatoSchema = z.object({ id: scenarioIdSchema });

/** Il CdispD può essere anche negativo, quindi non ha un limite minimo. */
export const impostazioniSchema = z.object({ cdispd: z.number() });
