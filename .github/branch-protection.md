# Branch protection for `main`

Do not apply this yet. The open stack merges into `main` from pull requests whose bases do not have these checks. Pull request #3 targets `main`, and `main` does not yet run Plugin Check, the size budget, or the changelog gate. Turning protection on now would block that merge.

Apply this after the stack is on `main` (release, stylesheet, tests, CI, Plugin Check, and quality gates).

## Settings

- Required status checks, and the branch must be up to date before merging (`strict: true`).
- One approving review.
- Review from Code Owners (`require_code_owner_reviews: true`). `.github/CODEOWNERS` assigns `@juanma-wp`.
- Block force pushes.
- Block deletion of `main`.
- Linear history is off. Set `required_linear_history` to `true` in the command below if you want it.
- Admins are not exempt (`enforce_admins: true`), so the rules above apply to everyone.

Required check names, exactly as they appear in Actions (the job `name`, not the workflow name):

- `PHPCS (WordPress Coding Standards)`
- `PHP 7.4 / WordPress 6.3`
- `PHP 8.3 / WordPress 7.1`
- `Playwright`
- `Plugin Check`
- `Size budget`
- `Changelog`

`Changelog` is reported on pull requests. It passes when no plugin code changed, and when the pull request has the `no-changelog` label.

## Command

Run this from a checkout of the repository, as someone who can administer it. It replaces the protection rule on `main`.

```bash
gh api \
  --method PUT \
  -H "Accept: application/vnd.github+json" \
  /repos/juanma-wp/juanma-floating-toc/branches/main/protection \
  --input - <<'EOF'
{
  "required_status_checks": {
    "strict": true,
    "checks": [
      {"context": "PHPCS (WordPress Coding Standards)", "app_id": 15368},
      {"context": "PHP 7.4 / WordPress 6.3", "app_id": 15368},
      {"context": "PHP 8.3 / WordPress 7.1", "app_id": 15368},
      {"context": "Playwright", "app_id": 15368},
      {"context": "Plugin Check", "app_id": 15368},
      {"context": "Size budget", "app_id": 15368},
      {"context": "Changelog", "app_id": 15368}
    ]
  },
  "enforce_admins": true,
  "required_pull_request_reviews": {
    "required_approving_review_count": 1,
    "require_code_owner_reviews": true,
    "dismiss_stale_reviews": false
  },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_linear_history": false
}
EOF
```

`app_id` 15368 is GitHub Actions. `required_linear_history` is `false`. Change that one field to `true` to require a linear history.
