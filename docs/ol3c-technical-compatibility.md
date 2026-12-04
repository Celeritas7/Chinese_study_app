# OL-3C Technical compatibility preparation

Status: repository-only candidate; deployment, activation and hosted authorization are on HOLD.
Base: `465c7a555b60718550de33bb50323ee3e13b69a8`.

## Reachable source and exact dependencies

`index.html` loads `src/main.jsx`, which mounts `src/App.jsx`. Its sole database client is `src/lib/supabase.js`; `src/pages/Login.jsx` uses the same Auth client. The Vite environment URL must exactly match Technical (`ulgrfumbwjovbjzjiems`); other projects and secret/service keys are rejected. No environment values were changed.

| Object | Reachable caller | Existing operation |
| --- | --- | --- |
| `chinese_study_app_sources` | `src/App.jsx` global loader | SELECT ordered by `display_order` |
| `chinese_study_app_words` | global/source loader | SELECT metadata or source-filtered word list |
| `chinese_study_app_tone_rules` | global loader | SELECT ordered by `rule_number` |
| `chinese_study_app_tone_rule_words` | global loader | SELECT ordered by `rule_id` |
| `chinese_study_app_user_word_ratings` | global loader | SELECT by the verified user ID |
| `chinese_study_app_upsert_rating` | rating action | RPC with unchanged `p_user_id`, `p_word_id`, `p_rating` contract |

Source inspection found no application Storage, Edge Function, direct REST, IndexedDB, offline-pack or service-worker path. This is a repository observation, not a hosted database inventory. Font requests are unrelated to Technical. Other repositories are outside this document's scope.

## Preparation and preservation

The existing SDK client, Google sign-in, project-specific Auth storage and RPC contract are retained. `@supabase/supabase-js` is pinned to the resolved 2.120.0 version, with a lockfile. The pinned SDK source retries only idempotent GET/HEAD/OPTIONS methods; `db.retry: false` disables those retries too so an access failure is not silently restarted.

A live `auth.getUser(token)` result must match the current confirmed, non-anonymous Technical user. Cached `getSession()` alone is not authorization. Query/RPC builders capture the session generation when created, before SDK bearer selection; explicit logical leases pin the global load, word-list load and rating write across awaits. A silently changed token is detected at the next session check. Auth events fence A→B→A changes. Buffered replies are checked before exposure.

Verification failure or HTTP 401/403 closes private presentation even without an SDK Auth event. Sign-out closes presentation before awaiting the server. A deliberate sign-in resumes the local hold. No cache or Auth storage is erased by this adapter.

Ratings become confirmed only after a successful RPC and unchanged logical lease. A failed or ambiguous attempt remains in this tab, identified by its original verified UID and operation ID; there is no automatic mutation retry or reassignment to another account. Existing application records and server ownership fields are not rewritten. This application had no persistent offline queue at the base; the added retained pending ratings are in-memory and are lost if the tab is discarded.

## Automated validation

Run `npm ci --ignore-scripts --no-audit --no-fund`, `npm test`, and `npm run build`.

The protocol suite covers verification, wrong project/key/endpoint denial, stale responses, session rotation, failed sign-out hold, access rejection without an Auth event, and uncertain writes. The installed-SDK suite additionally exercises real 2.120.0 builders, count/filter compatibility, delayed builder execution after A→B→A, silent account change, an A logical operation constructing an RPC after B signs in, marker stripping and exactly one mutation dispatch when acknowledgement is lost. Auth and final transport are fixtures; tests cannot call hosted endpoints.

## Separate owner decisions and release holds

No trusted identity registry, enrollment, activation, schema, policy, grant, sequence, default privilege, RPC body or public-content classification was changed. Source filters and client checks cannot substitute for server authorization. The owner must separately approve private identities and the public/private classification of each object. Exact hosted object/overload signatures, dependent views/sequences and RPC enforcement remain to be reviewed in the consolidated OL-3C server work. The client-supplied `p_user_id` argument is retained for compatibility; its server-side authorization must be proven before release.

No hosted access test or production mutation was performed. Existing application access therefore remains as deployed. The candidate branch disables Vercel Git deployment and its commits must carry `[CF-Pages-Skip]`; publishing this source is not deployment approval.
