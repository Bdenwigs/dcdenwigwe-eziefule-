const caseStudy = {
  name: 'caseStudy',
  title: 'Case Study',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string', validation: Rule => Rule.required() },
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: Rule => Rule.required() },
    { name: 'summary', title: 'Summary', type: 'text', rows: 3 },
    { name: 'details', title: 'Details', type: 'array', of: [{ type: 'block' }] },
    { name: 'image', title: 'Featured Image', type: 'image', options: { hotspot: true } },
    { 
      name: 'relatedPracticeArea', 
      title: 'Related Practice Area', 
      type: 'reference', 
      to: [{ type: 'practiceArea' }] 
    },
    { name: 'publishDate', title: 'Publish Date', type: 'date' },
    { name: 'seoTitle', title: 'SEO Title', type: 'string', description: 'Optional custom meta title (50-60 characters recommended)' },
    { name: 'seoDescription', title: 'SEO Description', type: 'text', rows: 2, description: 'Optional custom meta description (150-160 characters recommended)' },
    {
      name: 'faqs',
      title: 'Frequently Asked Questions',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'question', title: 'Question', type: 'string', validation: Rule => Rule.required() },
            { name: 'answer', title: 'Answer', type: 'text', rows: 3, validation: Rule => Rule.required() }
          ]
        }
      ]
    }
  ]
};

export default caseStudy;
