# Travel Coordinator

A full-stack travel coordinator that allows multiple people to share links, track expenses, and money owed to each other while doubling as a personal travel expense tracker. Typescript, Express, Postgres, React, and React Native(expo) for the mobile app. Deployed on AWS.

## Screenshots

*_coming soon_*


## Features
- Create, edit, delete expenses with 2 or more people
- Create/join a 'party' to coordinate expenses and payments with others.
- Share links relevent to whats being paid for through the app with amount due with due by date
- Assign group roles like planner, payer, etc
- Party wide view of everything required to be paid for showing who has and hasn't paid yet.
- View who you owe and who owes you
- Payment history
- Calculator

## Future additions
- Currently only uses USD style 2-decimal currencies for now. I intend to include others in the future.
## Teach Stack

| Layer    | Technology                                               |
| -------- | -------------------------------------------------------- |
| Mobile   | React Native (Expo), Expo Router, TypeScript, NativeWind |
| API      | Express, TypeScript, Zod                                 |
| Database | PostgreSQL, `node-pg-migrate` for migrations             |
| UI       | React, Tailwind CSS                                      |
| Tooling  | ESLint, Prettier                                         |


## Project Structure
``` 
TravelCoordinator/
-- server/ Express + Typescript API port(***)
-- native / React Native Expo (primary client)
-- client / React Web app (Vite, not built out yet.)
-- types
-- DOCS/
-- schema



```

## Getting Started






















-----------