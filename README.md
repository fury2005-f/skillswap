# SkillSwap

> Built for a hackathon.

Live demo: https://skillswap-5etv.onrender.com (free plan: the first visit after a quiet spell takes about a minute, and data resets on restart).

Peer-to-peer learning: post a request, offer points, and earn points by mentoring.

React front end, Express API, SQLite database (built into Node 22.13+).

## Run

Double-click `start.bat`, or use two terminals:

    cd server && npm install && npm start     # API on port 4000
    npm install && npm run dev                # app on http://localhost:5173

The database is created at `server/data/skillswap.db` on first start, with three demo posts.
Delete that file to reset. Buying points is a demo and takes no payment.

Demo mentor account (seeded on every start, also in an existing database):
email `demo@skillswap.test`, password `skillswap-demo`. Verified in React and JavaScript, claimed React, JavaScript, Python and SQL.

Mentoring is verified-only: a post can be accepted only by a user holding a mentor tag for every tag on it.
Users claim skills at signup or via `POST /api/skills/claim`, then pass a short test per skill (6 questions each) (`GET`/`POST /api/quiz/:skill`, pass at 70%). A failed test blocks retries for 10 minutes. Questions live in `server/src/quizzes.js`.

## Deploy

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/fury2005-f/skillswap)

Or in Render: New, Blueprint, then pick this repository (`render.yaml`). The free plan has no persistent disk,
so the database resets to the demo data when the service restarts.

## Check

    cd server && node smoke.mjs
