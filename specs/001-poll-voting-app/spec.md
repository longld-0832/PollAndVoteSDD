# Feature Specification: Poll & Voting Application

**Feature Branch**: `001-poll-voting-app`  
**Created**: 2026-04-14  
**Status**: Draft  
**Input**: User description: "Ứng dụng poll và voting có thể mời người khác vote thông qua link, có deadline. Bao gồm trang login, sign-up bằng email, trang chủ hiển thị 2 tab (poll/vote đã tạo + poll/vote đã tham gia). Tạo, chỉnh sửa, xem kết quả thời gian thực. Mỗi người chỉ vote một lần."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Email Registration & Login (Priority: P1)

A new user visits the application and creates an account using their email address and a password. After registration, they can log in and access the home page. Returning users log in with existing credentials.

**Why this priority**: Authentication is the foundational layer — no other feature works without it. Every poll creator and voter needs an identity.

**Independent Test**: Can be fully tested by registering a new account and logging in; delivers access to the authenticated home page.

**Acceptance Scenarios**:

1. **Given** a visitor on the sign-up page, **When** they enter a valid email and password and submit, **Then** an account is created and they are redirected to the home page.
2. **Given** a visitor enters an email that is already registered, **When** they submit the sign-up form, **Then** they see an error message stating the email is already in use.
3. **Given** a registered user on the login page, **When** they enter correct credentials, **Then** they are authenticated and redirected to the home page.
4. **Given** a user enters incorrect credentials, **When** they submit the login form, **Then** they see an error message and remain on the login page.
5. **Given** a user is logged in, **When** they click "Log out", **Then** their session ends and they are redirected to the login page.

---

### User Story 2 - Create a Poll/Vote (Priority: P1)

A logged-in user wants to create a new poll (or vote). They navigate to the creation form, fill in a question, add multiple options/choices, set a deadline, and submit. The system generates a unique shareable link/code for inviting participants.

**Why this priority**: Creating polls is the core value proposition of the application — without it, there is nothing to vote on.

**Independent Test**: Can be tested by creating a poll with a question, 3 options, and a deadline; verifying the poll appears in "My Polls" tab and a shareable link is generated.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the home page "My Polls" tab, **When** they click "Create Poll", **Then** they are navigated to the poll creation form.
2. **Given** a user on the creation form, **When** they enter a question, at least 2 options, a future deadline, and submit, **Then** the poll is created and a unique shareable link/code is generated.
3. **Given** a user on the creation form, **When** they submit without a question or with fewer than 2 options, **Then** validation errors are displayed and the form is not submitted.
4. **Given** a user on the creation form, **When** they set a deadline in the past, **Then** a validation error is shown requiring a future date/time.
5. **Given** a poll is created successfully, **When** the user returns to the home page, **Then** the new poll appears at the top of the "My Polls" tab with its status and deadline.

---

### User Story 3 - Share & Invite Participants (Priority: P1)

A poll owner copies the generated link/code and shares it with others (via messaging, email, etc.). Recipients open the link to access the voting page.

**Why this priority**: Sharing is essential to the poll lifecycle — a poll without participants has no value.

**Independent Test**: Can be tested by copying a poll's share link, opening it in another browser session as a different user, and verifying the voting page loads correctly.

**Acceptance Scenarios**:

1. **Given** a created poll, **When** the owner views the poll detail, **Then** a shareable link and/or code is displayed with a copy button.
2. **Given** a valid share link, **When** a logged-in user opens it, **Then** they see the poll question, options, and a vote button.
3. **Given** a valid share link, **When** a non-logged-in user opens it, **Then** they are redirected to login/sign-up first, then returned to the voting page after authentication.
4. **Given** an invalid or expired share link, **When** a user opens it, **Then** they see a clear error message that the poll does not exist or has closed.

---

### User Story 4 - Cast a Vote (Priority: P1)

A participant opens a poll via the share link, reviews the question and options, selects their choice, and submits their vote. Each participant can only vote once per poll.

**Why this priority**: Voting is the core interaction — the fundamental action that gives polls their purpose.

**Independent Test**: Can be tested by accessing a poll as a participant, selecting an option, submitting, and verifying the vote is recorded and cannot be repeated.

**Acceptance Scenarios**:

1. **Given** a participant viewing an active poll, **When** they select an option and submit, **Then** their vote is recorded and they see a confirmation.
2. **Given** a participant who has already voted on this poll, **When** they try to vote again, **Then** they see a message that they have already voted and cannot submit another vote.
3. **Given** a poll whose deadline has passed, **When** a participant tries to vote, **Then** the vote is rejected with a message that the poll has closed.
4. **Given** a participant viewing a poll, **When** they do not select any option and try to submit, **Then** a validation message asks them to select an option.

---

### User Story 5 - Home Page: My Polls Tab (Priority: P2)

A logged-in user sees the home page with two tabs. The "My Polls" tab lists all polls/votes they have created, showing the question, deadline, and status (active/closed). They can create new polls, edit existing ones (if no one has participated yet), and click on a poll to view real-time results.

**Why this priority**: Managing one's own polls is essential for poll owners but depends on poll creation (P1) being done first.

**Independent Test**: Can be tested by creating multiple polls and verifying they appear in the list with correct statuses, edit buttons, and navigation to results.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the home page, **When** they view the "My Polls" tab, **Then** they see a list of all polls they created, each showing the question title, deadline, and status (active/closed).
2. **Given** a poll in the list with zero participants, **When** the owner clicks the "Edit" button, **Then** they are navigated to the edit form pre-filled with the poll's current data.
3. **Given** a poll in the list with one or more participants, **When** the owner views it, **Then** the "Edit" button is disabled or hidden with a tooltip explaining why.
4. **Given** a poll in the "My Polls" list, **When** the owner clicks on the poll item, **Then** they see the poll's results updating in real time.
5. **Given** the "My Polls" tab, **When** the user clicks "Create Poll" or "Create Vote", **Then** they are navigated to the corresponding creation form.

---

### User Story 6 - Home Page: Participated Tab (Priority: P2)

A logged-in user switches to the "Participated" tab on the home page to see all polls/votes they have been invited to and participated in. Each item shows its status (active/closed). Active (not yet deadline) polls are not clickable. Closed polls are clickable and show the final results.

**Why this priority**: Viewing participation history is important for the voter experience but depends on voting functionality being in place.

**Independent Test**: Can be tested by participating in several polls (some active, some closed) and verifying the tab displays correct statuses and clickability behavior.

**Acceptance Scenarios**:

1. **Given** a user who has voted on multiple polls, **When** they view the "Participated" tab, **Then** they see a list of all polls they voted on, each with a question title, deadline, and status indicator (active/closed).
2. **Given** an active poll (deadline not yet passed) in the "Participated" list, **When** the user tries to click on it, **Then** the item is not clickable (disabled), indicating the poll is still ongoing.
3. **Given** a closed poll (deadline has passed) in the "Participated" list, **When** the user clicks on it, **Then** they are navigated to the results page showing the final vote distribution.
4. **Given** a poll the user was invited to but has not yet voted on, **When** the deadline has not passed, **Then** the poll appears in the "Participated" tab as "Pending vote" with a link to cast their vote.

---

### User Story 7 - Edit Poll/Vote (Priority: P2)

A poll owner needs to correct a typo or adjust options in a poll that has not yet received any votes. They click "Edit" on the poll, make changes, and save.

**Why this priority**: Editing is a convenience feature for poll owners and only applies to polls without participation, thus secondary.

**Independent Test**: Can be tested by creating a poll, editing its question/options/deadline before anyone votes, and verifying the changes persist.

**Acceptance Scenarios**:

1. **Given** a poll with zero participants, **When** the owner clicks "Edit", **Then** the edit form loads with all current poll data (question, options, deadline).
2. **Given** the owner on the edit form, **When** they change the question, add/remove options, or update the deadline and save, **Then** the poll is updated and the share link remains the same.
3. **Given** a poll with at least one vote, **When** the owner tries to access the edit form, **Then** they are prevented from editing and see a message explaining that polls with votes cannot be modified.
4. **Given** the owner on the edit form, **When** they try to save with invalid data (empty question, fewer than 2 options, past deadline), **Then** validation errors are displayed.

---

### User Story 8 - Real-Time Results View (Priority: P3)

A poll owner (or a voter viewing a closed poll) opens the results page for a poll. The results display the vote distribution per option, updating in real time as new votes come in (for the owner view of active polls).

**Why this priority**: Real-time updates enhance user experience but the poll system is functional without them (polling/refresh as fallback).

**Independent Test**: Can be tested by opening the results page for an active poll and having another user vote, then verifying the results update without page refresh.

**Acceptance Scenarios**:

1. **Given** a poll owner viewing results of an active poll, **When** a new vote is cast by a participant, **Then** the results update on the owner's screen within 3 seconds without a page refresh.
2. **Given** a voter viewing results of a closed poll, **When** they open the results page, **Then** they see the final vote distribution with counts and/or percentages per option.
3. **Given** a poll owner who has configured results as "hidden until closed", **When** a voter accesses the poll before the deadline, **Then** they cannot see intermediate results.
4. **Given** a user loses their connection while viewing results, **When** the connection is restored, **Then** the results view automatically updates to the latest state.

---

### Edge Cases

- What happens when a poll deadline passes while a user is in the middle of voting? → The vote submission is rejected with a "Poll has closed" message.
- What happens when two users submit votes at the exact same time? → Both votes are processed atomically; the unique constraint ensures no duplicate.
- What if a poll owner deletes their account? → Polls remain accessible to participants who have the link; poll is marked as "owner inactive".
- What if a user accesses a share link for a poll they created themselves? → They are redirected to the owner results view instead of the voting view.
- What if the user tries to create a poll with more than 20 options? → A validation limit is enforced (maximum 20 options per poll).
- What if the deadline is set to less than 5 minutes from now? → The system accepts it but warns the user that the poll will close very soon.

## Requirements *(mandatory)*

### Functional Requirements

#### Authentication

- **FR-001**: System MUST allow users to register with a valid email address and password.
- **FR-002**: System MUST send an email verification upon registration (account is usable immediately but marked as unverified).
- **FR-003**: System MUST allow registered users to log in with email and password.
- **FR-004**: System MUST maintain user sessions and provide a logout mechanism.
- **FR-005**: System MUST enforce password requirements (minimum 8 characters, at least one letter and one number).

#### Poll/Vote Creation

- **FR-006**: Authenticated users MUST be able to create a poll/vote with a question (text), at least 2 options, and a deadline (future date/time).
- **FR-007**: System MUST generate a unique, hard-to-guess share link/code for each created poll.
- **FR-008**: System MUST limit the number of options per poll to a maximum of 20.
- **FR-009**: System MUST validate that the deadline is in the future at the time of creation.

#### Poll/Vote Editing

- **FR-010**: Poll owners MUST be able to edit a poll's question, options, and deadline only when zero votes have been cast.
- **FR-011**: System MUST prevent editing of a poll once at least one vote has been recorded.
- **FR-012**: Editing a poll MUST NOT change its share link/code.

#### Voting

- **FR-013**: Users who open a valid share link MUST be able to view the poll question and options.
- **FR-014**: Authenticated users MUST be able to cast exactly one vote per poll.
- **FR-015**: System MUST reject duplicate votes from the same user for the same poll with a clear error message.
- **FR-016**: System MUST reject votes submitted after the poll deadline.
- **FR-017**: System MUST enforce the one-vote-per-user constraint so that duplicate votes are impossible, even under concurrent submissions.

#### Home Page & Navigation

- **FR-018**: The home page MUST display two tabs: "My Polls" (polls the user created) and "Participated" (polls the user has voted on or been invited to).
- **FR-019**: The "My Polls" tab MUST show each poll's question, deadline, status (active/closed), and participant count.
- **FR-020**: The "My Polls" tab MUST provide "Create Poll" and "Create Vote" action buttons.
- **FR-021**: The "Participated" tab MUST show each poll's question, deadline, and status (active/closed).
- **FR-022**: Active polls in the "Participated" tab MUST be non-clickable (disabled).
- **FR-023**: Closed polls in the "Participated" tab MUST be clickable to view final results.

#### Results

- **FR-024**: Poll owners MUST see real-time updated results for their active polls.
- **FR-025**: Voters MUST be able to view final results of closed polls they participated in.
- **FR-026**: Real-time result updates MUST appear automatically on the viewer's screen without requiring a manual page refresh.
- **FR-027**: Poll owners MUST be able to configure result visibility: live (visible during voting) or hidden (revealed only after deadline).

#### Deadline Enforcement

- **FR-028**: System MUST enforce deadlines server-side; client-side countdown is informational only.
- **FR-029**: System MUST automatically transition poll status from "active" to "closed" when the deadline passes.

### Key Entities

- **User**: Represents a registered account. Key attributes: email, password hash, display name, email verified status, created date.
- **Poll**: Represents a poll/vote created by a user. Key attributes: question text, deadline, status (active/closed), result visibility setting, share code, owner (User), created date.
- **Option**: Represents a selectable choice within a poll. Key attributes: option text, display order, parent poll.
- **Vote**: Represents a single vote cast by a user on a poll. Key attributes: voter (User), poll, selected option, voted timestamp. Unique constraint on voter + poll.
- **Invitation**: Represents a share link/code for a poll. Key attributes: poll, share code/token, created date, is active.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete registration and log in within 1 minute.
- **SC-002**: Users can create a poll with a question, 4 options, and a deadline in under 2 minutes.
- **SC-003**: A participant can open a share link, view the poll, and submit a vote in under 30 seconds.
- **SC-004**: Real-time result updates appear on the owner's screen within 3 seconds of a vote being cast.
- **SC-005**: System supports at least 500 concurrent voters on a single poll without noticeable degradation.
- **SC-006**: 95% of users successfully complete their first poll creation on the first attempt (usability target).
- **SC-007**: Zero duplicate votes are recorded across all polls (data integrity).
- **SC-008**: 100% of votes submitted after a deadline are rejected (deadline enforcement accuracy).

## Technical Constraints

- **Language**: TypeScript (strict mode) for both frontend and backend code.
- **Framework**: Next.js (App Router) — serves as both the frontend framework and the backend API layer (Route Handlers / Server Actions).
- **Database & Auth**: Supabase — provides PostgreSQL database, built-in authentication (email/password), real-time subscriptions, and Row Level Security (RLS).
- **Deployment**: The application MUST be deployable to either Cloudflare Workers or Vercel. Architecture decisions MUST remain compatible with both platforms (e.g., no Node.js-only APIs that are unsupported on edge runtimes).
- **Real-Time**: Supabase Realtime (Postgres Changes) for live result updates — no additional WebSocket infrastructure needed.
- **Development Tooling**: At least one MCP Server MUST be configured and used during development. Context7 MCP Server is the primary choice for fetching up-to-date library documentation (Next.js, Supabase SDK, etc.) during implementation.

## Assumptions

- Users have a modern web browser with JavaScript enabled and stable internet connectivity.
- Email delivery for verification uses Supabase's built-in email service (or a configured SMTP provider) — email deliverability tuning is outside the scope of this feature.
- Mobile-responsive design is expected, but native mobile apps are out of scope for v1.
- "Poll" and "Vote" are treated as synonymous in this application; both refer to the same entity type (a question with multiple options and a deadline).
- OAuth/SSO login is out of scope for v1; only email/password authentication via Supabase Auth is supported.
- Poll results are always visible to the poll owner; the visibility configuration applies only to participants.
- There is no admin panel or moderation system in v1 — users self-manage their own polls.
- Maximum poll options capped at 20 for usability; maximum active polls per user is not currently limited.
- Supabase free tier is sufficient for development and initial deployment; scaling considerations are deferred.
- Edge runtime compatibility (Cloudflare Workers) constrains the use of Node.js-specific APIs — only Web Standard APIs and edge-compatible libraries are permitted.
