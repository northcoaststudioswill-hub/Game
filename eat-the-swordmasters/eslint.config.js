import globals from 'globals';
// only the mistakes that break the game: names that do not exist, and shadowed imports
export default [
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-undef': 'error',
      'no-dupe-keys': 'error',
      'no-const-assign': 'error',
      'no-redeclare': 'error',
      'no-unreachable': 'error',
      'no-use-before-define': 'off',
    },
  },
];
