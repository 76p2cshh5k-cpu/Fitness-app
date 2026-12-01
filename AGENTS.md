# Project skill environment

- Run UI UX Pro Max searches with the Python bundled with Codex on this Mac, `"$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3"`.
- Set `IMPECCABLE_LIVE_COPY_AGENT=chat` when starting Impeccable live mode so staged copy edits go through the active chat. Ask before enabling executable hooks.
- For web QA, set `PLAYWRIGHT_BROWSERS_PATH=0` before loading the project’s Playwright package. The matching headless Chromium is installed locally. Use `chromium.launch({ chromiumSandbox: true })`. Ask before expanding Codex permissions if the managed session blocks browser startup.

## Git checkpoints

- Before major changes, check the branch, working tree and existing checkpoints. If a new baseline is needed, ask for approval to commit the current working version.
- After changes, ask whether to commit unless the user has already approved that exact set. Review the staged diff, preserve partial staging, and exclude secrets, credentials and unnecessary generated files.
- Use descriptive commit subjects and named tags for approved milestones. Preserve every checkpoint. Never delete history, use destructive resets or push to a remote without explicit permission.
- When asked to list or restore checkpoints, show tags and commits with their subjects. Prefer opening the selected commit in a separate worktree so current edits are preserved.
