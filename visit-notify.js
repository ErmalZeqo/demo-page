/*
 * Notification de visite (optionnelle)
 *
 * Après avoir déployé le Cloudflare Worker, remplace l'URL ci-dessous
 * par l'URL réelle de ton Worker, terminée par /visit.
 *
 * Exemple :
 * const VISIT_ENDPOINT = "https://portfolio-visit-notify.example.workers.dev/visit";
 *
 * Une notification maximum est envoyée par onglet et par session.
 * Aucun nom, e-mail, adresse IP ou empreinte du navigateur n'est transmis
 * dans le corps de la notification.
 */
(() => {
  "use strict";

  const VISIT_ENDPOINT = "https://ermal-portfolio-notifications.ermalizeqo.workers.dev/visit";
  const SESSION_KEY = "ermal_portfolio_visit_notified";

  // Ne rien envoyer tant que le Worker n'est pas configuré.
  if (!VISIT_ENDPOINT || VISIT_ENDPOINT.includes("https://ermal-portfolio-notifications.ermalizeqo.workers.dev/visit")) return;

  // Respecter la préférence Do Not Track lorsqu'elle est activée.
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;

  // Une seule alerte par onglet/session afin d'éviter les notifications
  // répétées lors des rechargements successifs de la page.
  try {
    if (sessionStorage.getItem(SESSION_KEY) === "1") return;
  } catch (_error) {
    // Si le stockage de session est bloqué, la notification peut continuer.
  }

  let referrerHost = "Accès direct";
  if (document.referrer) {
    try {
      referrerHost = new URL(document.referrer).hostname || "Source non déterminée";
    } catch (_error) {
      referrerHost = "Source non déterminée";
    }
  }

  const event = {
    page: window.location.pathname,
    title: document.title,
    referrer: referrerHost
  };

  fetch(VISIT_ENDPOINT, {
    method: "POST",
    mode: "cors",
    credentials: "omit",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
    keepalive: true
  }).then((response) => {
    if (!response.ok) throw new Error("Visit notification endpoint returned " + response.status);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (_error) {
      // Le site reste fonctionnel même si le stockage est indisponible.
    }
  }).catch((_error) => {
    // Le suivi ne doit jamais bloquer l'affichage ni les interactions du site.
  });
})();
