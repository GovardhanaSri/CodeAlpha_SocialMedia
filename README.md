# CodeAlpha Social Media Platform

A modern, full-stack social media web application inspired by Instagram — built with React, Supabase, and Tailwind CSS.

## Features

- **Authentication** — Email/password sign-up & login, secure sessions, protected routes
- **User Profiles** — Custom username, full name, bio, profile picture; edit your own profile; view others
- **Posts** — Create text + image posts, view a global feed, delete your own posts
- **Likes** — Like/unlike posts with live counts and heart animation
- **Comments** — Add and delete comments on any post
- **Follow System** — Follow/unfollow users, follower & following counts
- **Home Dashboard** — Navigation sidebar, post feed, suggested users, trending posts
- **Explore** — Search users by name or username, follow from search results
- **Responsive Design** — Mobile bottom-nav + desktop sidebar, Instagram-inspired layout

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend / Database / Auth | Supabase (PostgreSQL + Auth + Row Level Security) |

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project (free at [supabase.com](https://supabase.com))

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd codealpha-social-media

# Install dependencies
npm install

# Start the dev server
npm run dev
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Both values are found in your Supabase dashboard under **Project Settings → API**.

### Database Setup

The schema (profiles, posts, likes, comments, follows) is created via Supabase migrations with Row Level Security enabled on every table. Run the migration in the Supabase SQL editor or via the MCP tooling.

## Available Scripts

```bash
npm run dev        # Start dev server
npm run build      # Production build
npm run typecheck  # TypeScript type checking
npm run preview    # Preview production build
```

## Project Structure

```
src/
├── components/      # Reusable UI components
│   ├── Avatar.tsx
│   ├── CreatePost.tsx
│   ├── MobileNav.tsx
│   ├── PostCard.tsx
│   ├── Sidebar.tsx
│   └── SuggestedUsers.tsx
├── context/
│   └── AuthContext.tsx     # Auth provider + session state
├── lib/
│   ├── router.ts           # Lightweight hash router
│   ├── supabase.ts         # Supabase client + types
│   └── utils.ts            # Date formatting helpers
├── pages/
│   ├── AuthPage.tsx        # Login / signup
│   ├── ExplorePage.tsx     # User search + discovery
│   ├── FeedPage.tsx        # Home feed
│   ├── ProfilePage.tsx     # Profile view + edit
│   └── SettingsPage.tsx    # Account settings
├── App.tsx                 # Root + routing
├── index.css               # Tailwind + design tokens
└── main.tsx
```

## License

MIT
