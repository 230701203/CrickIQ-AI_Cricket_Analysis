# Cricket Genius Hub

Create a production-ready full-stack project called "AI-Powered Smart Cricket 

Analytics, Team Management & Decision Support Platform" in this folder.

PROJECT OVERVIEW:

A cricket management platform for professional teams, academies, colleges, 

clubs, and local tournament organizers. Initially supports T20 cricket only. 

Provides role-based dashboards, analytics, AI recommendations, and full 

tournament management.

USER ROLES:

- Management: Manage organizations, teams, tournaments, auctions, reports, 

  AI recommendations

- Coach: Monitor players, analyze opponents, receive playing XI and 

  strategy suggestions

- Analyst: Upload data, generate reports, visualize analytics, compare 

  players, manage AI models

- Player: View personal stats, career progress, strengths/weaknesses, 

  AI training suggestions

CORE MODULES:

1. Organization, Team and Player Management

2. Tournament & Fixture Management

3. Match Scheduling

4. Ball-by-Ball Scoring

5. Automatic Statistics Engine

6. Dashboards & Reports

AI FEATURES:

1. Match winner prediction

2. Playing XI recommendation

3. Opponent analysis

4. AI Pitch Analysis based on user inputs (grass, moisture, hardness, 

   cracks, bounce, weather, dew, etc.)

5. Auction Intelligence with player value prediction and squad balance 

   analysis

6. Player development and weakness detection

7. AI Coach Assistant using natural language queries

8. Training recommendations

9. Automated match summaries and reports

ANALYTICS:

- Player analytics, team analytics, tournament analytics

- Performance trends

- Charts and visualizations

- PDF & Excel report generation

TECHNOLOGY STACK:

- Frontend: React + TypeScript + Tailwind CSS

- Backend: FastAPI (Python)

- Database: PostgreSQL

- Authentication: JWT

- Machine Learning: Scikit-learn, XGBoost, LightGBM

- Charts: Recharts/Plotly

- Deployment: Docker

TIMELINE (2-month build, split into two modules):

- Module 1 (Weeks 1-4): Authentication, role-based login, team/player 

  management, tournament management, match scheduling, ball-by-ball 

  scoring, dashboards, reports, basic match prediction.

- Module 2 (Weeks 5-8): Playing XI recommendation, pitch analysis, 

  opponent analysis, auction intelligence, player development dashboard, 

  AI coach assistant, advanced analytics and explainable AI.

HOW I NEED YOU TO WORK:

1. First, design and show me the complete system architecture, database 

   schema (ER-diagram level), API endpoint list, and folder structure. 

   Do not write any code yet — wait for my approval.

2. Once I approve, set up the project scaffolding: initialize the 

   frontend (React+TS+Tailwind), backend (FastAPI), database config, 

   and Docker setup.

3. Then build strictly module by module, in this order: 

   auth -> org/team/player management -> tournament & fixtures -> 

   match scheduling -> ball-by-ball scoring -> statistics engine -> 

   dashboards & reports -> basic match prediction -> playing XI 

   recommendation -> pitch analysis -> opponent analysis -> auction 

   intelligence -> player development dashboard -> AI coach assistant -> 

   advanced analytics.

4. For each module: write the code, verify it runs end-to-end, write 

   basic test cases, and confirm it works before moving to the next 

   module. Do not jump ahead or build multiple modules at once.

5. Follow standard coding conventions (PEP8 for Python, ESLint/Prettier 

   for TS/React).

6. If any AI feature risks taking too long for the timeline, flag it 

   early and suggest a simplified fallback so the deadline isn't at risk.

7. Keep the codebase clean and documented enough that I can explain the 

   architecture and each module in a project presentation and viva.

Start now with the architecture, database schema, ER diagram, API list, 

and folder structure, then wait for my go-ahead before writing code.

for this prompt i want a website with all the funtions in working and use real time cricket players data and in real time..dont use random datasets..use proper real players data set..this website is mainly for coaches and team staffs in order to help them manage their team and select squads for matches...all the features should work in real time..do it..use good professional and sttractive ui with images and videos if needed..i want only international cricket data for the last 3 years dont use ipl data and players only international and that too for 5 teams..india australia england pakistan new zealand

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8f0d2d6a-d95a-49dc-9a89-10630ca9d604).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
