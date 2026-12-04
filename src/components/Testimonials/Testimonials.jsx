import { useEffect, useState } from 'react'
import { collection, addDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore'
import { db } from '../../config/firebase'
import './Testimonials.css'

const INITIAL_STATE = { name: '', email: '', message: '' }

function Testimonials() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [values, setValues] = useState(INITIAL_STATE)
  const [status, setStatus] = useState('idle') // idle | submitting | success | error

  useEffect(() => {
    async function loadReviews() {
      try {
        const q = query(collection(db, 'testimonials'), where('approved', '==', true))
        const snapshot = await getDocs(q)
        const docs = snapshot.docs
          .map((doc) => doc.data())
          .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))
        setReviews(docs)
      } catch (error) {
        setReviews([])
      } finally {
        setLoading(false)
      }
    }
    loadReviews()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus('submitting')

    try {
      await addDoc(collection(db, 'testimonials'), {
        name: values.name,
        message: values.message,
        approved: false,
        createdAt: serverTimestamp(),
      })
      await addDoc(collection(db, 'testimonial_emails'), {
        email: values.email,
        createdAt: serverTimestamp(),
      })
      setValues(INITIAL_STATE)
      setStatus('success')
    } catch (error) {
      setStatus('error')
    }
  }

  return (
    <section id="reviews" className="testimonials">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">👑 Reviews</span>
          <h2>What people are saying.</h2>
          <p>Share your experience with Chicken Royal Road — approved reviews appear below.</p>
        </div>

        {!loading && reviews.length > 0 && (
          <div className="testimonials__grid">
            {reviews.map((review, index) => (
              <article className="testimonial-card" key={index}>
                <p className="testimonial-card__message">“{review.message}”</p>
                <span className="testimonial-card__name">— {review.name}</span>
              </article>
            ))}
          </div>
        )}

        <div className="testimonials__form-wrap">
          {status === 'success' ? (
            <div className="testimonials__success">
              <span className="testimonials__success-icon">✓</span>
              <h3>Thanks for your review!</h3>
              <p>It's been submitted for moderation and will appear here once approved.</p>
            </div>
          ) : (
            <form className="testimonials__form" onSubmit={handleSubmit} noValidate>
              <h3>Leave a review</h3>

              <div className="testimonials__row">
                <label>
                  Name
                  <input type="text" name="name" required value={values.name} onChange={handleChange} placeholder="Your name" />
                </label>
                <label>
                  Email
                  <input type="email" name="email" required value={values.email} onChange={handleChange} placeholder="you@example.com" />
                </label>
              </div>

              <label>
                Your review
                <textarea
                  name="message"
                  rows={4}
                  required
                  value={values.message}
                  onChange={handleChange}
                  placeholder="Tell us what you think about Chicken Royal Road..."
                />
              </label>

              <div className="testimonials__footer">
                <p className="testimonials__note">Reviews are moderated before they appear publicly. Your email is never shown.</p>
                <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
                  {status === 'submitting' ? 'Sending…' : 'Submit Review'}
                </button>
              </div>

              {status === 'error' && <p className="testimonials__error">Something went wrong. Please try again.</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export default Testimonials
