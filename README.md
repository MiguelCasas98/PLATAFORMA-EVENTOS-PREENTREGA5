# Plataforma de Eventos e Inscripciones – Pre-Entrega 5

## Descripción

Implementación de autenticación y autorización basada en roles para la Plataforma de Eventos e Inscripciones.

El proyecto utiliza Passport.js, JWT y cookies HTTP Only para la autenticación de usuarios, incorporando un sistema de permisos que determina qué acciones puede realizar cada usuario según su rol dentro de la aplicación.

Los roles implementados son:

- user
- organizer
- admin

Además de autenticar usuarios, la API protege rutas sensibles mediante middlewares reutilizables y valida la propiedad de los recursos para determinadas operaciones.

### Tecnologías utilizadas

- Node.js
- Express
- ESM (import/export)
- dotenv
- MongoDB Atlas
- Mongoose
- bcrypt
- jsonwebtoken
- cookie-parser
- passport
- passport-local
- passport-jwt

---

# Estructura del proyecto

```text
src/
├── app.js
├── server.js
├── config/
│   ├── config.js
│   ├── db.js
│   └── passport.config.js
├── controllers/
│   ├── events.controller.js
│   └── sessions.controller.js
├── dao/
│   └── users.dao.js
├── middlewares/
│   ├── auth.middleware.js
│   └── authorize.middleware.js
├── models/
│   ├── Event.js
│   ├── Session.js
│   └── User.js
├── repositories/
│   └── users.repository.js
├── routes/
│   ├── events.router.js
│   └── sessions.router.js
├── services/
│   ├── EventService.js
│   └── Sessions.service.js
├── utils/
│   ├── hash.js
│   └── jwt.js

.env.example
.gitignore
package.json
package-lock.json
README.md
```

---

# Instalación

```bash
npm install
```

---

# Variables de entorno

Crear un archivo `.env` basado en `.env.example`.

Variables necesarias:

- PORT
- NODE_ENV
- MONGO_URL
- JWT_SECRET
- JWT_EXPIRES_IN

Ejemplo:

```env
PORT=8080
NODE_ENV=development
MONGO_URL=mongodb+srv://usuario:password@cluster.mongodb.net/
JWT_SECRET=supersecreto
JWT_EXPIRES_IN=1h
```

---

# Cómo ejecutar el proyecto

```bash
npm start
```

El servidor se inicia en el puerto definido en `.env`.

---

# Sistema de roles

## user

Puede:

- Consultar eventos publicados.

No puede:

- Crear eventos.
- Modificar eventos.
- Eliminar eventos.
- Acceder a rutas administrativas.

---

## organizer

Puede:

- Consultar eventos publicados.
- Crear eventos.
- Modificar eventos propios.
- Eliminar eventos propios.

No puede:

- Modificar eventos ajenos.
- Eliminar eventos ajenos.
- Acceder a rutas administrativas.

---

## admin

Puede:

- Consultar eventos publicados.
- Crear eventos.
- Modificar cualquier evento.
- Eliminar cualquier evento.
- Acceder a rutas administrativas.

---

# Matriz de permisos

| Acción | user | organizer | admin |
|----------|----------|----------|----------|
| Consultar eventos publicados | ✅ | ✅ | ✅ |
| Crear eventos | ❌ | ✅ | ✅ |
| Modificar eventos propios | ❌ | ✅ | ✅ |
| Eliminar eventos propios | ❌ | ✅ | ✅ |
| Modificar cualquier evento | ❌ | ❌ | ✅ |
| Eliminar cualquier evento | ❌ | ❌ | ✅ |

---

# Middlewares implementados

## auth.middleware.js

Responsable de:

- Leer el JWT desde la cookie.
- Validar la sesión.
- Poblar `req.user`.
- Responder `401` cuando no existe una sesión válida.

```js
export const auth = passport.authenticate("current", {
    session: false
});
```

---

## authorize.middleware.js

Responsable de:

- Recibir roles permitidos.
- Comparar contra `req.user.role`.
- Responder `403` cuando el rol no posee permisos.

```js
authorize("admin")
```

```js
authorize("organizer", "admin")
```

---

# Estrategias Passport implementadas

### register

Responsable de:

- Validar el registro de usuarios.
- Normalizar el email.
- Verificar duplicados.
- Hashear la contraseña con bcrypt.
- Crear el usuario.
- Asignar el rol por defecto `user`.
- Dejar el resultado disponible en `req.user`.

---

### login

Responsable de:

- Buscar usuario por email.
- Verificar credenciales.
- Validar contraseña mediante bcrypt.
- Dejar el usuario autenticado disponible en `req.user`.

El JWT y la cookie `currentUser` son generados por el controller.

---

### current

Responsable de:

- Leer el JWT desde la cookie `currentUser`.
- Validar el token.
- Exponer el usuario autenticado en `req.user`.

---

# Diferencia entre 401 y 403

## 401 Unauthorized

El usuario no está autenticado.

Ejemplo:

```json
{
  "status": "error",
  "message": "Unauthorized"
}
```

Casos:

- No existe cookie.
- Token inválido.
- Token expirado.

---

## 403 Forbidden

El usuario está autenticado pero no posee permisos suficientes.

```json
{
  "status": "error",
  "message": "No tenés permisos para realizar esta acción"
}
```

---

# Propiedad de recursos

Cada evento almacena el organizador creador mediante el campo:

```js
organizer
```

Al crear un evento:

```js
organizer: req.user.id
```

Reglas implementadas:

- Organizer puede modificar eventos propios.
- Organizer puede eliminar eventos propios.
- Organizer no puede modificar eventos ajenos.
- Organizer no puede eliminar eventos ajenos.
- Admin puede modificar cualquier evento.
- Admin puede eliminar cualquier evento.

---

# Rutas protegidas

## GET /api/sessions/current

Solo usuarios autenticados.

Respuestas:

```text
200 OK
401 Unauthorized
```

---

## POST /api/events

Solo organizer o admin.

```text
201 Created
403 Forbidden
```

---

## PUT /api/events/:id

Solo organizer o admin.

Incluye validación de propietario.

---

## DELETE /api/events/:id

Solo organizer o admin.

Incluye validación de propietario.

---

## GET /api/events

Ruta administrativa.

Solo admin.

```text
200 OK
403 Forbidden
```

---

# POST /api/sessions/register

## Body esperado

```json
{
  "first_name": "Ana",
  "last_name": "Pérez",
  "email": "ana@mail.com",
  "password": "Secreta123"
}
```

## Respuesta exitosa

```json
{
  "status": "success",
  "payload": {
    "role": "user"
  }
}
```

---

# POST /api/sessions/login

## Respuesta exitosa

```json
{
  "status": "success",
  "message": "Login correcto"
}
```

Cookie generada:

```text
currentUser
```

---

# GET /api/sessions/current

## Respuesta exitosa

```json
{
  "status": "success",
  "payload": {
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

---

# Casos probados

- Registro exitoso.
- Registro con email duplicado.
- Login correcto.
- Login con credenciales inválidas.
- Consulta de usuario autenticado mediante `/current`.
- Logout.
- Acceso a `/current` luego de logout devolviendo 401.
- POST /api/events con user devolviendo 403.
- POST /api/events con organizer devolviendo 201.
- GET /api/events con organizer devolviendo 403.
- Ruta privada sin cookie devolviendo 401.
- PUT de evento propio con organizer devolviendo 200.
- DELETE de evento propio con organizer devolviendo 200.

---

# Consideraciones de seguridad

- Las contraseñas se almacenan hasheadas mediante bcrypt.
- Passport.js centraliza la autenticación.
- El JWT se firma utilizando JWT_SECRET.
- La cookie currentUser se configura como HTTP Only.
- No se devuelven contraseñas en las respuestas.
- No se incluyen credenciales ni archivos `.env` en el repositorio.
- El sistema queda preparado para futuras estrategias externas.

---

# Entrega

El repositorio incluye:

```text
README.md
package.json
package-lock.json
.gitignore
.env.example
```
