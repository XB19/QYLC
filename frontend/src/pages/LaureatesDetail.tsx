import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchLaureateDetail } from '../api/laureates'
import type { LaureateDetailResponse } from '../api/types'
import { AXES } from '../content/axes'
import { CURRENT_EDITION, EDITIONS_INFO } from '../content/editions'
import { ordinalFr } from '../content/ordinalFr'
import { remiseDesPrixDate } from '../content/calendar'

export default function LaureatesDetail() {
  const { edition: editionParam } = useParams()
  const edition = Number(editionParam)
  const editionLabel = ordinalFr(edition)
  const editionInfo = EDITIONS_INFO[edition]

  useDocumentTitle(`Lauréats ${editionLabel} édition`)

  const [data, setData] = useState<LaureateDetailResponse | null>(null)

  useEffect(() => {
    setData(null)
    fetchLaureateDetail(edition).then(setData)
  }, [edition])

  const remiseDate = edition === CURRENT_EDITION ? remiseDesPrixDate() : undefined

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Accueil</Link> / <Link to="/laureats">Lauréats</Link> / {editionLabel} édition
          </div>
          <h1>
            Lauréats — {editionLabel} édition{editionInfo?.year ? ` (${editionInfo.year})` : ''}
          </h1>
          <p>
            Découvrez les 1ers prix de chacun des 4 pôles stratégiques du
            Qavah Youth Leadership Challenge.
          </p>
        </div>
      </section>

      <section className="content-block">
        <div className="container">
          <Link to="/laureats" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Toutes les éditions
          </Link>

          <div className="laureates-grid">
            {data?.winners.map((item) => {
              const axis = AXES.find((a) => a.slug === item.axis_slug)
              return (
                <article className={`laureate-card${!item.winner ? ' is-pending' : ''}`} key={item.axis_slug}>
                  <div className="laureate-photo">
                    {item.winner?.photo ? (
                      <img src={item.winner.photo} alt={item.winner.full_name} />
                    ) : (
                      <div className="laureate-placeholder">
                        <i className="fa-solid fa-trophy"></i>
                      </div>
                    )}
                    <span className="laureate-rank">
                      <i className="fa-solid fa-medal"></i>
                      1er Prix
                    </span>
                  </div>

                  <div className="laureate-info">
                    <span className="laureate-axis">{axis?.title}</span>

                    {item.winner ? (
                      <>
                        <h3>{item.winner.full_name}</h3>
                        <p>{item.winner.project_title}</p>
                      </>
                    ) : (
                      <>
                        <h3>À annoncer</h3>
                        <p>
                          {remiseDate
                            ? `Résultats le ${remiseDate.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}`
                            : 'Résultats à venir'}
                        </p>
                      </>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="cta-final">
        <div className="cta-overlay"></div>
        <div className="container">
          <div className="cta-badge">Et si le prochain lauréat, c'était vous ?</div>
          <p>
            Soumettez votre projet dès maintenant et tentez de rejoindre le
            palmarès du Qavah Youth Leadership Challenge.
          </p>
          <div className="cta-buttons">
            <Link to="/postuler" className="btn-orange">Postuler maintenant</Link>
            <Link to="/prix" className="btn-outline">Voir les prix</Link>
          </div>
        </div>
      </section>
    </>
  )
}
