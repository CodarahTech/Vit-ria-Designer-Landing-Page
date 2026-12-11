export default [
  {
    files: ['main.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: {
        document: 'readonly',
        getComputedStyle: 'readonly',
        innerHeight: 'readonly',
        innerWidth: 'readonly',
        IntersectionObserver: 'readonly',
        performance: 'readonly',
        window: 'readonly',
        gsap: 'readonly',
        ScrollTrigger: 'readonly',
        Lenis: 'readonly',
      },
    },
    rules: {
      'no-const-assign': 'error',
      'no-dupe-keys': 'error',
      'no-redeclare': 'error',
      'no-undef': 'error',
      'no-unreachable': 'error',
      'no-unused-vars': 'error',
    },
  },
];
