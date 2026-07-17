import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { SOCIAL_LINKS } from '../content/socialLinks'
import { submitContactMessage } from '../api/contact'
import type { ContactFormData } from '../api/types'
import { ApiError } from '../api/client'
import SuccessModal from '../components/SuccessModal'

const INITIAL: ContactFormData = { full_name: '', email: '', subject: '', message: '' }

export default function Contact() {
  useDocumentTitle('Contact')

  const [form, setForm] = useState<ContactFormData>(INITIAL)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})

    try {
      await submitContactMessage(form)
      setShowSuccess(true)
      setForm(INITIAL)
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === 'object') {
        const fieldErrors: Record<string, string> = {}
        for (const [key, val] of Object.entries(err.data)) {
          fieldErrors[key] = Array.isArray(val) ? String(val[0]) : String(val)
        }
        setErrors(fieldErrors)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Accueil</Link> / Contact
          </div>
          <h1>Contactez-nous</h1>
          <p>
            Une question sur le QYLC 2026, votre candidature ou un partenariat ?
            Écrivez-nous, l'équipe du comité d'organisation vous répond rapidement.
          </p>
        </div>
      </section>

      {showSuccess && (
        <SuccessModal
          title="Message envoyé !"
          message="Votre message a bien été envoyé. Merci de nous avoir contactés, nous vous répondrons rapidement !"
          onClose={() => setShowSuccess(false)}
        />
      )}

      <section className="content-block">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info reveal">
              <h3>Restons en contact</h3>

              <div className="contact-item">
                <i className="fa-solid fa-location-dot"></i>
                <div>
                  <strong>Localisation</strong>
                  <span>Togo</span>
                </div>
              </div>

              <div className="contact-item">
                <i className="fa-solid fa-envelope"></i>
                <div>
                  <strong>Email</strong>
                  <a href="mailto:contact@qavahyouthtogo.org">contact@qavahyouthtogo.org</a>
                </div>
              </div>

              <div className="contact-item">
                <i className="fa-solid fa-user-tie"></i>
                <div>
                  <strong>Comité d'organisation</strong>
                  <span>Qavah Youth Togo &times; Nehemiah Lab</span>
                </div>
              </div>

              <div className="social-links" style={{ justifyContent: 'flex-start', marginTop: 34 }}>
                {SOCIAL_LINKS.map((link) => (
                  <a key={link.name} href={link.url} target="_blank" rel="noopener">
                    <i className={link.icon}></i>
                    {link.name}
                  </a>
                ))}
              </div>
            </div>

            <form className="contact-form reveal" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="full_name">Nom complet</label>
                  <input id="full_name" name="full_name" type="text" placeholder="Votre nom" value={form.full_name} onChange={handleChange} required />
                  {errors.full_name && <span className="field-error">{errors.full_name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Adresse email</label>
                  <input id="email" name="email" type="email" placeholder="vous@exemple.com" value={form.email} onChange={handleChange} required />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full">
                  <label htmlFor="subject">Sujet</label>
                  <input id="subject" name="subject" type="text" placeholder="Objet de votre message" value={form.subject} onChange={handleChange} required />
                  {errors.subject && <span className="field-error">{errors.subject}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full">
                  <label htmlFor="message">Message</label>
                  <textarea id="message" name="message" rows={6} placeholder="Votre message..." value={form.message} onChange={handleChange} required />
                  {errors.message && <span className="field-error">{errors.message}</span>}
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Envoi en cours...' : 'Envoyer le message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}
