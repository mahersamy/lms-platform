# Multi-Tenancy & Academy Management

**Project:** LearnHub LMS Platform  
**Status:** First deliverable accepted with documented v1 defaults; open items marked explicitly  
**Target path:** `docs/architecture/multi-tenancy-and-academy-management.md`

---

## 1. Purpose

Establish LearnHub's initial multi-tenancy boundary through the **Academy Management** business feature (`libs/features/academy`).

LearnHub uses a **shared application + shared PostgreSQL database + shared schema** model with logical tenant isolation via `academy_id`. An **Academy** is the tenant boundary for future academy-owned features (`Courses`, `Categories`, `Enrollments`, `Assessments`, settings, and academy memberships). Global user identity remains exclusively in `Identity` (`libs/features/identity`).

---

## 2. Phase 0 Adaptations to Existing Repository Architecture

Repository inspection identified the following architectural adaptations applied cleanly without changing `Identity` internals:

1. **Documentation location (`docs/architecture/`):** Placed in `docs/architecture/` (consistent with existing `overview.md`, `boundaries.md`, and `adr/`) rather than creating a separate `docs/arch/` directory.
2. **Nx boundary & cross-feature `User` reference (`ADR 0001` & `ADR 0002`):**
   - `eslint.config.mjs` strictly forbids `type:feature` (`scope:academy`) from importing another `type:feature` (`scope:identity`).
   - `ADR 0002` specifies **IDs only** across feature boundaries and forbids cross-feature Drizzle table imports/joins.
   - Therefore:
     - `academy_memberships.user_id` stores the global `users.id` UUID without importing `usersTable` across features into Drizzle schemas.
     - User eligibility verification uses a framework-free contract (`UserEligibilityReader` / `USER_ELIGIBILITY_READER`) defined in `@lms/shared-kernel`, implemented in `@lms/identity` (`IdentityUserEligibilityReader`), and bridged globally in `apps/api` (`UserEligibilityBridgeModule`).
3. **Persistence conventions:**
   - Primary keys: `uuid('id').primaryKey().defaultRandom()` (`string | null` before persistence via `@lms/infra-database` `BaseRepository`).
   - Timestamps: `timestamp(..., { withTimezone: true }).notNull().defaultNow()` with `.$onUpdate(() => new Date())` on `updated_at`.
   - Status/role columns: `varchar(..., { length: 50 }).$type<...>()` constrained cleanly in PostgreSQL and domain entities.
4. **Transactions & Auth:**
   - Atomic Academy + initial Owner Membership persistence uses `TRANSACTION_MANAGER` (`TransactionManager.runInTransaction`) from `@lms/shared-transaction` (`AsyncLocalStorage` in `@lms/infra-database`).
   - HTTP authentication uses `JwtAuthGuard` and `@CurrentUser()` (`AuthenticatedPrincipal`) from `@lms/infra-http` and `@lms/shared-kernel`.

---

## 3. Documented v1 Policy Defaults (Phase 1)

Until future product phases or ADRs override them, the following defaults apply:

| Policy Area | v1 Default | State |
|---|---|---|
| Tenant locator | Academy URL `:slug` (`/api/v1/academies/:slug/...`) | Proposed default |
| Slug mutability | Immutable after creation (normalized lowercase `[a-z0-9-]`, `3..63` chars) | v1 default |
| Membership ownership | Owned by `academy` feature (`academy_memberships` table) | Proposed default |
| Academy statuses | `PENDING`, `ACTIVE`, `SUSPENDED`, `ARCHIVED` | Proposed default |
| Self-service initial status | Starts as `PENDING` (hybrid activation conditions deferred to lifecycle phase) | Open policy default |
| Global user eligibility for creation | Rejects `SUSPENDED` / `DEACTIVATED` (and missing users); currently permits `ACTIVE` & `PENDING_VERIFICATION` until email verification delivery is implemented in Identity | Temporary v1 assumption |
| Membership statuses | `INVITED`, `ACTIVE`, `SUSPENDED`, `REVOKED` | Proposed default |
| Academy roles | `OWNER`, `ADMIN`, `INSTRUCTOR`, `STUDENT` | Proposed default |
| Owner source of truth | Active `academy_memberships` row with `role = 'OWNER'` and `status = 'ACTIVE'`, enforced by partial unique index `academy_one_active_owner` | Recommended |
| PostgreSQL RLS | Deferred; logical application/repository isolation in v1 | Deferred |

---

## 4. Academy Domain & Status Transition Matrix

### Academy Status Transitions (`Academy` Aggregate Root)

| From | Allowed Targets |
|---|---|
| `PENDING` | `ACTIVE`, `SUSPENDED` |
| `ACTIVE` | `SUSPENDED`, `ARCHIVED` |
| `SUSPENDED` | `ACTIVE`, `ARCHIVED` |
| `ARCHIVED` | *(terminal — no transitions)* |

All status transitions are enforced through explicit domain methods (`activate()`, `suspend()`, `archive()`).

### Ownership Invariant

- An Academy has at most one active `OWNER` membership, enforced in PostgreSQL via:
  ```sql
  CREATE UNIQUE INDEX academy_one_active_owner
  ON academy_memberships (academy_id)
  WHERE role = 'OWNER' AND status = 'ACTIVE';
  ```
- Duplicate memberships for the same `(academy_id, user_id)` pair are prevented via `UNIQUE (academy_id, user_id)`.
- Self-service Academy creation creates `Academy` (`PENDING`) and the creator's `AcademyMembership` (`OWNER`, `ACTIVE`, `joinedAt = now`) atomically within one `TransactionManager.runInTransaction()` boundary.

---

## 5. Multi-Tenant Request & Persistence Security Rules

1. Client-supplied Academy slugs/IDs are untrusted locators; they never grant access.
2. Normal tenant-scoped endpoints must validate:
   - Authenticated global `User` (not `SUSPENDED` or `DEACTIVATED`).
   - Target `Academy` exists and is `ACTIVE`.
   - `AcademyMembership` for `(academy_id, user_id)` is `ACTIVE`.
   - Required Academy role/permission authorizes the action.
3. Every tenant-owned query, update, and delete must scope by the trusted resolved `academy_id`.
4. Tenant IDs on writes come from the trusted context, never from client request bodies.

---

## 6. First Vertical Slice (Implemented Scope)

- Nx feature library `libs/features/academy` (`type:feature`, `scope:academy`) + `@lms/academy` path alias and ESLint module boundary rule.
- Domain models: `Academy`, `AcademySlug`, `AcademyStatus`, `AcademyMembership`, `AcademyRole`, `MembershipStatus`, domain errors.
- Persistence: `academies` and `academy_memberships` Drizzle schemas, repository ports & adapters, Drizzle SQL migration.
- Application: `CreateAcademyUseCase` (atomic Academy + active `OWNER` membership creation, global user eligibility check via `USER_ELIGIBILITY_READER`, slug conflict handling).
- Presentation: `POST /api/v1/academies` protected by `JwtAuthGuard` with Swagger documentation and validated request/response DTOs.
- Downstream slices (profile updates, lifecycle endpoints, invitations, ownership transfer, tenant resolution guard, Courses integration) follow in subsequent phases.
