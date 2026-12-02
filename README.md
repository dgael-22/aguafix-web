# AguaFix Web

Página web para que los ciudadanos reporten fugas de agua. Está hecha con React 18 + Vite y consume la API de AguaFix publicada en el dominio de No-IP.

## Funciones

- Crear cuenta e iniciar sesión (token JWT guardado en el navegador). Cerrar sesión.
- **Reportes**: lista de fugas con foto, severidad, dirección, estado y quién reportó. Se puede filtrar por severidad.
- **Reportar fuga**: formulario con dirección, descripción, severidad, teléfono y foto (con vista previa). La foto se sube a S3 a través de la API.
- **Usuarios**: lista de usuarios registrados.
- Estados de carga, mensajes de error y botón de reintentar. Si la sesión expira, regresa al login.

## URL de la API

La URL base **no** está escrita en el código: sale de la variable `VITE_API_URL`.

- El build de producción **falla** si `VITE_API_URL` está vacía o apunta a `localhost`.
- Si el front se publica con `https://` (GitHub Pages, Netlify), la API también debe usarse con `https://<hostname>` para evitar el bloqueo de contenido mixto del navegador. La infraestructura ya incluye un certificado automático.

## Desarrollo

```bash
npm ci
echo "VITE_API_URL=https://aguafix-equipo1.ddns.net" > .env.local
npm run dev
```

## Build de producción

```bash
VITE_API_URL=https://aguafix-equipo1.ddns.net npm run build
# PowerShell:
#   $env:VITE_API_URL="https://aguafix-equipo1.ddns.net"; npm run build
```

El resultado queda en `dist/`.

## Publicación en GitHub Pages (automática)

`.github/workflows/deploy-pages.yml` compila y publica en cada push a `main`.

1. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables**: crea `API_URL` con `https://<hostname-noip>`.
3. Haz push a `main`. La URL queda como `https://<usuario>.github.io/aguafix-web/`.
4. En Terraform, pon esa URL en `cors_origin` (o deja `*`).
