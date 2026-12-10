import studio from '@sanity/eslint-config-studio'
import nextPlugin from '@next/eslint-plugin-next'

// Share modern React, accessibility, and TypeScript checks with Studio,
// then add Next.js routing and performance rules.
export default [
  ...studio,
  {
    plugins: {'@next/next': nextPlugin},
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      // Links are plain <a> tags on purpose: a full page load is what lets pages slide sideways.
      '@next/next/no-html-link-for-pages': 'off',
      // Pictures come from Sanity's image service already sized, so next/image is not used.
      '@next/next/no-img-element': 'off',
    },
  },
  {ignores: ['.next/**', 'sanity.types.ts', 'next-env.d.ts']},
]
