
## Learning Path / sandbox status (2026-12-15)
- Learning Path "not enabled yet" = global env flag `ENABLE_PERSONALIZED_LEARNING` unset (no per-institution toggle exists). Enable only locally via env; production stays off.
- Curriculum content is not seeded: repo holds 2 foundation drafts; the journey is proven only with test fixtures. Real topics need reviewed, approved, validated masters (no generation done, per instructions).
- Sandbox: root cause was my earlier hardening making the local runner opt-in (`ALLOW_LOCAL_CODE_EXECUTION=true` with NODE_ENV=development) while no Judge0 listens on :2358. Local runner now runs inside bubblewrap (no network, no host fs, resource limits) and refuses to run without bwrap. Production remains REQUIRE_JUDGE0=true / Judge0 only.
