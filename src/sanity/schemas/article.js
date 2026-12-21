const article = {
  name: 'article',
  title: 'Article',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string', validation: Rule => Rule.required() },
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: Rule => Rule.required() },
    { name: 'author', title: 'Author', type: 'string' },
    { name: 'publishedAt', title: 'Published At', type: 'datetime', initialValue: (new Date()).toISOString() },
    { name: 'coverImage', title: 'Cover Image', type: 'image', options: { hotspot: true } },
    { name: 'excerpt', title: 'Excerpt', type: 'text', rows: 3 },
    { name: 'body', title: 'Body', type: 'array', of: [{ type: 'block' }] },
    { name: 'seoTitle', title: 'SEO Title', type: 'string', description: 'Optional custom meta title (50-60 characters recommended)' },
    { name: 'seoKeywords', title: 'SEO Keywords', type: 'string', description: 'Comma-separated keywords for search engines' },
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

export default article;
