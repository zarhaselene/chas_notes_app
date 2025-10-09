# Notes App - TanStack Start + MySQL & Drizzle

Fullstack Notes App with TanStack Start, TanStack Query, MySQL & Drizzle ORM

## Project Overview

This project was built in two phases as part of a fullstack development workshop series.

## Phase 1: TanStack Start + TanStack Query

**Fullstack Notes App with TanStack Start + TanStack Query**

In this workshop we build a small notes app with TanStack Start and TanStack Query.
The notes are saved in a JSON file on the server.

### You will practice:

- Loading data with loader + ensureQueryData
- Using useSuspenseQuery to consume cache
- Create/update/delete with useMutation
- Comparing invalidateQueries and optimistic updates
- Building multiple routes (/notes, /notes/$id)
- Handling simple errors (404, validation errors)

### Goals - Phase 1

After the workshop you should be able to:

- Read and hydrate data with the Query cache on the server side
- Build routes for list and detail pages
- Make mutations and rollback on errors
- Use optimistic updates for a fast UI

## Phase 2: Drizzle + MySQL Integration

**Workshop: Notes App with Drizzle + MySQL**

In this workshop you build upon last week's Notes App.
Previously the data was saved in a JSON file.
Now you should upgrade the app to use a MySQL database via Drizzle ORM.

### Goals - Phase 2

After the workshop you should be able to:

- Connect to a MySQL database with Drizzle
- Run migrations and understand the difference between push and generate
- Write CRUD functions (Create, Read, Update, Delete) with Drizzle
- Call server functions via TanStack Start and handle the data in the UI with React Query

### Assignment

Update the Notes App from last week, but:

- Replace file-based storage with Drizzle + MySQL
  - Use a `notes` table with columns: `id`, `title`, `content`, `createdAt`
  - Set up `drizzle.config.ts`, `schema.ts` and run migrations

- Implement full CRUD
  It should be possible to:
  - Create new notes
  - Read and list notes
  - Update existing notes
  - Delete notes

## Tech Stack

- **Frontend Framework**: TanStack Start
- **Data Fetching**: TanStack Query
- **Database**: MySQL
- **ORM**: Drizzle
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Database Schema

The `notes` table includes:

- `id` - Primary key (auto-increment)
- `title` - Note title (string)
- `content` - Note content (text)
- `createdAt` - Timestamp when note was created

## Features

- ✅ Create new notes
- ✅ View list of all notes
- ✅ View individual note details
- ✅ Update existing notes
- ✅ Delete notes
- ✅ Optimistic updates for fast UI
- ✅ Error handling (404, validation errors)
- ✅ Server-side data loading and hydration
