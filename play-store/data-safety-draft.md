# Data safety worksheet — verify against the deployed app

This is a preparation sheet, not a Play Console declaration. Recheck the live app, AUDELA contract, configured AI provider and all hosted resources before submitting.

| Data or access | Why it exists | Current code behavior |
| --- | --- | --- |
| AUDELA account identifier and session cookie | Sign-in and account-linked progress | OIDC subject received server-side; HTTP-only session cookie |
| Player name and chosen avatar | Profile and multiplayer display | Stored in SQLite after sign-in |
| Lesson progress, stars, arithmetic scores and records | Continue learning and show personal records | Stored locally; signed-in data can be stored in SQLite |
| Chess room codes and moves | Two-player matches | Stored in SQLite and visible to both players in the room |
| AI exercise settings | Generate questions | Topic, language, school grade and mode sent to configured AI provider; account name/email are not included |
| Language and theme | Remember preferences | Stored in browser localStorage |
| IP/connection metadata | Deliver web content | Hosting, AUDELA, Google Fonts and jsDelivr may process technical request data |

The repository contains no advertising or analytics SDK. It does load Google Fonts and KaTeX from jsDelivr; their network behavior and the AI provider's processing must be reflected in the final form. The app is designed to appeal to children, so complete the target audience and Families sections accurately and review child privacy obligations before release.
