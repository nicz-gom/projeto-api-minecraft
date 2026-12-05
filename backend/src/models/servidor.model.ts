import { z } from 'zod';

// Um "rótulo" de hostname: letras, números e hífens, sem começar ou terminar com hífen.
// Como um IPv4 (ex.: 1.2.3.4) também segue esse formato, a mesma regra serve para os dois.
const HOSTNAME = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i;

function enderecoValido(valor: string): boolean {
  const [host, porta, ...sobra] = valor.split(':');
  if (sobra.length > 0 || !HOSTNAME.test(host)) return false;
  if (porta === undefined) return true;
  return /^\d{1,5}$/.test(porta) && Number(porta) >= 1 && Number(porta) <= 65535;
}

/** Endereço digitado pelo usuário: hostname ou IP, com porta opcional (ex.: play.exemplo.com:25565). */
export const enderecoSchema = z
  .string()
  .trim()
  .min(1, 'Informe o endereço do servidor')
  .max(253, 'O endereço pode ter no máximo 253 caracteres')
  .refine(enderecoValido, 'Endereço inválido. Use algo como hypixel.net ou play.exemplo.com:25565');

/**
 * Só os campos da mcsrvstat.us que usamos. Campos que podem não vir são opcionais,
 * e o Zod descarta o resto da resposta.
 */
export const mcsrvstatRespostaSchema = z.object({
  online: z.boolean(),
  version: z.string().optional(),
  icon: z.string().optional(),
  motd: z.object({ clean: z.array(z.string()) }).optional(),
  players: z.object({ online: z.number(), max: z.number() }).optional(),
});

export type McsrvstatResposta = z.infer<typeof mcsrvstatRespostaSchema>;

/** Formato que a nossa API devolve, sempre igual, independente da API externa. */
export interface StatusServidor {
  endereco: string;
  online: boolean;
  versao: string | null;
  jogadores: { online: number; max: number } | null;
  motd: string | null;
  icone: string | null;
  doCache: boolean;
  consultadoEm: string;
}
