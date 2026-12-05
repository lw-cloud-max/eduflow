# EduFlow — Initial School and Campus Security Test Record

**Project:** EduFlow  
**Environment:** Supabase development project (`eduflow-dev`)  
**Recorded:** 5 December 2026  
**Migration under test:** `supabase/migrations/20261201001100_create_school_and_campus_rls_policies.sql`  
**Migration status:** Applied in Supabase and pushed to the `main` branch on GitHub.

> **Important testing note:** These checks used simulated authenticated database sessions in the Supabase SQL Editor (`SET LOCAL ROLE authenticated` and a simulated `request.jwt.claim.sub`). They are useful database-policy checks, but they are not a substitute for end-to-end tests using real Supabase login sessions and API requests. Do not treat the system as production-ready based on this record alone.

## 1. Synthetic test fixtures

Only synthetic development records were used.

| Fixture | Identifier | Purpose |
|---|---|---|
| Test Academy | `c80956cb-cc57-449b-ac2f-a549314061f6` | Tenant for User A |
| Demo College | `df2639af-3c0d-4650-87cb-50af8b5a6895` | Tenant for User B |
| User A | `8c6f4a7c-c66b-4c32-9ef2-e88985209909` | Active member / School Owner in Test Academy |
| User B | `7791c2f5-3dd1-4ccf-976c-685795f0fb66` | Active member / School Owner in Demo College |

Both schools automatically received a Main Campus and their default roles through database triggers.

## 2. Results

| # | Test | Expected outcome | Observed outcome | Result |
|---:|---|---|---|---|
| 1 | User A reads schools and campuses | Only Test Academy and its campus are visible | `visible_schools = 1`, `school_names = Test Academy`, `visible_campuses = 1`; campus query returned `Main Campus` | PASS |
| 2 | User B reads schools and campuses | Only Demo College and its campus are visible | `visible_schools = 1`, `school_names = Demo College`, `visible_campuses = 1` | PASS |
| 3 | User A updates school names across both tenants | Only the Test Academy row is updated/returned | Returned only Test Academy, with temporary name `Test Academy (RLS Test)` | PASS |
| 4 | User A updates protected school `status` | Database rejects the update | PostgreSQL returned error `42501: permission denied for table schools` | PASS — expected denial |
| 5 | User A creates a campus in Test Academy | Insert is allowed | Returned a `Test Branch` row linked to Test Academy | PASS |
| 6 | User A creates a campus in Demo College | RLS rejects the insert | PostgreSQL returned `new row violates row-level security policy for table "campuses"` | PASS — expected denial |
| 7 | User A changes a campus `school_id` | Database rejects the update | PostgreSQL returned error `42501: permission denied for table campuses` | PASS — expected denial |
| 8 | User A changes campus `is_main` | Database rejects the update | PostgreSQL returned error `42501: permission denied for table campuses` | PASS — expected denial |

### Transaction handling

The successful update and insert tests were run inside transactions followed by `ROLLBACK`, so their temporary changes were not committed. The protected-field and cross-tenant attempts were rejected by PostgreSQL.

## 3. Privilege review

The `information_schema.column_privileges` inspection for the `authenticated` role showed:

- `schools`: SELECT on all columns; UPDATE only on `name`, `slug`, `country_code`, `timezone`, and `currency`.
- `campuses`: SELECT on all columns; INSERT only on `school_id`, `name`, `slug`, `timezone`, `address`, and `status`; UPDATE only on `name`, `slug`, `timezone`, `address`, and `status`.
- No ordinary DELETE privilege was shown.
- `REFERENCES` entries were also present. This is a database foreign-key privilege and is not itself permission to read, insert, update, or delete rows.

**Security caution:** Do not apply PostgreSQL's suggested broad grants such as `GRANT UPDATE ON public.schools TO authenticated` or `GRANT UPDATE ON public.campuses TO authenticated`. Those would defeat the intended column-level restrictions.

## 4. Scope and limitations

These results provide initial evidence that the school and campus RLS policies and column-level grants behave as intended for the two synthetic tenants.

The following have **not** yet been established by these tests:

- End-to-end isolation through actual Supabase Auth login sessions and REST/API requests.
- Security policies for profiles, memberships, roles, membership-role assignments, role permissions, and invitations.
- Complete protection against privileged server-side code or misuse of the Supabase service-role key.
- Production readiness, performance, or a complete security audit.

## 5. Recommended next steps

1. Review privileges and RLS policies for `profiles`, `school_memberships`, `roles`, `membership_roles`, `role_permissions`, and `school_invitations`.
2. Design and test safe workflows for invitations, membership changes, and role assignment.
3. Add repeatable automated tests for tenant isolation and protected fields.
4. Test with real authenticated Supabase sessions through the application/API.
5. Keep using synthetic data until the full authorization model and privacy safeguards have been reviewed.

---

**Record status:** Initial school/campus checks documented. Continue the security review before onboarding real school or student data.

## 6. Identity-table privilege hardening — Migration 012

Migration:
20261205001200_restrict_identity_table_privileges.sql

The migration revokes TRUNCATE and TRIGGER privileges from PUBLIC,
anon, authenticated, and service_role on:

- profiles
- school_memberships
- roles
- membership_roles
- role_permissions
- school_invitations

### Verification

Effective privilege checks confirmed:

- TRUNCATE: false for anon, authenticated, and service_role.
- TRIGGER: false for anon, authenticated, and service_role.

All six tables were checked against all three database roles.

The migration was applied successfully in Supabase.

Note: This verification concerns TRUNCATE and TRIGGER privileges.
It does not establish that service_role has no other database access
or bypass capabilities. Further privilege and authorization reviews
are still required.

## Migration 013 — User Profile Security

Migration:
`20261205001300_secure_user_profiles.sql`

### Implemented protections

- Authenticated users can SELECT only their own profiles.
- Authenticated users can UPDATE only full_name and avatar_url.
- Users cannot directly modify user_id, created_at, or updated_at.
- Users cannot INSERT or DELETE profiles directly.
- A database trigger automatically updates updated_at.
- Direct execution of set_profile_updated_at() is restricted to postgres.

### Security test results

| Test | Result |
|---|---|
| User A reads own profile | PASS |
| User A cannot read User B profile | PASS |
| User A updates own profile | PASS |
| User A cannot update User B profile | PASS |
| User A cannot update user_id | PASS |
| User A cannot update updated_at directly | PASS |
| Authenticated users cannot INSERT profiles | PASS |
| Authenticated users cannot DELETE profiles | PASS |
| Timestamp trigger configuration | PASS |
| Function execution privileges | PASS |

### Test accounts

- User A: Synthetic development account.
- User B: Synthetic development account.

### Test methodology

Tests used simulated authenticated PostgreSQL sessions with
SET LOCAL ROLE authenticated and simulated JWT subject claims.

Changes were executed inside transactions and rolled back.

The DELETE protection was verified using has_table_privilege()
rather than executing a DELETE statement.

These tests verify database-level protections. Real Supabase
Auth and API integration tests remain outstanding.

### Status

Migration 013 passed the initial database-level security checks.
