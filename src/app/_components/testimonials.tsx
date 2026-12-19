import { getTestimonials } from "@/lib/site";

// Buyer testimonials, edited in Pages CMS. Hidden until at least one is added.
// Only publish real feedback, with the person's consent.
export default function Testimonials() {
  const { title, items } = getTestimonials();
  if (items.length === 0) return null;
  return (
    <section className="testimonials" aria-labelledby="temoignages">
      <div className="wrap">
        <h2 id="temoignages" className="h-sec h-small">
          {title}
        </h2>
        <div className="testimonial-grid">
          {items.map((item) => (
            <figure className="testimonial" key={`${item.name}-${item.quote.slice(0, 20)}`}>
              {item.result && <div className="testimonial-result">{item.result}</div>}
              <blockquote>{`«\u00a0${item.quote}\u00a0»`}</blockquote>
              <figcaption>
                {item.photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.photo} alt="" width={44} height={44} loading="lazy" />
                )}
                <span>
                  <strong>{item.name}</strong>
                  {item.detail && <span>{item.detail}</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
