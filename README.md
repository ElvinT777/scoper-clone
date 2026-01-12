# Scoper - AI-Powered Personal Strategist

A full-stack web application that serves as your personal AI strategist for managing change. Built with Next.js 14, MongoDB, and Claude AI.

## Features

- **User Authentication**: Secure signup/login with JWT tokens
- **Profile System**: 6-step onboarding that captures your goals, challenges, and values
- **AI-Powered Insights**: Claude AI analyzes your profile to generate psychological insights
- **Personalized Conversations**: Get advice tailored to your unique situation and history
- **Continuous Memory**: Every conversation is stored and referenced for future advice
- **Pattern Recognition**: AI identifies recurring themes in your questions over time

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with HTTP-only cookies
- **AI**: Anthropic Claude API
- **Styling**: Tailwind CSS
- **Deployment**: Vercel (recommended)

## Quick Start

### Prerequisites

- Node.js 18+ installed
- MongoDB database (local or Atlas)
- Anthropic API key

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd scoper-clone
npm install
```

### 2. Environment Setup

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
# MongoDB - Get a free cluster at https://mongodb.com/cloud/atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/scoper?retryWrites=true&w=majority

# JWT Secret - Generate a random string (e.g., using: openssl rand -base64 32)
JWT_SECRET=your-super-secret-key-minimum-32-characters

# Anthropic API Key - Get it at https://console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-your-api-key-here
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub

2. Go to [Vercel](https://vercel.com) and import your repository

3. Add environment variables in Vercel dashboard:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `ANTHROPIC_API_KEY`

4. Deploy!

### Deploy to Other Platforms

The app can be deployed to any platform that supports Next.js:

#### Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway add
railway up
```

#### DigitalOcean App Platform
1. Connect your GitHub repo
2. Select Node.js environment
3. Add environment variables
4. Deploy

#### Self-Hosted (Docker)

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

Update `next.config.js`:
```js
const nextConfig = {
  output: 'standalone',
  // ... rest of config
}
```

Build and run:
```bash
docker build -t scoper .
docker run -p 3000:3000 --env-file .env scoper
```

## MongoDB Setup

### Option 1: MongoDB Atlas (Recommended for Production)

1. Go to [MongoDB Atlas](https://mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (free tier available)
4. Click "Connect" and choose "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database user password
7. Add `/scoper` before the query parameters for the database name

### Option 2: Local MongoDB

```bash
# macOS (with Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Connection string for local
MONGODB_URI=mongodb://localhost:27017/scoper
```

## Project Structure

```
scoper-clone/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.js
│   │   │   ├── logout/route.js
│   │   │   └── signup/route.js
│   │   ├── conversations/route.js
│   │   └── user/
│   │       ├── me/route.js
│   │       └── profile/route.js
│   ├── dashboard/page.js
│   ├── login/page.js
│   ├── onboarding/page.js
│   ├── signup/page.js
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── lib/
│   ├── models/
│   │   ├── Conversation.js
│   │   └── User.js
│   ├── ai.js
│   ├── auth.js
│   └── mongodb.js
├── middleware.js
├── next.config.js
├── package.json
├── tailwind.config.js
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Sign in
- `POST /api/auth/logout` - Sign out

### User
- `GET /api/user/me` - Get current user
- `POST /api/user/profile` - Create/update profile
- `GET /api/user/profile` - Get profile

### Conversations
- `GET /api/conversations` - Get all conversations
- `POST /api/conversations` - Create new conversation

## Customization

### Changing the AI Model

Edit `lib/ai.js` and change the model:

```js
model: 'claude-sonnet-4-20250514', // or claude-3-opus-20240229, etc.
```

### Modifying AI Prompts

The AI prompts are in `lib/ai.js`. You can customize:
- `buildProfileInsights()` - How profile analysis works
- `getPersonalizedAdvice()` - How advice is generated
- `updateInsightsFromConversation()` - How insights evolve

### Styling

The app uses Tailwind CSS. Main styles are in:
- `app/globals.css` - Global styles and utilities
- `tailwind.config.js` - Theme configuration

## Troubleshooting

### "MONGODB_URI not defined"
Make sure your `.env.local` file exists and contains the MongoDB connection string.

### "ANTHROPIC_API_KEY not configured"
Add your Anthropic API key to the environment variables.

### Authentication issues
Clear your browser cookies and try logging in again.

### AI responses failing
Check that your Anthropic API key is valid and has sufficient credits.

## License

MIT License - feel free to use this for your own projects!

## Support

If you have questions or issues:
1. Check the troubleshooting section above
2. Open an issue on GitHub
3. Review the [Next.js docs](https://nextjs.org/docs)
4. Review the [Anthropic docs](https://docs.anthropic.com)
