const practiceArea = {
  name: 'practiceArea',
  title: 'Practice Area',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string', validation: Rule => Rule.required() },
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: Rule => Rule.required() },
    { name: 'description', title: 'Description', type: 'array', of: [{ type: 'block' }] },
    { name: 'icon', title: 'Icon Class', type: 'string', description: 'Font Awesome class, e.g., fa-solid fa-gavel' },
    { name: 'seoTitle', title: 'SEO Title', type: 'string', description: 'Optional custom meta title (50-60 characters recommended)' },
    { name: 'seoDescription', title: 'SEO Description', type: 'text', rows: 2, description: 'Optional custom meta description (150-160 characters recommended)' },
    { name: 'seoKeywords', title: 'SEO Keywords', type: 'string' },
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

export default practiceArea;
