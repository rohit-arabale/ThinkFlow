# ThinkFlow

A full-stack Q&A platform inspired by Stack Overflow. Built with Next.js and Appwrite.

## Features

- **Authentication** — Email/password sign up & login
- **Questions** — Ask, edit, delete questions with rich text + image attachments
- **Answers** — Post and manage answers with a markdown editor
- **Comments** — Comment on questions and answers
- **Voting** — Upvote/downvote questions and answers
- **User Profiles** — View a user's questions, answers, and voting activity
- **Top Contributors** — Live leaderboard of most active users

## Tech Stack

- **Framework** — Next.js 16 (App Router)
- **Backend/Database** — Appwrite (auth, database, storage)
- **UI** — Tailwind CSS v4, shadcn/ui, Radix UI
- **State** — Zustand
- **Editor** — @uiw/react-md-editor
- **Animations** — Motion, canvas-confetti

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/your-username/ThinkFlow.git
cd ThinkFlow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env
```

Fill in your Appwrite credentials in `.env`:

```env
NEXT_PUBLIC_APPWRITE_HOST_URL=https://fra.cloud.appwrite.io/v1
NEXT_PUBLIC_PROJECT_ID=your_project_id
APPWRITE_API_KEY=your_api_key
```

> Get these from your [Appwrite Console](https://cloud.appwrite.io) → Project Settings & API Keys.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── (auth)/         # Login & Register pages
│   ├── questions/      # Question list, detail, ask, edit
│   ├── users/          # User profiles (questions, answers, votes)
│   └── api/            # API routes (vote, answer)
├── components/         # Shared components (QuestionCard, VoteButtons, Answers, Comments...)
├── models/
│   ├── client/         # Appwrite client-side config
│   └── server/         # Appwrite server-side config + collection setup
├── store/              # Zustand auth store
└── env.ts              # Centralised env variable access
```

---

Built with ❤️ by [Rohit Arabale](https://github.com/Rohit Arabale)
