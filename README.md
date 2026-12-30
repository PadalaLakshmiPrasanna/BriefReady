# BriefReady: Round 2
Team Code Explorer: Padala Lakshmi Prasanna, Malladi Lasya Sri Priya (SOET-SPMVV)

Working link: ADD AFTER DEPLOYING
Source repository: ADD GITHUB LINK

## Run in VS Code
Open this folder, install Live Server, right-click index.html, choose Open with Live Server.

## Publish free with GitHub Pages
Create a public repository, upload all files, then open Settings, Pages, and deploy from the main branch.

## Completed features
- Account creation, sign-in, guest access
- Saved projects with search and delete
- Four-step new brief form
- Clear, Vague, Missing and Conflicting checks with quoted evidence
- Client questions and reply entry
- Editable brief with deliverables checklist and "what is still needed" paragraph
- Copy, text download, print to PDF, approval, guide page

## Technology and implementation
HTML, CSS and JavaScript. A keyword and pattern rules engine runs in the browser. Data is kept in localStorage. No server, API, keys or build step.

## Changes to the original plan
- React, FastAPI and SQLite replaced by static pages and localStorage, for low computing needs and easy hosting
- LLM analysis replaced by rules, so no API key is needed
- Added login, saved projects and a step-by-step form

## Limitations
Login only separates users on one browser and is not secure authentication. The rules understand English keywords only and can misjudge wording.

## Three improvements for Round 3
1. A client review link where the client answers questions and approves online
2. Version history that flags scope changes after approval
3. Server-side accounts with shared team workspaces and sync across devices
