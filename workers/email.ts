// Envío de mails con Cloudflare Email Service (binding `EMAIL`, ver
// wrangler.jsonc). El remitente tiene que ser de un dominio habilitado para
// enviar: hoy, fibonacci.com.ar.
const REMITENTE = {
  email: "no-responder@fibonacci.com.ar",
  name: "Instituto Fibonacci",
};

type Mail = {
  para: string;
  asunto: string;
  // Siempre las dos versiones: algunos clientes muestran solo el texto, y
  // mandar solo HTML empeora la puntuación de spam.
  html: string;
  texto: string;
};

// Devuelve el `messageId`. Si Cloudflare rechaza el mail, lanza un `Error` con
// `code` (por ejemplo `E_RECIPIENT_PLAN_RESTRICTED`: en Workers Free solo se
// puede enviar a direcciones verificadas en la cuenta).
export async function enviarMail(env: Env, { para, asunto, html, texto }: Mail) {
  const { messageId } = await env.EMAIL.send({
    from: REMITENTE,
    to: para,
    subject: asunto,
    html,
    text: texto,
  });
  return messageId;
}

// Interruptor para cortar todos los mails sin desplegar, por si alguien usa el
// registro o "Olvidé mi contraseña" para mandar mails a direcciones ajenas. Es
// el secreto del Worker MAILS_DESACTIVADOS: se prende con
// `npx wrangler secret put MAILS_DESACTIVADOS` (valor 1) y se apaga con
// `npx wrangler secret delete MAILS_DESACTIVADOS`. Va como secreto y no en
// `vars` porque `wrangler deploy` reemplaza las `vars` y no toca los secretos.
// No está en el `.env` ni en wrangler.jsonc, por eso no aparece en el `Env`
// generado. Local y previews no lo tienen.
export type InterruptorDeMails = { MAILS_DESACTIVADOS?: string };

// Solo "1" lo prende: sin la variable o con cualquier otro valor, los mails
// salen como siempre.
export const mailsDesactivados = (env: InterruptorDeMails) =>
  env.MAILS_DESACTIVADOS === "1";
