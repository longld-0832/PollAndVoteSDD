# API Contracts: Poll & Voting Application

**Feature**: `001-poll-voting-app`  
**Date**: 2026-04-14  
**Base URL**: `/api`  
**Auth**: All endpoints require Supabase Auth session (cookie-based) unless marked as public.

## Common Response Format

### Success Response
```json
{
  "data": { ... },
  "error": null
}
```

### Error Response
```json
{
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error message",
    "details": { ... }
  }
}
```

### Common Error Codes
| Code | HTTP Status | Description |
|------|-------------|-------------|
| UNAUTHORIZED | 401 | Missing or invalid session |
| FORBIDDEN | 403 | User does not have permission |
| NOT_FOUND | 404 | Resource does not exist |
| VALIDATION_ERROR | 422 | Input validation failed |
| CONFLICT | 409 | Duplicate vote or constraint violation |
| POLL_CLOSED | 410 | Poll deadline has passed |
| RATE_LIMITED | 429 | Too many requests |

---

## Auth Endpoints

### POST /api/auth/callback

**Purpose**: Handle Supabase Auth email verification callback.  
**Auth**: Public  
**Method**: GET (redirected from email link)

**Query Parameters**:
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| code | string | Yes | Auth exchange code from email link |

**Response**: Redirect to `/` on success, redirect to `/login?error=...` on failure.

---

## Poll Endpoints

### GET /api/polls

**Purpose**: List polls created by the authenticated user (My Polls tab).  
**Auth**: Required

**Query Parameters**:
| Param | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| status | string | No | all | Filter by status: `active`, `closed`, `all` |
| page | number | No | 1 | Page number (1-based) |
| limit | number | No | 20 | Items per page (max 50) |

**Success Response** (200):
```json
{
  "data": {
    "polls": [
      {
        "id": "uuid",
        "question": "What's for lunch?",
        "deadline": "2026-04-15T12:00:00Z",
        "status": "active",
        "visibility": "live",
        "share_code": "abc123",
        "vote_count": 5,
        "option_count": 3,
        "created_at": "2026-04-14T10:00:00Z"
      }
    ],
    "total": 42,
    "page": 1,
    "limit": 20
  },
  "error": null
}
```

---

### POST /api/polls

**Purpose**: Create a new poll.  
**Auth**: Required

**Request Body**:
```json
{
  "question": "What's for lunch?",
  "deadline": "2026-04-15T12:00:00Z",
  "visibility": "live",
  "options": [
    { "text": "Pizza", "display_order": 1 },
    { "text": "Sushi", "display_order": 2 },
    { "text": "Tacos", "display_order": 3 }
  ]
}
```

**Validation**:
| Field | Rules |
|-------|-------|
| question | Required, 1-500 characters |
| deadline | Required, must be in the future |
| visibility | Optional, `live` (default) or `hidden` |
| options | Required, array of 2-20 items |
| options[].text | Required, 1-200 characters |
| options[].display_order | Required, positive integer, unique within poll |

**Success Response** (201):
```json
{
  "data": {
    "id": "uuid",
    "question": "What's for lunch?",
    "deadline": "2026-04-15T12:00:00Z",
    "status": "active",
    "visibility": "live",
    "share_code": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "share_url": "https://example.com/polls/invite/a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "options": [
      { "id": "uuid", "text": "Pizza", "display_order": 1 },
      { "id": "uuid", "text": "Sushi", "display_order": 2 },
      { "id": "uuid", "text": "Tacos", "display_order": 3 }
    ],
    "created_at": "2026-04-14T10:00:00Z"
  },
  "error": null
}
```

**Error Responses**: 401 UNAUTHORIZED, 422 VALIDATION_ERROR

---

### GET /api/polls/[id]

**Purpose**: Get poll details with options and vote counts.  
**Auth**: Required (owner sees all; participant sees based on visibility config)

**Success Response** (200):
```json
{
  "data": {
    "id": "uuid",
    "question": "What's for lunch?",
    "deadline": "2026-04-15T12:00:00Z",
    "status": "active",
    "visibility": "live",
    "share_code": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "owner_id": "uuid",
    "is_owner": true,
    "can_edit": true,
    "user_vote": null,
    "options": [
      { "id": "uuid", "text": "Pizza", "display_order": 1, "vote_count": 3 },
      { "id": "uuid", "text": "Sushi", "display_order": 2, "vote_count": 2 },
      { "id": "uuid", "text": "Tacos", "display_order": 3, "vote_count": 0 }
    ],
    "total_votes": 5,
    "created_at": "2026-04-14T10:00:00Z"
  },
  "error": null
}
```

**Notes**:
- `can_edit` is `true` only if `is_owner && total_votes === 0`
- `vote_count` per option is included only if: (a) user is owner, OR (b) visibility is `live`, OR (c) status is `closed`
- `user_vote` contains the option_id if the current user has already voted, `null` otherwise

**Error Responses**: 401 UNAUTHORIZED, 404 NOT_FOUND

---

### PUT /api/polls/[id]

**Purpose**: Update a poll (question, options, deadline). Only allowed when no votes have been cast.  
**Auth**: Required (owner only)

**Request Body**: Same schema as POST /api/polls

**Success Response** (200): Same schema as GET /api/polls/[id]

**Error Responses**: 401 UNAUTHORIZED, 403 FORBIDDEN (not owner), 409 CONFLICT (has votes), 422 VALIDATION_ERROR

---

### GET /api/polls/invite/[code]

**Purpose**: Resolve a share code to a poll ID. Used by the share link flow.  
**Auth**: Required (redirects to login if not authenticated)

**Success Response** (200):
```json
{
  "data": {
    "poll_id": "uuid",
    "question": "What's for lunch?",
    "status": "active",
    "deadline": "2026-04-15T12:00:00Z"
  },
  "error": null
}
```

**Error Responses**: 401 UNAUTHORIZED, 404 NOT_FOUND (invalid code), 410 POLL_CLOSED

---

## Vote Endpoints

### POST /api/polls/[id]/vote

**Purpose**: Cast a vote on a poll.  
**Auth**: Required

**Request Body**:
```json
{
  "option_id": "uuid"
}
```

**Validation**:
| Field | Rules |
|-------|-------|
| option_id | Required, must be a valid option belonging to this poll |

**Success Response** (201):
```json
{
  "data": {
    "vote_id": "uuid",
    "poll_id": "uuid",
    "option_id": "uuid",
    "created_at": "2026-04-14T11:30:00Z"
  },
  "error": null
}
```

**Error Responses**:
- 401 UNAUTHORIZED
- 404 NOT_FOUND (poll or option not found)
- 409 CONFLICT (already voted — `{ "code": "ALREADY_VOTED", "message": "You have already voted on this poll" }`)
- 410 POLL_CLOSED (deadline passed)
- 422 VALIDATION_ERROR (option doesn't belong to poll)

---

## Participated Endpoints

### GET /api/polls/participated

**Purpose**: List polls the authenticated user has voted on (Participated tab).  
**Auth**: Required

**Query Parameters**:
| Param | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| status | string | No | all | Filter: `active`, `closed`, `all` |
| page | number | No | 1 | Page number |
| limit | number | No | 20 | Items per page (max 50) |

**Success Response** (200):
```json
{
  "data": {
    "polls": [
      {
        "id": "uuid",
        "question": "What's for lunch?",
        "deadline": "2026-04-15T12:00:00Z",
        "status": "closed",
        "user_vote": {
          "option_id": "uuid",
          "option_text": "Pizza",
          "voted_at": "2026-04-14T11:30:00Z"
        }
      }
    ],
    "total": 10,
    "page": 1,
    "limit": 20
  },
  "error": null
}
```

---

## Realtime Contract (Supabase Realtime — not REST)

### Channel: `poll-{poll_id}`

**Event**: `postgres_changes` (INSERT on `votes` table, filtered by `poll_id`)

**Payload**:
```json
{
  "eventType": "INSERT",
  "new": {
    "id": "uuid",
    "poll_id": "uuid",
    "option_id": "uuid",
    "voter_id": "uuid",
    "created_at": "2026-04-14T11:30:00Z"
  },
  "old": {}
}
```

**Client behavior**:
1. On receiving INSERT event, increment the local vote count for the matching `option_id`.
2. No need to re-fetch full poll data — incremental update only.
3. On channel disconnect + reconnect, fetch full poll data via GET /api/polls/[id] to sync state.
