/**
 * Der Arbeitsvorrat gegen eine echte Datenbank — die Startseite „Heute".
 *
 * Was hier geprüft wird und **nirgends sonst**: dass der Arbeitsvorrat die
 * **Datentrennung erbt**. Die Auswahl selbst — was ein Posten wird, in
 * welcher Reihenfolge — ist in `lib/worklist/items.test.ts` ohne Datenbank
 * geprüft. Hier geht es um die eine Eigenschaft, die man nur mit echten
 * Mandanten prüfen kann:
 *
 *  - der Disponent des **zweiten** Lieferanten sieht keinen Posten über den
 *    ersten — und zwar ohne dass `lib/worklist/` eine Mandantenbedingung
 *    kennt: sie steht in `checkPermission`, und der Vorrat lädt nur über die
 *    Ladefunktionen der Fachdienste (2.2, 2.3);
 *  - der Vendor Manager sieht ihn, sonst wäre die leere Liste des Lieferanten
 *    kein Beweis, sondern ein Zufall;
 *  - ohne Vorgänge ist der Vorrat leer und die Kacheln stehen auf null.
 *
 * Alle Daten sind synthetisch (CLAUDE.md, Regel 3).
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { loadIdentity, type LoadedIdentity } from '../../lib/identity/loadSubject'
import { loadWorklist } from '../../lib/services/worklist'
import { anker } from '../../lib/worklist/items'
import { baueWelt, legeNachweisAn, leereDatenbank, tag, type Welt } from './fixture'

/** Stichtag des Laufs; die Urkunde läuft 20 Tage später ab (Vorlauf 90, 5.4.4). */
const HEUTE = tag('2026-12-07')
const URKUNDE_BIS = tag('2026-12-27')

let welt: Welt
let administrator: LoadedIdentity
let lieferantAdmin: LoadedIdentity
let zweiterLieferantDisponent: LoadedIdentity

async function identitaet(userId: string): Promise<LoadedIdentity> {
  const geladen = await loadIdentity(userId)
  if (geladen === null) throw new Error('Die Testidentität ließ sich nicht laden.')
  return geladen
}

beforeEach(async () => {
  await leereDatenbank()
  welt = await baueWelt()
  administrator = await identitaet(welt.administrator)
  lieferantAdmin = await identitaet(welt.lieferantAdmin)
  zweiterLieferantDisponent = await identitaet(welt.zweiterLieferantDisponent)
})

describe('Arbeitsvorrat: Datentrennung', () => {
  it('nennt die ablaufende Urkunde des ersten Lieferanten dem Vendor Manager', async () => {
    const urkunde = await legeNachweisAn(welt, {
      nummer: 'URK-1',
      art: 'permitCertificate',
      bezug: { art: 'supplier', id: welt.lieferant },
      gueltigVon: tag('2025-01-01'),
      gueltigBis: URKUNDE_BIS,
    })

    const vorrat = await loadWorklist(administrator, HEUTE)
    const ablauf = vorrat.items.filter((posten) => posten.key.startsWith('documentExpiry:'))
    expect(ablauf).toHaveLength(1)
    expect(ablauf[0]?.dueDate).toBe('2026-12-27')
    expect(ablauf[0]?.remainingDays).toBe(20)
    expect(ablauf[0]?.kind).toBe('deadline')
    // Das Sprungziel trägt die Kennung des Nachweises — dieselbe, die
    // `app/nachweise/page.tsx` an sein `fieldset` schreibt.
    expect(ablauf[0]?.path).toBe('/nachweise')
    expect(ablauf[0]?.anchor).toBe(anker('document', urkunde))
  })

  it('zeigt sie dem **eigenen** Lieferanten und nicht dem anderen (2.3)', async () => {
    await legeNachweisAn(welt, {
      nummer: 'URK-1',
      art: 'permitCertificate',
      bezug: { art: 'supplier', id: welt.lieferant },
      gueltigVon: tag('2025-01-01'),
      gueltigBis: URKUNDE_BIS,
    })

    const eigener = await loadWorklist(lieferantAdmin, HEUTE)
    expect(eigener.items.some((posten) => posten.key.startsWith('documentExpiry:'))).toBe(true)

    // Der zweite Lieferant hat mit dem ersten nichts zu tun: kein Mandant,
    // keine Beauftragung. Kein Posten darf ihn auch nur benennen.
    const fremder = await loadWorklist(zweiterLieferantDisponent, HEUTE)
    expect(fremder.items.some((posten) => posten.key.startsWith('documentExpiry:'))).toBe(false)
    const text = fremder.items
      .map((posten) => `${posten.subject} ${posten.parties ?? ''} ${posten.concern}`)
      .join(' | ')
    expect(text).not.toContain('Rheinpersonal')
  })

  it('ist ohne Vorgänge leer, und die Kacheln stehen auf null', async () => {
    const vorrat = await loadWorklist(zweiterLieferantDisponent, HEUTE)
    expect(vorrat.items).toHaveLength(0)
    expect(vorrat.evaluationDate).toBe('2026-12-07')
    expect(vorrat.tiles.map((kachel) => kachel.count)).toEqual([0, 0, 0, 0])
    expect(vorrat.tiles.every((kachel) => kachel.tone === 'gut')).toBe(true)
  })
})
