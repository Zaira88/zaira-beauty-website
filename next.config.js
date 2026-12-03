/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
    ],
  },

  // Weiterleitungen aus dem alten WordPress-Blog. Diese URLs wurden beim
  // Relaunch gelöscht und liefern seitdem 404, die Google Search Console
  // meldet sie weiterhin. Statt das verbliebene Ranking-Signal zu verlieren,
  // zeigt jede alte Adresse dauerhaft (308) auf die passende neue Seite oder,
  // wenn es keine gibt, auf die Startseite.
  //
  // Pfade ohne abschließenden Schrägstrich. Google meldet diese Adressen zwar
  // durchgängig MIT Schrägstrich, und dann sind es zwei Sprünge statt einem:
  // Next.js normalisiert den Schrägstrich in einem eigenen 308, der vor den
  // Regeln hier läuft.
  //
  // Am 31.10.2026 wurde versucht, das mit `{/}?` im source auf einen Sprung zu
  // bringen. Der Build nimmt die Syntax an, gemessen ändert sie nichts — die
  // Normalisierung kommt zuerst. Auf einen Sprung käme man nur über
  // `skipTrailingSlashRedirect: true` plus eine eigene Catch-all-Regel, die
  // die Normalisierung nachbaut. Bewusst NICHT gemacht: das ist ein Eingriff
  // ins globale Routing aller Seiten, und eine Kette aus zwei dauerhaften
  // Weiterleitungen überträgt das Ranking-Signal vollständig. Der Aufwand
  // stünde in keinem Verhältnis. Wer es erneut versucht: erst messen.
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
      {
        source: '/behandlungen/rueckenreinigung',
        destination: '/rueckenreinigung',
        permanent: true,
      },
      {
        source: '/welcher-lippenstift-haelt-am-laengsten',
        destination: '/',
        permanent: true,
      },
      {
        source: '/bewertung-loreal-paris-hyaluron-serum',
        destination: '/',
        permanent: true,
      },
      {
        source: '/wie-bekomme-ich-vollere-lippen-ohne-operation',
        destination: '/anti-aging',
        permanent: true,
      },
      {
        source: '/soena-naturals-organisches-hyaluronsaeure-serum-review',
        destination: '/',
        permanent: true,
      },
      {
        source: '/wie-behandelt-man-sproede-lippen',
        destination: '/',
        permanent: true,
      },
      // BB Glow stand in der alten, handgepflegten sitemap.xml und wurde
      // Google damit aktiv gemeldet. Aus der Sitemap ist die Adresse raus,
      // eine Regel gab es aber nie — sie lieferte weiter 404. BB Glow ist
      // eine Gesichtsbehandlung, deshalb dorthin und nicht auf die Startseite.
      {
        source: '/bb-glow',
        destination: '/gesichtsbehandlung',
        permanent: true,
      },
      // Alte Blog-Schlagwort-Archive, beliebig viele Segmente
      { source: '/tag/:slug*', destination: '/', permanent: true },
      // Kurzlink für Bewertungen: zairabeauty.de/bewerten öffnet direkt das
      // Bewertungsformular im Google-Profil. Zaira schickt ihn Kundinnen nach
      // dem Termin per WhatsApp. Link aus dem Profil („Mehr Rezensionen
      // erhalten“), geprüft am 03.12.2026. Nicht dauerhaft (307), damit ein
      // neuer Link von Google ohne Browser-Cache greift.
      {
        source: '/bewerten',
        destination: 'https://g.page/r/CbJ2-pywpOGxEAE/review',
        permanent: false,
      },
    ]
  },

  // Sicherheits-Header. Für eine Info-Seite ohne Login kein akutes
  // Risiko, aber Standard und kostenlos. Bewusst OHNE Content-Security-
  // Policy: die müsste next/font, next/image und die Google-Profilbilder
  // in den Rezensionen kennen und wäre eine stille Fehlerquelle.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Verhindert, dass der Browser Dateitypen errät
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Verhindert Einbetten in fremde Seiten (Clickjacking)
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // Gibt beim Verlassen der Seite keine vollständige URL preis
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Die Seite braucht weder Kamera, Mikrofon noch Standort
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
