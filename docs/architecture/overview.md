# Architecture Overview

This document describes the top-level structure of the LMS Platform backend.

## Style

**Modular Monolith** using Clean Architecture layers within each feature lib.  
Stack: Nx 24 · NestJS 11 · pnpm · Drizzle ORM · PostgreSQL 18 · Redis 7 · TypeScript 6.

## Bounded Contexts (feature libs)

| Lib | Alias | Status |
|-----|-------|--------|
| `identity` | `@lms/identity` | Active (Avatar upload & management) |
| `courses` | `@lms/courses` | Deferred |
| `enrollments` | `@lms/enrollments` | Deferred |
| `assessments` | `@lms/assessments` | Deferred |
| `billing` | `@lms/billing` | Deferred |

## Shared Contract Libs

| Lib | Alias | Purpose |
|-----|-------|---------|
| `kernel` | `@lms/shared-kernel` | Base domain/repository primitives |
| `cache` | `@lms/shared-cache` | CacheStore port and tokens |
| `storage` | `@lms/shared-storage` | FileStorage port, tokens, and in-memory test double |

## Infrastructure Libs

| Lib | Alias | Level |
|-----|-------|-------|
| `config` | `@lms/infra-config` | base |
| `logger` | `@lms/infra-logger` | base |
| `http` | `@lms/infra-http` | base |
| `database` | `@lms/infra-database` | service |
| `redis` | `@lms/infra-redis` | service |
| `crypto` | `@lms/infra-crypto` | service |
| `cloudinary-storage` | `@lms/infra-cloudinary-storage` | service |

## Decision Records

See `adr/` for individual decisions:
- `0001-nx-tag-schema.md`
- `0002-cross-feature-communication.md`
- `0003-schema-ownership.md`
- `0004-file-storage-port-and-adapter.md`
