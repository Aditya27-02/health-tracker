# Health tracker

Sets health goals, turns them into small daily targets, and shows each day as a climb up a mountain trail.

## What it does

- **Goals:** reach an amount in one day, reach a total by a date, be active some days a week, or reach a body weight. Several can run at once.
- **Daily targets:** they start from what you can do now. A met target rises a little next time, a missed one eases, and missed work is never added on top.
- **Logging:** one tap marks a target done. Quick buttons add smaller amounts, and tapping an exercise's name takes an exact amount for today or yesterday.
- **Data:** kept only in the browser on the phone. There is no login or server. Setup has a backup file to save and load.

## Working on it

React, TypeScript and Vite, as a web app that can be added to a phone's home screen and opens offline.

    npm install
    npm run dev      # local server
    npm test         # target rules
    npm run lint
    npm run build    # type check and production build, in dist/

The rules for targets are in `src/lib/engine.ts`. Each day's targets are stored when the day starts, so past days never change.

Never commit personal health data, including backup files.
