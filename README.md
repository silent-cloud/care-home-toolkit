# Care Home Toolkit

A practical toolkit for supporting care homes with operational planning, resident care documentation, compliance tracking, and day-to-day reporting.

## Overview

Care Home Toolkit helps teams organize information that is commonly required across care-home operations. It is designed to provide a clear, consistent starting point for tasks such as:

- Recording and reviewing resident information
- Tracking care plans and routines
- Monitoring staff duties and handovers
- Supporting audits and compliance checks
- Producing operational reports

## Getting Started

### Prerequisites

Install Node.js 22.13 or later and Yarn 1.22.22.

```sh
# Install dependencies
yarn install
```

Create `.env.local` from `.env.example` and set your Supabase project URL and publishable key.

### Run the project

```sh
yarn start
```

Create a distributable package with `yarn package`.

## Data and Privacy

This toolkit may handle sensitive resident and staff information. Keep records secure, restrict access appropriately, and follow applicable privacy, safeguarding, and retention requirements. Do not commit real or identifiable personal data to source control.
