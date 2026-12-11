import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import './globals.css'
import { currentIdentity } from './identity'
import { Befehlsleiste, Darstellung, Seitennavigation, Sprungziel } from './navigation'
import { ROLE_CATALOG } from '../lib/authz/roles'

export const metadata: Metadata = {
  title: 'VMS-Prototyp',
  description: 'Prototyp eines Vendor-Management-Systems für Arbeitnehmerüberlassung',
}

/**
 * Darstellung und Dichte stehen am Wurzelelement, bevor das erste Bild
 * gezeichnet wird — sonst blitzt die helle Fassung auf, bevor React die
 * gespeicherte Wahl kennt.
 */
const VORGRIFF = `try{var w=document.documentElement,s=localStorage;
var t=s.getItem('vms.theme');if(t)w.setAttribute('data-theme',t);
var d=s.getItem('vms.dichte');if(d)w.setAttribute('data-dichte',d);}catch(e){}`

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { identity } = await currentIdentity()

  const rollen =
    identity === null
      ? []
      : identity.subject.grants.map((grant) => ROLE_CATALOG[grant.roleCode].abbreviation)

  return (
    <html lang="de" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: VORGRIFF }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <div className="app">
          <header className="kopf">
            <Link href="/heute" className="marke">
              <span className="marke__zeichen">VMS</span>
              <span className="marke__text">
                Überlassungssteuerung
                <span>Vendor Manager · Prototyp</span>
              </span>
            </Link>

            <div className="kopf__mitte">
              <Befehlsleiste />
            </div>

            <div className="kopf__rechts">
              <span className="identitaet">
                {identity === null ? (
                  'keine Identität'
                ) : (
                  <>
                    <b>
                      {identity.user.givenName} {identity.user.familyName}
                    </b>
                    {identity.tenant.displayName}
                    {rollen.length === 0 ? '' : ` · ${rollen.join(', ')}`}
                  </>
                )}
              </span>
              <Darstellung />
            </div>
          </header>

          <Seitennavigation />
          <Sprungziel />

          <main>{children}</main>
        </div>
      </body>
    </html>
  )
}
