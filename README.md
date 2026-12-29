# Momentum Planner

**Live site:** [https://momentumplannerbycasey.vercel.app](https://momentumplannerbycasey.vercel.app)

Momentum Planner is a personal productivity application I developed to consolidate task management and scheduling into a single, structured workflow. As a student balancing coursework, extracurricular commitments, and project work, I needed a reliable way to see what required attention each day and what was approaching in the days ahead.

The application brings tasks and calendar events together in one interface. Its dashboard summarizes work completed today, tasks due today, and upcoming events, providing a clear basis for planning and prioritization.

## Features

- **Task management:** Create, organize, and complete tasks while maintaining visibility into outstanding work.
- **Calendar:** Schedule events and review commitments across the week.
- **Daily dashboard:** Review completed items, current priorities, and upcoming events at a glance.
- **KC Business:** A small idle-business game, from a lemonade stand to an airline, saved between visits.

I designed Momentum Planner around disciplined planning: identify priorities early, track progress throughout the day, and reduce the risk of overlooked deadlines.

## Running locally

```sh
npm install
npm run dev
```

To build for production:

```sh
npm run build
```

Momentum Planner runs entirely in the browser with no account or server. Tasks, events, and the KC Business save game are stored in the browser's local storage on the device where the app is used, so data does not sync between devices.
