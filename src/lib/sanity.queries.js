// Fetch the 3 latest Articles
export const latestArticlesQuery = `*[_type == "article" && !(_id in path("drafts.**"))] | order(publishedAt desc) [0...3] {
  title,
  "slug": slug.current,
  excerpt,
  author,
  publishedAt,
  coverImage
}`;

// Fetch the 3 latest Case Studies
export const latestCaseStudiesQuery = `*[_type == "caseStudy" && !(_id in path("drafts.**"))] | order(publishDate desc) [0...3] {
  title,
  "slug": slug.current,
  summary,
  image,
  "practiceArea": relatedPracticeArea->title
}`;

// Fetch all Articles
export const allArticlesQuery = `*[_type == "article" && !(_id in path("drafts.**"))] | order(publishedAt desc) {
  title,
  "slug": slug.current,
  excerpt,
  author,
  publishedAt,
  _createdAt,
  _updatedAt,
  coverImage,
  seoKeywords
}`;

// Fetch all Team Members
export const allTeamMembersQuery = `*[_type == "teamMember" && !(_id in path("drafts.**"))] | order(name asc) {
  name,
  "slug": slug.current,
  "position": role,
  photo,
  bio,
  _updatedAt,
  "practiceAreas": practiceAreas[]->title
}`;

// Fetch all Practice Areas
export const allPracticeAreasQuery = `*[_type == "practiceArea" && !(_id in path("drafts.**"))] | order(title asc) {
  title,
  "slug": slug.current,
  icon,
  description,
  seoKeywords,
  _updatedAt
}`;

// Fetch all Case Studies
export const allCaseStudiesQuery = `*[_type == "caseStudy" && !(_id in path("drafts.**"))] | order(publishDate desc) {
  title,
  "slug": slug.current,
  summary,
  image,
  clientIndustry,
  publishDate,
  _updatedAt,
  "practiceArea": relatedPracticeArea->title
}`;

// Single Document Queries by Slug
export const articleBySlugQuery = `*[_type == "article" && !(_id in path("drafts.**")) && slug.current == $slug][0] {
  ...,
  "slug": slug.current,
  seoTitle,
  seoDescription,
  faqs[] { question, answer }
}`;
export const caseStudyBySlugQuery = `*[_type == "caseStudy" && !(_id in path("drafts.**")) && slug.current == $slug][0] {
  ...,
  "slug": slug.current,
  "practiceArea": relatedPracticeArea->title,
  seoTitle,
  seoDescription,
  faqs[] { question, answer }
}`;
export const teamMemberBySlugQuery = `*[_type == "teamMember" && !(_id in path("drafts.**")) && slug.current == $slug][0] { ..., "slug": slug.current, "position": role, "practiceAreas": practiceAreas[]->title }`;
export const practiceAreaBySlugQuery = `*[_type == "practiceArea" && !(_id in path("drafts.**")) && slug.current == $slug][0] { 
  ..., 
  "slug": slug.current,
  "team": *[_type == "teamMember" && !(_id in path("drafts.**")) && references(^._id)] {
    name,
    "slug": slug.current,
    "position": role,
    photo,
    bio
  },
  "relatedCaseStudies": *[_type == "caseStudy" && !(_id in path("drafts.**")) && references(^._id)] | order(publishDate desc) {
    title,
    "slug": slug.current,
    summary,
    image,
    clientIndustry,
    publishDate
  }
}`;
