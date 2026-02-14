# 汉语学习 - Chinese Study App

A React + Vite Chinese language learning app with Supabase backend.

## Features
- **Study Mode** – Progressive reveal cards (hanzi → pinyin → meaning → sentence)
- **Quiz Mode** – Multiple choice: meaning & pinyin recognition
- **Flashcards** – 3D flip cards with shuffle
- **Tone Rules** – 5 sandhi rules with examples and word lists
- **Rating System** – 6-level rating (○ ✓ 💬 ✍ 🤔 ✗)
- **Progress Tracking** – Rating distribution + per-source breakdown
- **Google Auth** – Cloud sync ratings across devices
- **Keyboard Shortcuts** – Arrow keys, Enter, 0-5 for ratings

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create .env file (already included with your keys)
# Or copy from .env.example and add your Supabase credentials

# 3. Run dev server
npm run dev

# 4. Open http://localhost:3000
```

## Deploy to Vercel

```bash
# 1. Push to GitHub
git init && git add . && git commit -m "initial"
# Create repo on GitHub and push

# 2. Import in Vercel
# - Go to vercel.com → New Project → Import your repo
# - Add environment variables:
#   VITE_SUPABASE_URL
#   VITE_SUPABASE_ANON_KEY
# - Deploy!
```

## Supabase Setup

### Enable Google Auth
1. Supabase Dashboard → Authentication → Providers → Google
2. Add your Google Cloud OAuth Client ID and Secret
3. Set redirect URL: `https://ulgrfumbwjovbjzjiems.supabase.co/auth/v1/callback`

### Run Auth SQL
Execute `supabase_auth_setup.sql` in Supabase SQL Editor to:
- Create the rating upsert function
- Enable Row Level Security (RLS)
- Set up access policies

## Project Structure

```
src/
├── main.jsx              # Entry point
├── App.jsx               # Root: auth, data, navigation
├── index.css             # Tailwind + animations
├── lib/
│   ├── supabase.js       # Supabase client
│   └── constants.js      # Ratings, colors, modes
├── components/
│   ├── Header.jsx        # Sticky header with back button
│   ├── ProgressBar.jsx   # Animated progress bar
│   ├── RatingButtons.jsx # 6-level rating buttons
│   ├── SourceCard.jsx    # Source list card
│   └── WordCard.jsx      # Study card with reveal
└── pages/
    ├── Home.jsx           # 3-layer: modes → categories → sources
    ├── Study.jsx          # Study mode with rating filter
    ├── Quiz.jsx           # Multiple choice quiz
    ├── Flashcards.jsx     # 3D flip cards
    ├── ToneRules.jsx      # 5 sandhi rules
    ├── Progress.jsx       # Rating stats
    └── Login.jsx          # Google OAuth
```

## Database Tables (Supabase)
- `chinese_study_app_sources` – 5 word sources
- `chinese_study_app_words` – 1,975 vocabulary words
- `chinese_study_app_tone_rules` – 5 tone sandhi rules
- `chinese_study_app_tone_rule_words` – 269 tone rule examples
- `chinese_study_app_user_word_ratings` – Per-user word ratings
- `chinese_study_app_hanzi_database` – 9,929 character reference

## Tech Stack
- React 18 + Vite 5
- Tailwind CSS 3
- Supabase (PostgreSQL + Auth + RLS)
- Google OAuth 2.0
