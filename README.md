# Little Lemon • Chicago

React capstone for a fictional Mediterranean restaurant. Browse six dishes, filter by course, reserve a table, reload the confirmation and cancel a saved reservation. This is a client-side demonstration. It does not contact a restaurant, take payments or send email.

## Run in VS Code

Install Node.js 22 or 24 with npm. Open the folder containing package.json in VS Code. In its terminal run

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Press Ctrl+C to stop. The first installation needs internet access. No API keys or environment files are needed. The photos and fonts are served locally.

## Verify

```sh
npm test
npm run build
npm run preview
```

Vitest and React Testing Library cover field errors, missing selections, changed dates, storage reads and writes, duplicate slots, submission and cancellation. The production build goes to dist. Hash routing allows refreshes on static hosts. If deploying, publish dist and update the Open Graph image and canonical URL for your host.

## Review the flow

1. From Home, use View full menu and filter by course. Reserve a table from the header.
2. Try Continue without entering anything. Check the messages, then pick tomorrow, 1–10 diners, an occasion and an available time.
3. Enter sample details such as Sam, sam@example.com and 3125550100. Try Back and check that selections persist.
4. Confirm and reload. Open My bookings. The reserved time should be absent when selecting the same date again.
5. Cancel in My bookings and confirm cancellation. The slot is available again. Try keyboard navigation and the mobile menu.

## Implementation

- App.jsx defines navigation and routes. Menu.jsx renders the homepage, filtered dishes and story.
- Bookings.jsx keeps the form state in Bookings with useReducer. It calculates available times and passes them to the controlled BookingForm child. Records displays the confirmation and bookings table.
- booking.js contains validation, Chicago time calculations and localStorage helpers. The demo offers one table per half hour from 5 to 9 PM Chicago time. It checks availability again at confirmation. This is simulated availability with no cross-device synchronization or server-side locking.
- Only the reference, date, time, diner count and occasion are persisted under little-lemon.bookings.v1. Sample contact details and requests are temporary. Clearing site data removes reservations.
- style.css uses responsive grids, visible keyboard focus, labeled controls and a mobile navigation toggle. The design uses Karla and Markazi Text, olive green and lemon yellow. See PHOTOS.md for Unsplash image sources.

## Publish your own repository

Review and customize the code first. Create an empty GitHub repository, then run these commands from the extracted source folder. Replace YOUR_USERNAME with your GitHub username.

```sh
git init -b main
git add .
git status
git commit -m "Build Little Lemon reservation app"
git remote add origin https://github.com/YOUR_USERNAME/little-lemon-capstone.git
git push -u origin main
git log --oneline
```

Verify that the repository is accessible to reviewers and includes src, public, package.json and this README. Share the repository page URL for review.
