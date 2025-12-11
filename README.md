# CodeLeap Frontend

React + TypeScript implementation of the CodeLeap challenge using Vite, React Query, React Router, Tailwind (with shadcn‑style primitives), and a small local store for likes/comments/attachments.

## Features
- Signup screen (username persisted locally with expiration).
- Protected feed with create/edit/delete posts (API: https://dev.codeleap.co.uk/careers/).
- Infinite scroll with “Load more” fallback; sorting and filtering (author/text).
- Post detail page with local comments.
- Likes, media attachments (local), quick composer, toasts, modals with focus management, responsive UI.

## Tech Stack
- Vite + React + TypeScript
- Tailwind CSS + shadcn-style UI primitives (Button, Input, Textarea, Card)
- React Query for data fetching/caching
- React Router for routing

## Getting Started
```bash
pnpm install    # or npm install / yarn
pnpm dev        # or npm run dev
```
Then open the URL shown in the terminal (typically http://localhost:5173).

## Available Scripts
- `pnpm dev` — start dev server
- `pnpm build` — type-check and build for production
- `pnpm preview` — preview the production build

## Project Structure (high level)
```
src/
  components/       # UI components (PostCard, PostForm, Modal, ToastProvider, ui primitives)
  pages/            # SignUpPage, FeedPage, PostDetailPage
  services/         # API + local stores (posts, comments, likes, attachments)
  queries/          # React Query hooks
  contexts/         # Auth context (username persistence)
  hooks/            # useComments
  lib/              # utils (cn)
```

## API Notes
- Base URL: `https://dev.codeleap.co.uk/careers/`
- Endpoints: POST create, GET list (paginated), PATCH update, DELETE item.

## Bônus
- Likes (local, optimistic)
- Comments (local)
- Sorting/filtering, infinite scroll
- Media attachments (local preview)
- Quick composer, toasts, animations/hover states
- Accessibility: skip link, aria-live toasts, modal focus management

## Caveats
- Likes, comments, and attachments are stored locally (not persisted to the remote API).
