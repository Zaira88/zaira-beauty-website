'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, Star } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import { waHref, CONTACT } from '@/data/problems'
import { FALLBACK_RATING, formatRating } from '@/lib/googleReviews'
import Butterflies from '@/components/Butterflies'

/**
 * Überzeile und H1 werden bewusst OHNE Einblend-Animation gerendert:
 * sie kamen vorher mit opacity:0 vom Server und wurden erst nach
 * ~1,2 s sichtbar (ohne JavaScript nie). Text mit opacity:0 zählt
 * für Chrome außerdem nicht als LCP-Kandidat.
 * Nur die nachgeordneten Elemente blenden ein — Kette endet bei
 * ~0,55 s statt 1,65 s.
 */
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] },
  }),
}

/**
 * Lebendes Heldenbild (seit 31.10.2026).
 *
 * `public/videos/hero.*` ist kein Filmchen, sondern dasselbe Foto in
 * Bewegung: Seedance 2.5 aus `zaira.jpg`, mit dem ausdrücklichen Auftrag,
 * dass SIE sich nicht rührt. Übrig bleibt wanderndes Licht — oben wird es
 * über die halbe Schleife bis zu doppelt so hell, unten dunkler. Vorwärts
 * und rückwärts gependelt, deshalb schließt die Schleife ohne Überblendung.
 *
 * WICHTIGSTE REGEL für dieses Video: Beim Pendeln darf NICHTS im Bild eine
 * Richtung haben. Eine Rampe rückwärts ist wieder eine Rampe, das sieht
 * niemand. Eine gerichtete Bewegung rückwärts sieht jeder. Seedance hatte
 * zwei driftende Falter ins Bild gesetzt; die flogen in der zweiten
 * Schleifenhälfte sichtbar rückwärts und haben das Video als Video
 * verraten. Am 31.10.2026 entfernt (Maske aus der Bewegungskarte, darin
 * der zeitliche Median — bewegte Objekte verschwinden daraus, langsame
 * Helligkeitsverläufe überleben). Die Falterbewegung im Hero kommt seither
 * ausschließlich aus `Butterflies.tsx`, und die schleift korrekt.
 *
 * Der Weg dahin steht in `skripte/out/`. Wer das Video neu baut, misst
 * vorher zweierlei, denn eine Messung allein führt in die Irre:
 * Bild gegen NACHBARBILD findet gerichtete Bewegung (Falter), Bild gegen
 * Schleifenmitte findet die langsamen Verläufe (Licht). Die Lichtrampe
 * ist zwischen zwei Bildern unsichtbar, die Falter über die halbe
 * Schleife kaum vom Licht zu trennen.
 *
 * Bei `prefers-reduced-motion` läuft kein Video, dort bleibt das Standbild.
 * Das ist keine Kür: ein endlos laufendes Video ist genau das, was diese
 * Einstellung abstellen soll.
 */
/**
 * Gibt `null` zurück, solange der Client nicht gemessen hat — und
 * solange wird bewusst KEIN <video> gerendert.
 *
 * Das ist der Punkt: Stünde das Element schon im Server-HTML, lüde der
 * Browser sofort die große Fassung und die Telefon-Fassung käme zu
 * spät. Das Video ist Schmuck, der LCP ist das <Image> darunter — ein
 * paar hundert Millisekunden später schadet nichts, ein halbes
 * Megabyte über Mobilfunk schon.
 */
const useVideoLage = () => {
  const [lage, setLage] = React.useState<{
    reduziert: boolean
    telefon: boolean
  } | null>(null)
  React.useEffect(() => {
    const bewegung = window.matchMedia('(prefers-reduced-motion: reduce)')
    const telefon = window.matchMedia('(max-width: 639px)')
    const lies = () =>
      setLage({ reduziert: bewegung.matches, telefon: telefon.matches })
    lies()
    bewegung.addEventListener('change', lies)
    telefon.addEventListener('change', lies)
    return () => {
      bewegung.removeEventListener('change', lies)
      telefon.removeEventListener('change', lies)
    }
  }, [])
  return lage
}

/**
 * Hält das Video an, sobald der Hero aus dem Bild gescrollt ist.
 *
 * Nachgemessen am 31.10.2026 auf der Live-Seite: Der Browser macht das
 * NICHT von selbst — der Zeitstempel lief weiter, während der Hero
 * längst oben aus dem Fenster war. Ein 1760×2200-Video weiter zu
 * dekodieren, das niemand sieht, kostet auf dem Telefon Akku.
 *
 * Spart keine Daten: Die sind beim Laden längst geflossen. Dafür gibt
 * es die eigene Telefon-Fassung.
 */
const useNurImBild = (aktiv: boolean) => {
  const ref = React.useRef<HTMLVideoElement>(null)
  React.useEffect(() => {
    const v = ref.current
    if (!v || !aktiv) return
    const beobachter = new IntersectionObserver(
      ([eintrag]) => {
        if (eintrag.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0 }
    )
    beobachter.observe(v)
    return () => beobachter.disconnect()
  }, [aktiv])
  return ref
}

const Hero = ({
  rating = FALLBACK_RATING.rating,
  count = FALLBACK_RATING.count,
}: {
  rating?: number
  count?: number
}) => {
  const lage = useVideoLage()
  const videoRef = useNurImBild(!!lage && !lage.reduziert)

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-ink lg:flex lg:min-h-[100svh] lg:items-center"
    >
      {/* == Bild-Ebene =================================================
          Mobil: eigener Block oben — das Gesicht bleibt komplett frei
          vom Text (Kundinnen-Wunsch). Desktop: rechte Hälfte hinter
          dem Text wie gehabt. */}
      {/* Höhe auf dem Telefon: 37svh ist KEIN runder Wert, sondern das
          Maximum für kleine Geräte. Gemessen am 31.10.2026: Der
          Textblock unter dem Bild ist konstant 414 px hoch, der
          CTA-Knopf muss darüber hinaus über die Falz passen. Daraus
          folgt je Gerät eine Obergrenze — iPhone SE (667 px): 38 %,
          iPhone 13 mini (812): 49 %, iPhone 15 Pro Max (932): 56 %.
          Die alten 37 % lagen also genau an der SE-Grenze, auf allen
          neueren Telefonen lagen 98 bis 173 px brach.
          Deshalb 44svh ab 700 px Fensterhöhe: +57 px Bild auf einem
          812er, und das SE bleibt unangetastet. Wer das weiter
          aufdreht, schiebt den CTA unter die Falz — vorher nachrechnen,
          nicht schätzen. */}
      {/* lg:w-auto ist entscheidend: mit w-full (width:100%) ignoriert CSS
          bei absoluter Positionierung das right:0 — die Box war 100% breit
          und startete bei 38%, ragte also 533px über den rechten Rand.
          Folge: object-cover rechnete auf die zu breite Box (viel zu starker
          Zoom, nur noch der Kopf sichtbar) und der Verlauf lag gestreckt
          über dem Motiv. Mit w-auto definieren left:38% + right:0 die Box. */}
      <div className="relative z-0 h-[37svh] min-h-[235px] w-full max-sm:[@media(min-height:700px)]:h-[44svh] sm:h-[55svh] sm:min-h-[340px] lg:absolute lg:inset-0 lg:left-[38%] lg:h-auto lg:min-h-0 lg:w-auto">
        <div className="relative h-full w-full overflow-hidden">
          {/* 2200px aus der 4K-Fassung: die alte 1122px-Quelle wurde auf
              Retina-Desktops 1,6× hochskaliert und war sichtbar weich */}
          {/* Das Standbild liegt IMMER darunter, nicht als Alternative:
              Es ist der LCP-Kandidat und steht sofort, während das Video
              noch lädt. Ohne das wäre der Hero bis zum ersten Videobild
              schwarz — der heutige LCP von 740 ms wäre dahin. */}
          <Image
            src="/images/zaira.jpg"
            alt="Frau im Schmetterlingskleid im nächtlichen Wald — Zaira Beauty"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 62vw"
            className={`object-cover object-[center_22%] ${
              lage?.reduziert ? 'animate-breathe' : ''
            }`}
          />
          {lage && !lage.reduziert && (
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover object-[center_22%]"
            >
              {/* Eigene Fassung fürs Telefon: 1124 statt 1760 px breit,
                  186 statt 519 KB. Auf 375 px Anzeigebreite ist sie vom
                  Original nicht zu unterscheiden — am Bild verglichen.
                  Vorher war das Video mit 520 von 521 KB praktisch die
                  gesamte Übertragung der Startseite auf dem Telefon. */}
              {lage.telefon ? (
                <>
                  <source src="/videos/hero-mobil.webm" type="video/webm" />
                  <source src="/videos/hero-mobil.mp4" type="video/mp4" />
                </>
              ) : (
                <>
                  <source src="/videos/hero.webm" type="video/webm" />
                  <source src="/videos/hero.mp4" type="video/mp4" />
                </>
              )}
            </video>
          )}
        </div>
        {/* Verläufe.
            Mobil lagen hier ZWEI übereinander: der ganzflächige (Ink an
            der Unterkante, transparent ab halber Höhe) UND die 160px-
            Leiste. Auf dem 375x300-Block sind 160px aber 53% des Bildes,
            und weil sich beide multiplizieren, war es 80px über der
            Unterkante schon zu 73% schwarz, 40px darüber zu 93%. Vom
            Motiv blieben effektiv Kopf und Schultern übrig — der Rest
            der Frau war schlicht übermalt.
            Die 160px stammen aus dem Desktop-Hero: dort ist der Block
            volle Viewport-Höhe, also ~20%. Mobil ist er 300px hoch.
            Deshalb mobil nur EIN Übergang, an der Blockhöhe bemessen.
            Desktop bleibt unverändert (seitlich ins Petrol-Schwarz plus
            die 160px unten). */}
        <div className="absolute inset-0 hidden lg:block lg:bg-gradient-to-r lg:from-ink lg:via-ink/35 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent sm:h-32 lg:h-40" />
      </div>

      {/* Lebendige Schmetterlinge — über dem Bild, hinter dem Text */}
      <Butterflies />

      {/* == Inhalt ===================================================== */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-3 sm:px-8 sm:pb-20 lg:pb-32 lg:pt-36">
        <div className="max-w-2xl">
          {/* Sofort sichtbar, ohne Hydration-Abhängigkeit */}
          <p className="overline-label mb-4 sm:mb-5">Zaira Beauty</p>

          <h1 className="font-display text-hero-sm tracking-[-0.01em] text-ivory sm:text-6xl lg:text-7xl lg:tracking-[-0.02em] xl:text-hero-xl">
            {/* {' '} vor dem Umbruch: ohne das Leerzeichen lasen Google
                und Screenreader "Sichtbar schöne Hautin Geretsried".
                Optisch ändert sich nichts, Leerraum vor <br> wird
                zusammengefasst. */}
            <span className="text-3d">Sichtbar schöne Haut</span>{' '}
            <br />
            <span className="text-3d-rose text-rose">in Geretsried</span>
          </h1>

          <motion.p
            custom={0}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mt-3 max-w-xl leading-relaxed text-ivory-dim sm:mt-7 sm:text-lg"
          >
            Dein Kosmetikstudio für Aquafacial, Microneedling, Anti-Aging
            und dauerhafte Haarentfernung. Sag mir, was dich stört, und wir
            finden gemeinsam die passende Behandlung.
          </motion.p>

          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            /* Auf 375px stapelten sich die beiden Pills übereinander und
               schoben den CTA unter die Falz — engeres Padding, kleinerer
               Abstand und kein Pfeil-Icon halten sie in einer Zeile. */
            className="mt-6 flex items-center gap-2 sm:mt-10 sm:flex-wrap sm:gap-4"
          >
            <Link href="/#finder" className="btn-primary whitespace-nowrap max-sm:px-4">
              Finde deine Lösung
              <ArrowDown className="hidden h-4 w-4 sm:block" />
            </Link>
            <a
              href={waHref('Hallo Zaira! 👋 Ich hätte gerne eine Beratung.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost whitespace-nowrap max-sm:px-4"
            >
              <FaWhatsapp className="h-4 w-4" />
              WhatsApp
            </a>
          </motion.div>

          {/* Trust-Zeile */}
          <motion.a
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            href={CONTACT.googleReviews}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-3 text-sm text-ivory-dim transition-colors hover:text-ivory sm:mt-12"
          >
            <span className="flex gap-0.5 text-rose">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </span>
            <span>
              <strong className="font-semibold text-ivory-dim">
                {formatRating(rating)}
              </strong>{' '}
              · {count} Google-Bewertungen
            </span>
          </motion.a>
        </div>
      </div>

      {/* Scroll-Hinweis */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 md:block"
      >
        <div className="flex h-12 w-7 items-start justify-center rounded-full border border-ivory/20 p-1.5">
          <motion.div
            animate={{ y: [0, 14, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            className="h-2 w-2 rounded-full bg-teal"
          />
        </div>
      </motion.div>
    </section>
  )
}

export default Hero
