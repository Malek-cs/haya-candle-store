import nextVitals from 'eslint-config-next/core-web-vitals'

const config = [
  ...nextVitals,
  { ignores: ['.next/**', 'node_modules/**', 'screenshot*.mjs', 'scripts/**'] },
]

export default config
