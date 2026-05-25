# 💕 Invitación a cita

Página graciosa para invitar a tu pareja: botón "No" que escapa del mouse, elección de plan y aviso automático cuando confirma.

## Qué hace

1. Pregunta si quiere salir el **viernes 29 de mayo**
2. Botón **Sí** → confeti y siguiente paso
3. Botón **No** → se mueve y es imposible tocarlo
4. Elige entre 4 planes de cita
5. Muestra el detalle + aviso de pickup **29/05 a las 20:00** por su hogar
6. Te avisa por **Discord** o **email** (configurable)

## ¿Discord o email?

| Canal | Dificultad | Recomendado si... |
|-------|------------|-------------------|
| **Discord webhook** | ⭐ Muy fácil | Tenés Discord en el celu (llega al toque) |
| **Email (Resend)** | ⭐⭐ Fácil | Preferís mail en la bandeja de entrada |

Solo necesitás **uno** de los dos. Discord es lo más rápido: copiás una URL y listo.

## Deploy en Vercel

1. Subí este repo a GitHub
2. En [vercel.com](https://vercel.com) → **Add New Project** → importá el repo
3. En **Settings → Environment Variables** agregá:

   **Opción A — Discord (recomendado para empezar):**
   ```
   DISCORD_WEBHOOK_URL = https://discord.com/api/webhooks/...
   ```

   **Opción B — Email:**
   ```
   RESEND_API_KEY = re_...
   NOTIFY_EMAIL = tu@email.com
   FROM_EMAIL = onboarding@resend.dev
   ```
   (En Resend, cuando verifiques tu dominio podés usar `citas@tudominio.com`)

4. Deploy → te da una URL tipo `https://tu-proyecto.vercel.app`
5. Mandale el link a tu pareja 💕

## Probar en local

```bash
npx serve .
```

La notificación solo funciona con `vercel dev` o ya deployado (la API `/api/notify` es serverless).

```bash
npx vercel dev
```

## Estructura

```
index.html      # La invitación
css/style.css   # Estilos
js/app.js       # Lógica + botón que escapa
api/notify.js   # Envía Discord y/o email
```

## Personalizar

- Textos y planes: `js/app.js` → objeto `PLANS`
- Fecha/hora pickup: `index.html` y el body del `fetch` en `app.js`
- Colores: `css/style.css` → variables en `:root`
