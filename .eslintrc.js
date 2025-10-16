/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: [
    "next/core-web-vitals",
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
  ],
  plugins: ["@typescript-eslint"],
  rules: {
    // 🔇 Relaxed rules for easier development
    "@typescript-eslint/no-explicit-any": "off",     // allow `any`
    "@typescript-eslint/no-unused-vars": "off",      // no unused var errors
    "@typescript-eslint/no-empty-interface": "off",  // allow empty interfaces
    "react-hooks/exhaustive-deps": "off",            // skip deps warning
    "@next/next/no-img-element": "off",              // allow <img> tags
    "react/no-unescaped-entities": "off",            // allow `'` in JSX text
    "prefer-const": "warn",                          // only warn
    "no-var": "warn"                                 // only warn
  }
}
