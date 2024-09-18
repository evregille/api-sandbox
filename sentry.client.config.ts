// This file configures the initialization of Sentry on the client.
// The config you add here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://b5f59d9f03a3d34c7538e12ee2e62376@o100922.ingest.us.sentry.io/4507976082587648",

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,
});
