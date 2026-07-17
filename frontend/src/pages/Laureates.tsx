import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchLaureateEditions } from '../api/laureates'
import type { LaureateEdition } from '../api/types'
import { CURRENT_EDITION, EDITIONS_INFO } from '../content/editions'
import { ordinalFr } from '../content/ordinalFr'

export default function Laureates() {
  useDocumentTitle('Lauréats')
  const [editions, setEditions] = useState<LaureateEdition[] | null>(null)

  useEffect(() => {
    fetchLaureateEditions().then(setEditions).catch(() => setEditions([]))
  }, [])

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Accueil</Link> / Lauréats
          </div>
          <h1>Les lauréats du QYLC</h1>
          <p>
            Choisissez une édition pour découvrir les projets primés dans
            chacun des pôles stratégiques du Qavah Youth Leadership Challenge.
          </p>
        </div>
      </section>

      <section className="content-block">
        <div className="container">
          <div className="editions-grid">
            {editions?.map((ed) => {
              const info = EDITIONS_INFO[ed.edition]
              const isCurrent = ed.edition === CURRENT_EDITION
              return (
                <Link
                  key={ed.edition}
                  to={`/laureats/${ed.edition}`}
                  className={`edition-card${isCurrent ? ' is-current' : ''}`}
                >
                  <span className="edition-number">{ordinalFr(ed.edition)}</span>

                  {info?.year && <span className="edition-year">Édition {info.year}</span>}
                  {info?.theme && <p className="edition-theme">"{info.theme}"</p>}

                  <span className={`edition-status ${ed.has_results ? 'done' : 'pending'}`}>
                    {ed.has_results ? (
                      <><i className="fa-solid fa-trophy"></i> Lauréats disponibles</>
                    ) : (
                      <><i className="fa-solid fa-hourglass-half"></i> Édition en cours</>
                    )}
                  </span>

                  <span className="edition-cta">
                    Voir les lauréats
                    <i className="fa-solid fa-arrow-right"></i>
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
