/**
 * Extracts a concise plain-text excerpt from Sanity Portable Text blocks.
 */
export function extractPortableTextExcerpt(blocks) {
  if (!blocks || !Array.isArray(blocks)) return '';
  const text = blocks
    .filter((block) => block?._type === 'block' && Array.isArray(block.children))
    .map((block) => block.children.map((child) => child.text || '').join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return '';
  return text.length > 157 ? `${text.slice(0, 157).trim()}...` : text;
}

/**
 * Filters FAQ items to entries with both a question and answer.
 */
export function getValidFaqs(faqs) {
  return (Array.isArray(faqs) ? faqs : []).filter(
    (faq) => faq?.question?.trim() && faq?.answer?.trim()
  );
}

/**
 * Builds a schema.org FAQPage JSON-LD object when valid FAQs exist.
 */
export function buildFaqJsonLd(faqs) {
  if (!faqs || faqs.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer.trim(),
      },
    })),
  };
}

/**
 * Renders the Bootstrap 5 FAQ accordion matching the services detail pattern.
 */
export default function FaqSection({ faqs, accordionId }) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="py-5 bg-light">
      <div className="container p-0 py-lg-4" style={{ maxWidth: '1600px' }}>
        <div className="row justify-content-center text-center mb-5 reveal-up">
          <div className="col-xl-8">
            <p
              className="fw-bold text-uppercase mb-3"
              style={{ color: '#996515', letterSpacing: '0.25em' }}
            >
              Legal Guidance
            </p>
            <h2 className="display-4 fw-bold">Frequently Asked Questions</h2>
            <div
              className="mx-auto mt-4 mb-4"
              style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}
            ></div>
          </div>
        </div>

        <div className="row justify-content-center reveal-up delay-1">
          <div className="col-lg-9">
            <div className="accordion" id={accordionId}>
              {faqs.map((faq, index) => {
                const headingId = `${accordionId}-heading-${index}`;
                const collapseId = `${accordionId}-collapse-${index}`;
                return (
                  <div
                    key={index}
                    className="accordion-item border-0 shadow-sm mb-3 rounded-4 overflow-hidden"
                  >
                    <h3 className="accordion-header" id={headingId}>
                      <button
                        className={
                          index === 0
                            ? 'accordion-button fw-bold fs-5 p-4'
                            : 'accordion-button collapsed fw-bold fs-5 p-4'
                        }
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#${collapseId}`}
                        aria-expanded={index === 0 ? 'true' : 'false'}
                        aria-controls={collapseId}
                      >
                        {faq.question}
                      </button>
                    </h3>
                    <div
                      id={collapseId}
                      className={
                        index === 0
                          ? 'accordion-collapse collapse show'
                          : 'accordion-collapse collapse'
                      }
                      aria-labelledby={headingId}
                      data-bs-parent={`#${accordionId}`}
                    >
                      <div className="accordion-body px-4 pb-4 pt-0 text-muted fs-5 lh-lg">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
