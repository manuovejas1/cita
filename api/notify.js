const PLANS_LABEL = {
  escape: "Sala de escape + cena",
  bar: "Algún barcito",
  casa: "Cena en casa + juego",
  bowling: "Bowling / pool + picadita",
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  const { plan, planTitle, planDetail, date, time, pickup } = req.body || {};
  const title = planTitle || PLANS_LABEL[plan] || plan || "Sin especificar";

  const message = [
    "💕 ¡Confirmó la cita!",
    "",
    `Plan: ${title}`,
    planDetail ? `Detalle: ${planDetail}` : "",
    "",
    `Fecha: ${date || "viernes 29 de mayo"}`,
    `Hora de pickup: ${time || "20:00"}`,
    `Lugar: ${pickup || "por su hogar"}`,
    "",
    `Respondido: ${new Date().toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" })}`,
  ]
    .filter(Boolean)
    .join("\n");

  const results = [];

  // Opción 1: Discord (más fácil — solo una URL de webhook)
  const discordWebhook = process.env.DISCORD_WEBHOOK_URL;
  if (discordWebhook) {
    try {
      const dr = await fetch(discordWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message }),
      });
      results.push({ channel: "discord", ok: dr.ok });
    } catch (e) {
      results.push({ channel: "discord", ok: false, error: String(e) });
    }
  }

  // Opción 2: Email con Resend (muy usado en Vercel)
  const resendKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.NOTIFY_EMAIL;
  const fromEmail = process.env.FROM_EMAIL || "onboarding@resend.dev";

  if (resendKey && notifyEmail) {
    try {
      const er = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [notifyEmail],
          subject: `💕 Cita confirmada: ${title}`,
          text: message,
        }),
      });
      results.push({ channel: "email", ok: er.ok });
    } catch (e) {
      results.push({ channel: "email", ok: false, error: String(e) });
    }
  }

  if (results.length === 0) {
    return res.status(200).json({
      ok: false,
      notified: false,
      message:
        "Cita registrada en la página, pero no hay canal configurado. Agregá DISCORD_WEBHOOK_URL o RESEND_API_KEY + NOTIFY_EMAIL en Vercel.",
    });
  }

  const anyOk = results.some((r) => r.ok);

  return res.status(anyOk ? 200 : 502).json({
    ok: anyOk,
    notified: anyOk,
    results,
  });
}
