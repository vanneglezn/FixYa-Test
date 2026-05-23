# FixYa Frontend

Frontend profesional para FixYa, directorio y marketplace de tecnicos para el hogar.

## Stack

- React + Vite
- TailwindCSS
- React Router DOM
- Axios con interceptores JWT
- Context API
- React Hook Form
- Lucide React Icons

## Backend real

Base URL:

```txt
http://localhost:8000
```

Swagger:

```txt
http://localhost:8000/docs
```

La configuracion Axios principal esta en:

```txt
src/services/api.js
```

El login guarda el token asi:

```js
localStorage.setItem("token", access_token);
```

Todos los endpoints protegidos envian automaticamente:

```txt
Authorization: Bearer TOKEN
```

## Usuarios seed

```txt
ADMIN   admin@fixya.cl   1234
CLIENTE cliente@fixya.cl 1234
TECNICO tecnico@fixya.cl 1234
```

## Ejecutar en VS Code

```bash
npm install
npm run dev
```

Abre la URL que entregue Vite, normalmente:

```txt
http://127.0.0.1:5173
```

## Redireccion por rol

Despues del login se llama a `GET /usuarios/me` y se redirige segun `tipo_usuario`:

- `ADMIN` -> `/admin`
- `CLIENTE` -> `/cliente`
- `TECNICO` -> `/tecnico`
