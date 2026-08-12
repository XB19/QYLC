import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { AXES } from '../content/axes'
import { GENDER_CHOICES, ZONE_CHOICES, PARTICIPATION_CHOICES } from '../content/formChoices'
import { submitCandidature } from '../api/candidatures'
import type { CandidatureFormData } from '../api/types'
import { ApiError } from '../api/client'
import SuccessModal from '../components/SuccessModal'

const INITIAL: CandidatureFormData = {
  full_name: '', age: '', gender: '', phone: '', email: '', city: '', zone: '',
  compassion_center: '', project_title: '', axis: '', participation_type: 'individuel',
  team_members: '', problem_statement: '', proposed_solution: '', beneficiaries_count: '',
  video_link: '', project_file: null, accepts_rules: false,
}

export default function Apply() {
  useDocumentTitle('Postuler')

  const [form, setForm] = useState<CandidatureFormData>(INITIAL)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [globalError, setGlobalError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const alertRef = useRef<HTMLDivElement>(null)

  function update<K extends keyof CandidatureFormData>(field: K, value: CandidatureFormData[K]) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, type } = e.target
    if (type === 'checkbox') {
      update(name as keyof CandidatureFormData, (e.target as HTMLInputElement).checked as any)
    } else if (type === 'file') {
      const file = (e.target as HTMLInputElement).files?.[0] || null
      update('project_file', file as any)
    } else {
      update(name as keyof CandidatureFormData, e.target.value as any)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    setGlobalError('')

    try {
      await submitCandidature(form)
      setShowSuccess(true)
      setForm(INITIAL)
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === 'object') {
        const data = err.data as Record<string, unknown>
        if ('detail' in data) {
          setGlobalError(String(data.detail))
        } else {
          const fieldErrors: Record<string, string> = {}
          for (const [key, val] of Object.entries(data)) {
            fieldErrors[key] = Array.isArray(val) ? String(val[0]) : String(val)
          }
          setErrors(fieldErrors)
        }
      } else {
        setGlobalError(
          "Votre candidature n'a pas pu être envoyée. Vérifiez votre connexion internet puis réessayez — vos réponses sont conservées."
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  const hasErrors = Object.keys(errors).length > 0

  useEffect(() => {
    if (hasErrors || globalError) {
      alertRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [errors, globalError, hasErrors])

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Accueil</Link> / Postuler
          </div>
          <h1>Soumettez votre projet</h1>
          <p>
            Remplissez le formulaire ci-dessous pour candidater gratuitement à la 4ᵉ édition
            du Qavah Youth Leadership Challenge. Comptez environ 10 minutes.
          </p>
        </div>
      </section>

      {showSuccess && (
        <SuccessModal
          title="Candidature bien reçue !"
          message="Votre dossier est bien parti et a été enregistré par notre équipe. Vous serez contacté(e) par email ou téléphone pour la suite du processus de sélection."
          wish="Bonne chance pour le QYLC 2026 ! 🎉"
          onClose={() => setShowSuccess(false)}
        />
      )}

      <section className="content-block alt">
        <div className="container">
          <div className="apply-form-wrap">
            <div className="eligibility-strip">
              <div className="eligibility-item">
                <i className="fa-solid fa-users"></i>
                <div>
                  <strong>12 à 22 ans</strong>
                  <span>Jeunes du programme Compassion, étudiants, diplômés, entrepreneurs</span>
                </div>
              </div>
              <div className="eligibility-item">
                <i className="fa-solid fa-bullseye"></i>
                <div>
                  <strong>4 pôles stratégiques</strong>
                  <span>Votre projet doit s'inscrire dans l'un des 4 axes du QYLC 2026</span>
                </div>
              </div>
              <div className="eligibility-item">
                <i className="fa-solid fa-video"></i>
                <div>
                  <strong>Vidéo de 5 min max</strong>
                  <span>Une vidéo de présentation de votre projet est requise</span>
                </div>
              </div>
            </div>

            {globalError && (
              <div className="alert alert-error" ref={alertRef} role="alert">
                <i className="fa-solid fa-triangle-exclamation"></i>
                {globalError}
              </div>
            )}

            {hasErrors && !globalError && (
              <div className="alert alert-error" ref={alertRef} role="alert">
                <i className="fa-solid fa-triangle-exclamation"></i>
                Merci de corriger les champs indiqués ci-dessous avant de soumettre votre candidature.
              </div>
            )}

            <form onSubmit={handleSubmit} encType="multipart/form-data" noValidate>
              {/* SECTION 1 */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="step-no">1</span>
                  <h3>Vos informations</h3>
                </div>

                <div className="form-row">
                  <div className="form-group full">
                    <label htmlFor="full_name">Nom complet</label>
                    <input id="full_name" name="full_name" type="text" value={form.full_name} onChange={handleChange} required />
                    {errors.full_name && <span className="field-error">{errors.full_name}</span>}
                  </div>
                </div>

                <div className="form-row-3">
                  <div className="form-group">
                    <label htmlFor="age">Âge</label>
                    <input id="age" name="age" type="number" min={12} max={22} value={form.age} onChange={handleChange} required />
                    {errors.age && <span className="field-error">{errors.age}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="gender">Genre</label>
                    <select id="gender" name="gender" value={form.gender} onChange={handleChange} required>
                      <option value="">---------</option>
                      {GENDER_CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                    {errors.gender && <span className="field-error">{errors.gender}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone">Téléphone</label>
                    <input id="phone" name="phone" type="text" value={form.phone} onChange={handleChange} required />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">Adresse email</label>
                    <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="city">Ville / localité</label>
                    <input id="city" name="city" type="text" value={form.city} onChange={handleChange} required />
                    {errors.city && <span className="field-error">{errors.city}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="zone">Zone</label>
                    <select id="zone" name="zone" value={form.zone} onChange={handleChange} required>
                      <option value="">---------</option>
                      {ZONE_CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                    {errors.zone && <span className="field-error">{errors.zone}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="compassion_center">Centre Compassion / CDEJ</label>
                    <input id="compassion_center" name="compassion_center" type="text" value={form.compassion_center} onChange={handleChange} />
                    <span className="help-text">Si vous êtes issu(e) du programme de Compassion International Togo.</span>
                  </div>
                </div>
              </div>

              {/* SECTION 2 */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="step-no">2</span>
                  <h3>Votre projet</h3>
                </div>

                <div className="form-row">
                  <div className="form-group full">
                    <label htmlFor="project_title">Titre du projet</label>
                    <input id="project_title" name="project_title" type="text" value={form.project_title} onChange={handleChange} required />
                    {errors.project_title && <span className="field-error">{errors.project_title}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="axis">Pôle stratégique</label>
                    <select id="axis" name="axis" value={form.axis} onChange={handleChange} required>
                      <option value="">---------</option>
                      {AXES.map((axe) => <option key={axe.slug} value={axe.slug}>{axe.title}</option>)}
                    </select>
                    {errors.axis && <span className="field-error">{errors.axis}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="participation_type">Type de candidature</label>
                    <select id="participation_type" name="participation_type" value={form.participation_type} onChange={handleChange}>
                      {PARTICIPATION_CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full">
                    <label htmlFor="team_members">Membres de l'équipe</label>
                    <textarea id="team_members" name="team_members" rows={3} placeholder="Nom et rôle de chaque membre (si candidature en équipe)" value={form.team_members} onChange={handleChange} />
                    <span className="help-text">Si candidature en équipe : nom et rôle de chaque membre.</span>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full">
                    <label htmlFor="problem_statement">Problème identifié</label>
                    <textarea id="problem_statement" name="problem_statement" rows={4} placeholder="Quel problème communautaire votre projet résout-il ?" value={form.problem_statement} onChange={handleChange} required />
                    {errors.problem_statement && <span className="field-error">{errors.problem_statement}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full">
                    <label htmlFor="proposed_solution">Solution proposée</label>
                    <textarea id="proposed_solution" name="proposed_solution" rows={4} placeholder="Comment comptez-vous résoudre ce problème ?" value={form.proposed_solution} onChange={handleChange} required />
                    {errors.proposed_solution && <span className="field-error">{errors.proposed_solution}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full">
                    <label htmlFor="beneficiaries_count">Nombre de bénéficiaires estimé</label>
                    <input id="beneficiaries_count" name="beneficiaries_count" type="number" min={0} value={form.beneficiaries_count} onChange={handleChange} required />
                    {errors.beneficiaries_count && <span className="field-error">{errors.beneficiaries_count}</span>}
                  </div>
                </div>
              </div>

              {/* SECTION 3 */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="step-no">3</span>
                  <h3>Documents à fournir</h3>
                </div>

                <div className="form-row">
                  <div className="form-group full">
                    <label htmlFor="video_link">Lien de la vidéo de présentation (5 min max)</label>
                    <input id="video_link" name="video_link" type="url" value={form.video_link} onChange={handleChange} required />
                    <span className="help-text">YouTube, Google Drive ou WeTransfer — lien public ou accessible.</span>
                    {errors.video_link && <span className="field-error">{errors.video_link}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full">
                    <label htmlFor="project_file">Dossier de projet (PDF)</label>
                    <input id="project_file" name="project_file" type="file" accept="application/pdf" onChange={handleChange} />
                    <span className="help-text">Format PDF recommandé.</span>
                  </div>
                </div>
              </div>

              {/* SECTION 4 */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="step-no">4</span>
                  <h3>Validation</h3>
                </div>

                <label className="form-check">
                  <input type="checkbox" name="accepts_rules" checked={form.accepts_rules} onChange={handleChange} />
                  <span>
                    Je certifie l'exactitude des informations fournies et j'accepte le
                    règlement de la 4ᵉ édition du Qavah Youth Leadership Challenge.
                  </span>
                </label>
                {errors.accepts_rules && <span className="field-error">{errors.accepts_rules}</span>}

                <div style={{ marginTop: 28 }}>
                  <button type="submit" className="btn-primary apply-submit" disabled={submitting}>
                    {submitting ? (
                      <><i className="fa-solid fa-circle-notch fa-spin"></i> Envoi en cours...</>
                    ) : (
                      <><i className="fa-solid fa-paper-plane"></i> Envoyer ma candidature</>
                    )}
                  </button>
                  <p className="apply-submit-hint">
                    L'envoi peut prendre quelques secondes si votre dossier PDF est volumineux.
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}
