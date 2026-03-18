# Test Checklist Snippet

Use in development and QA review.

## Test Execution
```bash
npx {{TESTING}} run 2>/dev/null || echo "No tests configured"
```

## What to Test
- [ ] Unit tests pass (if configured)
- [ ] Integration tests pass (if configured)
- [ ] E2E tests pass (if configured)
- [ ] Manual verification of key user flows
- [ ] Edge cases handled
- [ ] Error states display correctly
- [ ] Loading states implemented
- [ ] Empty states handled
