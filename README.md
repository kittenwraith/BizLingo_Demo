# BizLingo (demo)

A portfolio demo of BizLingo, a tool that helps English speakers read the business intent behind Chinese chat messages.

**This is a demo.** All names and messages are invented and all results are pre-written. There is no backend, no account, no AI call and no data collection.

## What you can try

- Open a sample chat and compare the literal translation with the interpretation
- See the tone, confidence score and the reason behind each reading
- Show a thread summary and ask the suggested questions
- Rename or delete conversations (reload to reset)

## The full application (in development, not included here)

React and TypeScript front end, Express API, Prisma with PostgreSQL, Anthropic Claude, plus back-end code for email verification, two-factor login codes and AES-256-GCM encryption of stored messages. It has no login screen yet and is not launched.

## Install and run locally

You need [Git](https://git-scm.com/) and [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (npm comes with Node). No database, API key or `.env` file is needed.

1. Clone the repository and open the folder:

   ```bash
   git clone https://github.com/kittenwraith/BizLingo_Demo.git
   cd BizLingo_Demo
   ```

2. Install the dependencies (this needs an internet connection):

   ```bash
   npm install
   ```

3. Start the demo:

   ```bash
   npm run dev
   ```

4. Open the address shown in the terminal, usually <http://localhost:5173>. Press `Ctrl+C` in the terminal to stop it.

### Optional: production build

```bash
npm run build
npm run preview
```

The build goes into the `dist` folder. Open the address that `preview` prints.

Translations have yet to be reviewed by native Chinese speakers.

Built coworking with AI coding agents.

Copyright 2026 Fuyuko Viper. All rights reserved.
