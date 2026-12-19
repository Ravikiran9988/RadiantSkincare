# Database Schema Reference

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

Exact field-by-field reference of every Mongoose model in `Backend/models/`.

## 1. `User1` (`Backend/models/User1.js`, collection: `user1s`, `timestamps: true`)

| Field | Type | Constraints / Options | Notes |
|---|---|---|---|
| `username` | `String` | `required`, `trim` | No max length constraint |
| `email` | `String` | `required`, `unique`, `lowercase`, `trim` | Auto-creates unique index |
| `password` | `String` | `required`, `select: false` | bcrypt hash (cost 10) |
| `otp` | `String` | `default: null` | **Unused legacy field** (not `select: false`) |
| `isVerified` | `Boolean` | `default: false` | Must be `true` to log in |
| `analysisHistory` | `[analysisEntrySchema]` | embedded array | See below |
| `routineChecklist` | `[routineStepSchema]` | embedded array | See below |
| `createdAt` / `updatedAt` | `Date` | Mongoose timestamps | Auto-managed |

**`analysisEntrySchema`:**
- `skinType`: `String`, `trim`, `default: ''`
- `skinIssues`: `String`, `trim`, `default: ''`
- `result`: `String`, `trim`, `default: ''`
- `confidence`: `Number`, `min: 0`, `max: 100`, `default: null` *(Watch `Number(null) === 0` bug in `dashboardRoutes.js:140`!)*
- `source`: `String`, `trim`, `default: 'ai'`
- `date`: `Date`, `default: Date.now`

**`routineStepSchema`:**
- `step`: `String`, `trim`, `required`
- `done`: `Boolean`, `default: false`
- `timeOfDay`: `String`, `enum: ['AM', 'PM', 'AM | PM']`, `default: 'AM | PM'`
- `productId`: `String`, `trim`, `default: null`
- `productName`: `String`, `trim`, `default: null`

## 2. `Otp` (`Backend/models/otp.js`, collection: `otps`, no timestamps)

| Field | Type | Constraints / Options | Notes |
|---|---|---|---|
| `email` | `String` | `required`, `lowercase`, `trim` | Missing explicit index |
| `otp` | `String` | `required` | Stores bcrypt hash (cost 10) |
| `attempts` | `Number` | `default: 0` | Max 5 enforced in route (currently non-atomic) |
| `createdAt` | `Date` | `default: Date.now`, `expires: 300` | MongoDB TTL index (auto-deletes after 5 min) |

## 3. `Routine` (`Backend/models/Routine.js`, collection: `routines`, no timestamps)

| Field | Type | Constraints / Options | Notes |
|---|---|---|---|
| `userId` | `ObjectId` | `ref: 'User1'` | **Missing `unique: true` & `required: true`** |
| `steps` | `[routineStepSchema]` | `stepName: String`, `product: String`, `timeOfDay: enum['morning','evening']` | Unused by Frontend; overlaps `User1.routineChecklist` |

## 4. `UserSubmission` (`Backend/models/submission.js`, collection: `usersubmissions`, no timestamps)

| Field | Type | Constraints / Options | Notes |
|---|---|---|---|
| `userId` | `ObjectId` | `ref: 'User1'` | Not marked `required` |
| `skinType` | `String` | `required` | — |
| `skinIssues` | `String` | `required` | — |
| `imagePath` | `String` | `default: ''` | Filename only inside `Backend/uploads/` (no retrieval route) |
| `Disease` | `String` | optional | Legacy capitalized key name (non-medical recommendation string) |
| `createdAt` | `Date` | `default: Date.now` | — |

## 5. `DashboardData` (`Backend/models/DashboardData.js`, collection: `dashboarddatas`, `DEPRECATED`/unused)

| Field | Type | Constraints / Options | Notes |
|---|---|---|---|
| `userId` | `ObjectId` | `ref: 'User1'`, `required`, `unique` | Never imported anywhere in `Backend/` |
| `routineChecklist` | `[{ task: String, checked: Boolean }]` | — | Incompatible field names vs `User1.routineChecklist` |
