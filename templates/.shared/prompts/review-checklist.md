# Review Checklist Snippets

Use these snippets when reviewing code.

## QA Review Checklist
- [ ] No type errors, no unused imports/variables
- [ ] Proper error handling, consistent naming conventions
- [ ] Code follows project patterns and standards
- [ ] Responsive design implemented correctly
- [ ] Uses design system tokens (colors, spacing, typography)
- [ ] All images have descriptive alt text
- [ ] Proper heading hierarchy (h1 > h2 > h3)
- [ ] Focus states visible for interactive elements
- [ ] ARIA labels on icon-only buttons
- [ ] Keyboard navigable
- [ ] Images optimized and lazy loaded where appropriate
- [ ] No performance anti-patterns

## Security Review Checklist
### Environment & Secrets
- [ ] API tokens not hardcoded (use environment variables)
- [ ] `.env` file in `.gitignore`
- [ ] No sensitive data in client-side code
- [ ] No secrets in version control
- [ ] Environment variables properly scoped

### Input & Output
- [ ] No XSS vulnerabilities (user content properly escaped)
- [ ] No SQL injection vectors
- [ ] API responses validated before rendering
- [ ] Form inputs validated and sanitized
- [ ] No open redirects

### API & Data
- [ ] API endpoints use proper authentication
- [ ] No overly permissive CORS policies
- [ ] Sensitive operations use CSRF protection
- [ ] No debug code or verbose errors in production

## Requirements Review Checklist
- [ ] Feature matches specification
- [ ] No scope creep, no missing requirements
- [ ] Acceptance criteria met
- [ ] User experience is intuitive
