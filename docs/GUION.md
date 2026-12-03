# Guion de presentación: Foro Universitario

> Duración estimada: **7 minutos** · **4 personas** (unos 2 minutos cada una).
> Las partes en *cursiva* son indicaciones para quien presenta; lo demás se puede leer en voz alta o decir con tus palabras.

| Persona | Tema | Tiempo |
| --- | --- | --- |
| **Persona 1** | Introducción y qué puede hacer un estudiante | ≈ 1 min 45 s |
| **Persona 2** | El panel de administración | ≈ 1 min 30 s |
| **Persona 3** | Cómo funciona por dentro y tecnologías del frontend | ≈ 2 min |
| **Persona 4** | Tecnologías del backend y cierre | ≈ 2 min |

---

## 🎤 Persona 1: Introducción y funciones del estudiante

*Mostrar la página principal del foro.*

Hola a todos. Les vamos a presentar el **Foro Universitario**, una plataforma web donde los estudiantes de la Institución Universitaria Salazar y Herrera pueden **reportar los problemas del campus**: una silla dañada, un proyector que no funciona, una fuga de agua, problemas en la cafetería o en la biblioteca.

La idea es sencilla: en lugar de que las quejas se pierdan en pasillos o grupos de WhatsApp, quedan **registradas en un solo lugar**, otros estudiantes pueden **apoyarlas** y la universidad puede **darles seguimiento hasta resolverlas**.

*Navegar por la app mientras se explica.*

Como estudiante, en la plataforma puedes:

- **Registrarte e iniciar sesión** con tu correo y contraseña.
- **Publicar un reporte** con título, descripción, categoría (por ejemplo, Biblioteca o Baños y limpieza), ubicación y, si quieres, el enlace de una imagen.
- **Apoyar** los reportes de otros compañeros. Así, si a diez personas les pasa lo mismo, el problema sube en importancia.
- **Comentar** en los reportes.
- **Buscar y filtrar** por categoría, por estado o por palabras clave.
- Ver **tu perfil** con los reportes que has publicado.

Cada reporte pasa por tres estados: **Pendiente → En proceso → Resuelto**, y queda guardado un **historial** de cada cambio.

Ahora mi compañero(a) les va a mostrar qué puede hacer un administrador.

---

## 🎤 Persona 2: El panel de administración

*Iniciar sesión con la cuenta de admin: entra directo al panel.*

Cuando alguien con rol de **administrador** inicia sesión, la app lo lleva directamente a su **panel de administración**, una página aparte con estas secciones:

- **Resumen**: cuántas cuentas hay, cuántas personas usaron la app hoy, en la semana y en el mes, y un gráfico de la actividad diaria.
- **Usuarios**: ver y gestionar las cuentas (cambiar rol, suspender o eliminar). Algo importante: el administrador **nunca ve las contraseñas**, porque se guardan cifradas.
- **Reportes**: cambiar su estado o eliminar los que no cumplan las normas.
- **Anuncios**: publicar avisos para toda la comunidad o solo para un sector concreto, por ejemplo solo para quienes miran los reportes de la biblioteca.
- **Métricas clave**: cuatro indicadores que dicen si la plataforma está funcionando:
  1. Cuántas personas **la usan de verdad**.
  2. Cuántas **participan** reportando, comentando o apoyando.
  3. Qué tan rápido **se resuelven** los reportes.
  4. Qué **sectores** del campus tienen más problemas abiertos.

Con esto, la universidad no solo recibe quejas: tiene **información real para decidir dónde actuar primero**.

Ahora les vamos a contar cómo está construida la aplicación por dentro.

---

## 🎤 Persona 3: Cómo funciona por dentro y el frontend

*Mostrar un dibujo simple o la siguiente tabla.*

La aplicación tiene **dos partes** que trabajan juntas, como un restaurante:

| Parte | En el restaurante sería… | Qué hace en nuestra app |
| --- | --- | --- |
| **Frontend** | El **salón y el mesero** | Es lo que el usuario ve y toca en el navegador: botones, formularios, listas. |
| **Backend** | La **cocina** | Recibe los pedidos, revisa que sean válidos, aplica las reglas y guarda o busca la información. |
| **Base de datos** | La **despensa** | Es donde queda guardado todo: usuarios, reportes, comentarios, votos. |

Por ejemplo, cuando un estudiante publica un reporte:

1. Llena el formulario en el **frontend**.
2. El frontend le envía esos datos al **backend** a través de una **API** (la "carta" de pedidos que ambos entienden).
3. El backend verifica que la persona haya iniciado sesión y que los datos estén completos.
4. Guarda el reporte en la **base de datos**.
5. Responde "listo", y el frontend muestra el reporte nuevo en pantalla.

Yo les voy a contar sobre el **frontend**, que es lo que corre en el navegador del usuario. Usamos:

- **React**: una librería para construir la interfaz por **componentes**, como piezas de Lego. Por ejemplo, la tarjeta de un reporte es un componente que reutilizamos en el feed, en el perfil, etc.
- **Vite**: la herramienta que **arranca la app en desarrollo** en segundos y la empaqueta para publicarla.
- **React Router**: maneja la **navegación entre páginas** sin recargar. Cada pantalla tiene su propia dirección (`/perfil`, `/admin`, `/reportes/5`), así se pueden compartir enlaces y el botón "Atrás" funciona.
- **Tailwind CSS**: para el **diseño visual**. En lugar de escribir archivos de estilos largos, se ponen clases cortas directamente en cada elemento.
- **Font Awesome**: los **íconos** de la interfaz.

Ahora mi compañero(a) les va a explicar la cocina: el backend.

---

## 🎤 Persona 4: El backend y cierre

El backend es el servidor, "la cocina" de la aplicación. Usamos:

- **Node.js**: permite ejecutar **JavaScript en el servidor**. Así usamos el mismo lenguaje en el frontend y en el backend.
- **Express**: el framework que define las **rutas de la API**, por ejemplo: "cuando llegue una petición a `/api/reportes`, devuelve la lista de reportes".
- **PostgreSQL en Supabase**: nuestra **base de datos**. PostgreSQL es una base de datos muy usada en la industria, y Supabase nos la ofrece **en la nube**, sin tener que instalar nada.
- **Prisma**: un traductor entre nuestro código y la base de datos. En vez de escribir SQL a mano, escribimos algo como "busca los reportes de esta categoría" y Prisma se encarga del resto.
- **JWT (JSON Web Token)**: el **"pase de entrada"**. Cuando alguien inicia sesión, el servidor le entrega un token firmado y, en cada acción, el usuario lo presenta para demostrar quién es y qué rol tiene.
- **bcrypt**: **cifra las contraseñas**. Por eso ni siquiera los administradores pueden ver la contraseña real de nadie.
- **Zod**: **valida los datos** que llegan. Por ejemplo, que el título tenga al menos 5 caracteres o que el correo sea válido.
- **Helmet y límite de peticiones**: **seguridad básica**. Protegen contra ataques comunes y evitan que alguien intente adivinar contraseñas probando miles de veces.
- **Swagger**: una **página de documentación** de la API (`/api/docs`) donde se pueden ver y probar todas las rutas.

*Cierre.*

En resumen, el **Foro Universitario**:

- Le da a los estudiantes **una voz organizada** para reportar problemas del campus.
- Le da a la universidad **información real** para decidir dónde actuar primero.
- Está construido con **tecnologías modernas y usadas en la industria**: React en el frontend, Node.js con Express en el backend y PostgreSQL en la nube con Supabase.

Muchas gracias. ¿Alguna pregunta?

---

### Resumen rápido de tecnologías (para la diapositiva final)

| Capa | Tecnologías |
| --- | --- |
| Frontend | React · Vite · React Router · Tailwind CSS · Font Awesome |
| Backend | Node.js · Express · Prisma · JWT · bcrypt · Zod · Helmet · Swagger |
| Base de datos | PostgreSQL (Supabase, en la nube) |
