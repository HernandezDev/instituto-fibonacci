# Proyecto Fibonacci

Documentación de React Router: <https://reactrouter.com/>

## Presentación

<details>
<summary>Ver la presentación del final (10 diapositivas)</summary>

![Diapositiva 1](docs/presentacion/01.jpg)
![Diapositiva 2](docs/presentacion/02.jpg)
![Diapositiva 3](docs/presentacion/03.jpg)
![Diapositiva 4](docs/presentacion/04.jpg)
![Diapositiva 5: Interfaces del sistema](docs/presentacion/05.jpg)
![Diapositiva 6: Requisitos no funcionales](docs/presentacion/06.jpg)
![Diapositiva 7: Suposiciones y dependencias](docs/presentacion/07.jpg)
![Diapositiva 8: Tecnologías y servidores](docs/presentacion/08.jpg)
![Diapositiva 9: Evolución y versionado](docs/presentacion/09.jpg)
![Diapositiva 10: Cierre](docs/presentacion/10.jpg)

</details>

## Primeros pasos

### Instalación

Instalá las dependencias:

```bash
npm install
```

### Desarrollo

Levantá el servidor de desarrollo, con recarga en caliente (HMR):

```bash
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Scripts de base de datos

Neon tiene dos ramas: `dev` (desarrollo y pruebas) y `production` (la que usa la app publicada). Cada script elige la rama según la variable de `.env` que lee:

- `DATABASE_URL`: la rama `dev`. La usan los scripts **sin** `:prod`.
- `PROD_DATABASE_URL`: la cadena **directa** de la rama `production` (sin `-pooler`). La usan los scripts `:prod`.

Los scripts `:prod` muestran el host de la base (nunca el usuario ni la contraseña) y preguntan `¿Confirmar? (s/N)`. Solo sigue con `s`; Enter o cualquier otra cosa cancela sin tocar nada. Sin una terminal interactiva (por ejemplo, en CI) se cancelan solos.

### `npm run db:generate`

Crea una migración nueva en `drizzle/` a partir de los cambios en el esquema (`workers/db/`). Compara el esquema con el último snapshot de `drizzle/meta`, así que no se conecta a la base ni toca ninguna rama.

Correrlo cada vez que se cambia una tabla en `workers/db/`, y commitear la migración (con `drizzle/meta`) junto con ese cambio. Revisar el SQL generado antes de aplicarlo. Si renombraste una columna o una tabla, el comando pregunta si es un renombre o una nueva: elegir "nueva" borra la vieja y sus datos. Las migraciones escritas a mano (`--custom`, como las exclusion constraints) no se borran ni se repiten.

### `npm run db:migrate`

Aplica en `dev` las migraciones de `drizzle/` que todavía no tiene (`drizzle-kit migrate` con `drizzle.config.ts`, que lee `DATABASE_URL`). No pide confirmación.

Correrlo después de `npm run db:generate`, para probar el cambio de esquema antes de llevarlo a producción, y también al bajar cambios de otro que traigan migraciones nuevas: si no, la app local falla con errores como `relation "..." does not exist`. Las migraciones ya aplicadas se saltean, así que se puede correr sin miedo.

### `npm run db:migrate:prod`

Aplica en **producción** las migraciones de `drizzle/` que todavía no tiene. Es el equivalente de `npm run db:migrate` (que migra `dev`) para la rama `production`.

Correrlo solo cuando hay que desplegar un cambio de esquema, siempre en este orden:

1. `npm run db:generate` (crea la migración a partir de `workers/db/`).
2. `npm run db:migrate` (la aplica en `dev`) y probar.
3. Commitear `drizzle/` completo, `drizzle/meta` incluida.
4. `npm run db:migrate:prod`.
5. Recién después, desplegar el código.

Entre el paso 4 y el 5 la app publicada todavía corre el código viejo contra el esquema nuevo, así que los cambios tienen que ser compatibles hacia atrás: primero agregar y, en otro cambio posterior, borrar. Nunca usar `drizzle-kit push`.

El script no comprueba que `PROD_DATABASE_URL` sea de verdad la rama `production`: revisá el host que muestra antes de confirmar.

### `npm run db:seed`

Carga en `dev` la oferta académica de prueba (`scripts/seed.ts`):

- Las materias de la lista del script.
- Profesores de prueba, con emails `@profesores.fibonacci.invalid`. Ese dominio no existe, así que nadie puede iniciar sesión con esas cuentas: solo aparecen como oferta.
- Qué materias da cada profesor (habilitadas, activas y con un precio provisorio).
- Sus horarios semanales (reglas de disponibilidad), en la zona horaria de Buenos Aires.

No crea alumnos ni turnos: esos se crean desde la app. Se puede correr las veces que haga falta: busca las materias y los profesores por nombre y email en vez de duplicarlos, y vuelve a crear las reglas de esos profesores.

Sirve para tener turnos para reservar sin cargar todo a mano desde el panel. Si `DATABASE_URL` es igual a `PROD_DATABASE_URL`, el script se niega a correr, para no cargar datos en producción por error.

### `npm run db:seed:prod`

Lo mismo que `db:seed`, pero en **producción** y con confirmación. Útil mientras no haya profesores reales, para que la app publicada muestre turnos. Antes de lanzar con usuarios reales, sacar los datos de prueba con `db:seed:limpiar:prod`.

### `npm run db:seed:limpiar`

Lo contrario de `db:seed`, en `dev`. Borra:

- Los turnos de los profesores de prueba (también son de prueba).
- Los profesores de prueba y, con ellos, qué materias daban y sus horarios.
- Las materias de la lista del seed que hayan quedado sin profesores ni turnos.

No toca alumnos ni las materias que se cargaron desde el panel de administración.

### `npm run db:seed:limpiar:prod`

Lo mismo que `db:seed:limpiar`, pero en **producción** y con confirmación. Es el paso para dejar producción sin datos de prueba antes del lanzamiento.

## Mails

### Vista previa

Abrí las plantillas de mail en el navegador, sin mandar nada:

```bash
npm run email:dev
```

Queda disponible en `http://localhost:3001`, con un panel lateral para elegir cada plantilla. Se recarga sola al guardar. Para apagarla, `Ctrl + C`.

Muestra los archivos de `workers/emails/plantillas/`, uno por mail. Cada plantilla trae sus datos de ejemplo en `PreviewProps`, que solo usa la vista previa:

```tsx
export default function CodigoVerificacion({ nombre, codigo }: Props) {
  // ...
}

CodigoVerificacion.PreviewProps = { nombre: "Ana", codigo: "123456" } satisfies Props;
```

La barra de herramientas también tiene:

- un chequeo de compatibilidad con los clientes de correo (Gmail, Outlook, etc.);
- un chequeo de spam y un envío de prueba. Estos dos mandan el mail a la API de react.email: usalos solo con datos de ejemplo.

Con `npm run dev`, la app no manda mails de verdad: cada mail queda guardado en `.wrangler/tmp/email/`, en texto y HTML.

### Cortarlos en producción

Si alguien usa el registro para mandar mails a direcciones ajenas, se pueden cortar todos los mails sin desplegar.

Hace falta tener sesión en Wrangler (`npx wrangler login`) con una cuenta que tenga acceso a la cuenta de Cloudflare del proyecto y permiso para editar el Worker `fibonacci`. También sirve un `CLOUDFLARE_API_TOKEN` con el permiso **Workers Scripts: Edit**. Sin eso, los comandos fallan con un error de autenticación o de permisos.

```bash
# Desactivar los mails (cuando lo pida, escribí 1)
npx wrangler secret put MAILS_DESACTIVADOS

# Volver a activarlos
npx wrangler secret delete MAILS_DESACTIVADOS
```

Lo mismo se puede hacer desde el panel de Cloudflare: **Workers & Pages** → `fibonacci` → **Settings** → **Variables and Secrets**. Ahí se agrega `MAILS_DESACTIVADOS` como secreto con el valor `1`, o se borra.

Mientras están desactivados, el registro, "Olvidé mi contraseña" y la verificación del email muestran "Momentáneamente no podemos mandar emails, pero podés seguir ingresando con Google.". Google y el ingreso con contraseña de las cuentas ya verificadas siguen andando: lo que se corta es el envío de mails, no el ingreso con email.

Si en producción no llegan los mails, revisá con `npx wrangler secret list` que no esté `MAILS_DESACTIVADOS`.

## Estilos (Panda CSS)

Los estilos se escriben con [Panda CSS](https://panda-css.com/), dentro del mismo componente. Panda lee el código al compilar y genera un archivo CSS con las clases que se usan:

```tsx
import { css } from "styled-system/css";

const estiloSaludo = css({
  color: "heading",
  mt: "2",
  fontSize: { base: "sm", md: "md" },
});

<p className={estiloSaludo}>Hola</p>
```

- **Colores:** usar los roles (`bg`, `text`, `heading`, `primary`, `danger`, etc.) en vez de colores sueltos. Están definidos en `panda.config.ts`, junto con los demás tokens.
- **`styled-system/`** lo genera Panda (`npm install` corre `panda codegen`) y no se commitea. Si cambiás `panda.config.ts`, corré `npx panda codegen`.
- **Valores escritos en el código:** Panda no ve estilos armados mientras corre la app (por ejemplo, un color que llega por props). Para eso se usan variantes con `cva`, como en `app/components/Button.tsx`.

