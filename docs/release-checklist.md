# Private launch checklist

- [ ] Review source ownership, third-party artwork and attribution; add MIT license only when authorized.
- [ ] Review all Git history and refs for secrets, private project identifiers and personal information. Rotate/revoke actual exposed credentials before publication; deleting a file from HEAD is not enough. Review old cloud access rules independently. If necessary publish a sanitized new history instead of making old history public.
- [ ] Verify current storefront and all three demo roles in a browser, checkout, reset and refresh. Capture fresh screenshots after fixes.
- [ ] Run lint, tests, build and audit; verify remote CI. No claim of real authentication or working Supabase mode.
- [ ] Confirm issue backlog, milestones and project board; enable appropriate repository protections and private security reporting when available.
- [ ] Optional static demo deployment; no cloud account needed by users. Verify deep links and hosting limits.
- [ ] Only after approval: change visibility, create release and submit to Up For Grabs. Do not publish this repository automatically.
