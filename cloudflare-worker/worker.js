/*
 * Cloudflare Worker — notification de nouvelle visite
 *
 * Variables à configurer dans Cloudflare :
 *   SITE_ORIGIN   = https://ermalzeqo.github.io
 *   NOTIFY_EMAIL  = ermalizeqo@gmail.com
 *   FROM_EMAIL    = Ermal Portfolio <notifications@ton-domaine-verifie.fr>
 *
 * Secret à créer dans Cloudflare :
 *   RESEND_API_KEY = clé API Resend (ne jamais la mettre dans GitHub)
 */

function jsonResponse(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": origin || "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
      "Cache-Control": "no-store"
    }
  });
}

function clean(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLength);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    if (!env.SITE_ORIGIN || origin !== env.SITE_ORIGIN) {
      return jsonResponse({ error: "Origin not allowed" }, 403, origin);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    if (request.method !== "POST" || new URL(request.url).pathname !== "/visit") {
      return jsonResponse({ error: "Not found" }, 404, origin);
    }

    if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL || !env.FROM_EMAIL) {
      return jsonResponse({ error: "Worker configuration is incomplete" }, 500, origin);
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return jsonResponse({ error: "Expected application/json" }, 415, origin);
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 2048) {
        return jsonResponse({ error: "Payload too large" }, 413, origin);
      }
      body = JSON.parse(raw);
    } catch (_error) {
      return jsonResponse({ error: "Invalid JSON" }, 400, origin);
    }

    const page = clean(body.page, 180) || "/";
    const title = clean(body.title, 120) || "Portfolio Ermal ZEQO";
    const referrer = clean(body.referrer, 120) || "Non renseigné";
    const visitedAt = new Date().toISOString();

    const emailText = [
      "Une nouvelle visite a été détectée sur ton portfolio.",
      "",
      `Page consultée : ${page}`,
      `Titre : ${title}`,
      `Date et heure (UTC) : ${visitedAt}`,
      `Site référent : ${referrer}`,
      "",
      "Visiteur non identifié : aucun nom ni adresse e-mail n'a été collecté.",
      "L'adresse IP et les informations d'identification ne sont pas incluses dans cette notification."
    ].join("\n");

    let resendResponse;
    try {
      resendResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID()
        },
        body: JSON.stringify({
          from: env.FROM_EMAIL,
          to: [env.NOTIFY_EMAIL],
          subject: "Nouvelle visite sur ton portfolio",
          text: emailText
        })
      });
    } catch (_error) {
      return jsonResponse({ error: "Email provider unavailable" }, 502, origin);
    }

    if (!resendResponse.ok) {
      // Ne pas renvoyer de données sensibles de l'API au navigateur.
      return jsonResponse({ error: "Email provider rejected the request" }, 502, origin);
    }

    return jsonResponse({ ok: true }, 200, origin);
  }
};
