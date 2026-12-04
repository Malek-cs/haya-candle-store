// Structured data (schema.org) that Google reads to understand the shop and its products.
// "<" is escaped so product text can never close the <script> tag.
export default function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\u003c') }}
    />
  )
}
