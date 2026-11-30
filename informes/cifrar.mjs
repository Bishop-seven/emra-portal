// informes/cifrar.mjs — Cifra la fuente de un informe mensual para publicarla en /informe.
// El repositorio es público: aquí solo se guarda el informe CIFRADO (AES-256-GCM, clave
// derivada con PBKDF2-SHA256). La fuente en claro (*.fuente.html) nunca se sube (.gitignore).
//
// Uso:  INFORME_CLAVE='la clave' node informes/cifrar.mjs ruta/2026-11.fuente.html 2026-11
// Sale: informes/2026-11.json   →   https://portal.emra.cl/informe?m=2026-11
import { readFile, writeFile } from 'node:fs/promises';
import { webcrypto as crypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ITER = 600000;
const [fuente, mes] = process.argv.slice(2);
const clave = process.env.INFORME_CLAVE;
if (!fuente || !/^\d{4}-\d{2}$/.test(mes || '') || !clave) {
  console.error("Uso: INFORME_CLAVE='clave' node informes/cifrar.mjs <fuente.html> <AAAA-MM>");
  process.exit(1);
}
const b64 = (u8) => Buffer.from(u8).toString('base64');
const html = await readFile(fuente);
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, html));
const salida = join(dirname(fileURLToPath(import.meta.url)), mes + '.json');
await writeFile(salida, JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
console.log('Listo:', salida, `(${ct.length} bytes cifrados)`);
