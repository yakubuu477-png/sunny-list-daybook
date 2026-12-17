# Listwise

A to-do list web application built for the ATF AI Challenge Cohort 2 Warmup Exercise. Each person signs in to their own account, keeps their own lists, and ticks tasks off inside them.

**Live app**: https://sunny-list-daybook.lovable.app

## Tech stack

- **Frontend**: React 19 and TypeScript, on TanStack Start (file-based routing) with TanStack Query for data loading.
- **Styling**: Tailwind CSS v4 with shadcn/ui components.
- **Backend**: Lovable Cloud. It provides the managed PostgreSQL database and the authentication service for this app. The app is **not** connected to an external Supabase project.
- **Data access**: the browser talks to Lovable Cloud through the `@supabase/supabase-js` client library (Lovable Cloud exposes a Supabase-compatible API). There is no custom server API, no database functions and no admin client in the app.
- **Security**: PostgreSQL Row Level Security (RLS) is the only access control for lists and tasks.
- **Validation**: zod, mirrored by database CHECK constraints.

## Features

### 1. Authentication

- Registration with email and password (password of at least 8 characters).
- Login and logout.
- Persistent sessions: a signed-in user stays signed in after refreshing the page.
- Protected routes: every page under `/lists` requires an account.
- Signed-out visitors who open `/lists` or a list URL are redirected to the login page (`/auth`).
- Validation and error messages for empty fields, malformed email addresses, short passwords on registration and wrong credentials.

### 2. List management

- Create a list with a name (1–100 characters).
- Rename an existing list.
- Delete a list, after a confirmation dialog. Deleting a list also deletes its tasks.
- Only the lists belonging to the signed-in user are shown.

### 3. Task management

- Add tasks to a list (1–500 characters).
- Edit a task's description.
- Mark a task as completed or incomplete.
- Completed tasks are shown with a strikethrough.
- Delete a task. Tasks are deleted on a single click, without a confirmation dialog.
- Each list shows its number of incomplete tasks.

### 4. Design

- Responsive layout for mobile and desktop.
- Loading, empty, success and error states.
- Labelled form fields and accessible buttons and dialogs.

## Persistent storage

All lists and tasks are stored in the Lovable Cloud PostgreSQL database. The browser's local storage holds only the sign-in session, never list or task data.

| Object | Kind | Contents |
| --- | --- | --- |
| `public.lists` | table | `id`, `user_id` (defaults to the signed-in user), `name`, `created_at` |
| `public.tasks` | table | `id`, `list_id` (references `lists`, cascades on delete), `description`, `completed`, `created_at` |
| `public.list_summaries` | view | per list: `id`, `name`, `created_at`, `incomplete_count`, `total_count` |

Tasks have no owner column of their own. A task belongs to whoever owns its list, so a task can never disagree with its list about ownership.

## Security (RLS)

- RLS is enabled on `public.lists` and `public.tasks`.
- Each table has four policies (SELECT, INSERT, UPDATE, DELETE), granted to signed-in users only. Signed-out visitors have no policy and can reach no rows.
  - **Lists**: the row's `user_id` must equal the signed-in user's ID.
  - **Tasks**: the row's `list_id` must be a list owned by the signed-in user.
- UPDATE policies apply the same rule to the row before and after the change, so a list cannot be reassigned to another user and a task cannot be moved into another user's list.
- The `list_summaries` view runs with `security_invoker = on`, so it follows the same policies and does not expose `user_id`.
- The `TRUNCATE` privilege has been revoked from the signed-out and signed-in API roles on both tables.
- The app ships only the publishable key. No service-role key or database password is in the code or the repository.

Because the rules live in the database, they also apply to requests sent directly to the API, not only to requests made through the app's screens.

## What has been tested

### Checked by hand in the live app, by the project owner

- **Session persistence**: after a real login with email and password, the user was still signed in after refreshing the page.
- **Cross-account isolation in the app's screens**: User B, signed in to their own account, opened the URL of a list belonging to User A and was shown "List not found".

### Checked in an automated browser against the running app

- Signed-out redirect to the login page from `/lists` and from a list URL.
- Logout.
- Validation messages for empty and malformed fields, and the message for wrong credentials.
- Creating, renaming and deleting a list, including cancelling the delete confirmation.
- Adding, editing, completing and deleting a task, the strikethrough, and the incomplete-task count.
- Data remaining after a page refresh.
- A 390px-wide mobile layout without horizontal scrolling.

### Checked with direct API requests

- After the `TRUNCATE` revoke, a signed-in account could still create, read, update and delete its own lists and tasks.

### Reviewed, not attack-tested

- The live RLS policies on `lists` and `tasks` and the definition of the `list_summaries` view were read from the database. This shows what the rules are; it is not a test of requests being blocked.
- Lovable's database linter and security scans reported no findings.
- Unit tests cover the input rules (`npm test`).

### Not yet tested

- **Cross-account attacks through direct API requests.** No per-operation results are on record showing that another user's UPDATE, INSERT and DELETE requests were each attempted and blocked, so none is claimed here. One such run was made during the initial build, but its saved output is incomplete. What is on record from that run is that the other owner's list and task were unchanged afterwards and no extra task had been added to the list.
- The registration email-confirmation step with a real inbox.
- Logging in again with an email and password as an automated check. The automated session checks used a session restored by test tooling; the password login itself was confirmed by hand only.
- Session persistence in a new browser tab.

## Not included

Optional features were deliberately left out: password reset, social sign-in, user profiles, due dates, task reordering, sharing lists and live updates between devices.

## Project structure

- `src/routes/` – pages: `/` (landing), `/auth` (login and registration), `/lists` and `/lists/$listId` (under `_authenticated/`).
- `src/lib/todos.ts` – all list and task reads and writes.
- `src/lib/validation.ts` – input rules.
- `src/components/` – dialogs, page states and UI components.
- `drizzle/migrations/` – database migrations, managed by Lovable.
- `src/test/` – unit tests.

## Development

This project was built with [Lovable](https://lovable.dev) and can be continued in the [Lovable editor](https://lovable.dev/projects/0210ee1b-056f-4d78-9b57-67cebfda932a). Changes made in Lovable are committed to this repository, and commits pushed to `main` sync back into Lovable.

To run it locally you need Node.js and npm:

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

The database schema, policies and sign-in settings are managed through Lovable Cloud; change them in the Lovable editor rather than by hand.
