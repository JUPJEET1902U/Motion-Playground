import { useReducedMotion } from 'motion/react'

export default function TestimonialSection({ testimonials = [], title = 'Testimonials' }) {
  const reduced = useReducedMotion()

  return (
    <section className="testimonial-section" aria-label={title}>
      <div className="testimonial-content">
        <h2 className="testimonial-title">{title}</h2>
        <div className="testimonial-grid">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="testimonial-item"
              style={{ animationDelay: `${index * 0.2}s` }}
              aria-label={testimonial.author}
            >
              <p className="testimonial-text">{testimonial.text}</p>
              <p className="testimonial-author">{testimonial.author}</p>
            </div>
          ))}
        </div>
        {reduced ? (
          <p className="testimonial-reduced-notice">Reduced motion mode: animation effects reduced</span>
        ) : null}
      </div>
    </section>
  )
}