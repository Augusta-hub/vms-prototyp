'use client'

/**
 * Die bedienbaren Teile des Gerüsts: Navigation mit Markierung der offenen
 * Fläche, Befehlsleiste (Strg+K) und die beiden Schalter für Darstellung und
 * Dichte.
 *
 * Alles andere am Gerüst wird auf dem Server gerendert; hier steht nur, was
 * ohne Browser nicht geht.
 */

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ALLE_BEREICHE, BEREICHSGRUPPEN } from './bereiche'

export function Seitennavigation(): React.ReactNode {
  const pfad = usePathname()
  return (
    <nav className="seite" aria-label="Hauptnavigation">
      {BEREICHSGRUPPEN.map((gruppe) => (
        <div className="nav__gruppe" key={gruppe.titel}>
          <div className="nav__titel">{gruppe.titel}</div>
          {gruppe.bereiche.map((bereich) => (
            <Link
              key={bereich.pfad}
              href={bereich.pfad}
              aria-current={pfad === bereich.pfad ? 'page' : undefined}
            >
              {bereich.name}
            </Link>
          ))}
        </div>
      ))}
      <div className="nav__fuss">
        Prototyp nach <code>SPEC.md</code>.<br />
        Alle Daten sind synthetisch.
      </div>
    </nav>
  )
}

/** Normalisiert für den Vergleich: ohne Umlautunterschiede, ohne Groß/klein. */
function schluessel(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
}

export function Befehlsleiste(): React.ReactNode {
  const router = useRouter()
  const [offen, setOffen] = useState(false)
  const [suche, setSuche] = useState('')
  const [markiert, setMarkiert] = useState(0)
  const feld = useRef<HTMLInputElement>(null)

  const treffer = useMemo(() => {
    const gesucht = schluessel(suche.trim())
    if (gesucht === '') return ALLE_BEREICHE
    return ALLE_BEREICHE.filter((bereich) => {
      const heuhaufen = schluessel([bereich.name, ...bereich.stichworte].join(' '))
      return gesucht.split(/\s+/).every((wort) => heuhaufen.includes(wort))
    })
  }, [suche])

  const schliessen = useCallback(() => {
    setOffen(false)
    setSuche('')
    setMarkiert(0)
  }, [])

  const gehe = useCallback(
    (pfad: string) => {
      schliessen()
      router.push(pfad)
    },
    [router, schliessen],
  )

  useEffect(() => {
    function aufTaste(ereignis: KeyboardEvent): void {
      if ((ereignis.metaKey || ereignis.ctrlKey) && ereignis.key.toLowerCase() === 'k') {
        ereignis.preventDefault()
        setOffen((vorher) => !vorher)
      }
    }
    window.addEventListener('keydown', aufTaste)
    return () => window.removeEventListener('keydown', aufTaste)
  }, [])

  useEffect(() => {
    if (offen) feld.current?.focus()
  }, [offen])

  function imFeld(ereignis: React.KeyboardEvent<HTMLInputElement>): void {
    if (ereignis.key === 'Escape') {
      schliessen()
      return
    }
    if (ereignis.key === 'ArrowDown') {
      ereignis.preventDefault()
      setMarkiert((vorher) => (treffer.length === 0 ? 0 : (vorher + 1) % treffer.length))
      return
    }
    if (ereignis.key === 'ArrowUp') {
      ereignis.preventDefault()
      setMarkiert((vorher) =>
        treffer.length === 0 ? 0 : (vorher - 1 + treffer.length) % treffer.length,
      )
      return
    }
    if (ereignis.key === 'Enter') {
      ereignis.preventDefault()
      const ziel = treffer[markiert] ?? treffer[0]
      if (ziel !== undefined) gehe(ziel.pfad)
    }
  }

  return (
    <>
      <button type="button" className="befehl__ausloeser" onClick={() => setOffen(true)}>
        <span aria-hidden="true">⌕</span>
        Arbeitsfläche suchen
        <kbd>Strg K</kbd>
      </button>

      {offen ? (
        <div
          className="befehl__schicht"
          role="presentation"
          onClick={(ereignis) => {
            if (ereignis.target === ereignis.currentTarget) schliessen()
          }}
        >
          <div
            className="befehl__feld"
            role="dialog"
            aria-modal="true"
            aria-label="Arbeitsfläche suchen"
          >
            <input
              ref={feld}
              value={suche}
              onChange={(ereignis) => {
                setSuche(ereignis.target.value)
                setMarkiert(0)
              }}
              onKeyDown={imFeld}
              placeholder="Zeiten, Beanstandung, Urkunde, Erlaubnis …"
              aria-label="Suchbegriff"
            />
            {treffer.length === 0 ? (
              <p className="befehl__leer">Keine Arbeitsfläche zu „{suche}".</p>
            ) : (
              <ul className="befehl__liste">
                {treffer.map((bereich, stelle) => (
                  <li key={bereich.pfad}>
                    <button
                      type="button"
                      aria-selected={stelle === markiert}
                      onMouseEnter={() => setMarkiert(stelle)}
                      onClick={() => gehe(bereich.pfad)}
                    >
                      {bereich.name}
                      <small>{bereich.stichworte.slice(0, 3).join(' · ')}</small>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </>
  )
}

/**
 * Darstellung und Dichte. Beides steht am Wurzelelement und wird im Browser
 * des Benutzers behalten — es ist seine Einstellung, keine Fachdatenangabe.
 */
export function Darstellung(): React.ReactNode {
  const [dunkel, setDunkel] = useState(false)
  const [kompakt, setKompakt] = useState(false)

  useEffect(() => {
    const wurzel = document.documentElement
    setDunkel(wurzel.getAttribute('data-theme') === 'dark')
    setKompakt(wurzel.getAttribute('data-dichte') === 'kompakt')
  }, [])

  function merken(name: string, wert: string | null): void {
    const wurzel = document.documentElement
    if (wert === null) wurzel.removeAttribute(name === 'theme' ? 'data-theme' : 'data-dichte')
    else wurzel.setAttribute(name === 'theme' ? 'data-theme' : 'data-dichte', wert)
    try {
      if (wert === null) window.localStorage.removeItem('vms.' + name)
      else window.localStorage.setItem('vms.' + name, wert)
    } catch {
      /* Ohne Speicher gilt die Einstellung nur für diese Sitzung. */
    }
  }

  return (
    <>
      <button
        type="button"
        className="kopfknopf"
        onClick={() => {
          const neu = !dunkel
          setDunkel(neu)
          merken('theme', neu ? 'dark' : 'light')
        }}
      >
        {dunkel ? 'Hell' : 'Dunkel'}
      </button>
      <button
        type="button"
        className="kopfknopf"
        title="Zeilenhöhe der Listen"
        onClick={() => {
          const neu = !kompakt
          setKompakt(neu)
          merken('dichte', neu ? 'kompakt' : null)
        }}
      >
        {kompakt ? 'Normal' : 'Kompakt'}
      </button>
    </>
  )
}

/**
 * Das **Sprungziel** eines Postens aus dem Arbeitsvorrat sichtbar machen.
 *
 * Der Browser pflegt `:target` nur bei einem echten Sprung im Dokument. Der
 * Weg von „Heute" auf eine Fachseite ist aber eine Navigation im Programm —
 * die Adresse wechselt samt Rautenteil, ohne dass die Seite neu geladen wird,
 * und `:target` greift dann **nicht**. Also wird die Markierung hier gesetzt:
 * das Element mit der gesuchten Kennung bekommt `data-sprungziel`, und
 * `app/globals.css` zeichnet den Rahmen, der von selbst verblasst.
 *
 * Ohne JavaScript bleibt `:target` als Rückfall: beim vollen Seitenaufruf
 * markiert der Browser richtig.
 */
export function Sprungziel(): React.ReactNode {
  const pfad = usePathname()

  useEffect(() => {
    function markiere(): void {
      for (const altes of Array.from(document.querySelectorAll('[data-sprungziel]'))) {
        altes.removeAttribute('data-sprungziel')
      }
      const kennung = window.location.hash.slice(1)
      if (kennung === '') return
      const ziel = document.getElementById(decodeURIComponent(kennung))
      if (ziel === null) return
      ziel.setAttribute('data-sprungziel', '')
      // `scroll-margin-top` gilt auch hier: die klebende Kopfzeile verdeckt
      // sonst genau das Element, auf das gesprungen wurde.
      ziel.scrollIntoView({ block: 'start' })
    }

    // Nach dem Rendern der neuen Fläche, sonst gibt es das Element noch nicht.
    const kennzeichen = window.setTimeout(markiere, 0)
    window.addEventListener('hashchange', markiere)
    return () => {
      window.clearTimeout(kennzeichen)
      window.removeEventListener('hashchange', markiere)
    }
  }, [pfad])

  return null
}
