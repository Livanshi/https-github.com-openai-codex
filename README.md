# ClinicQueue

A small, dependency-free, local-first appointment and token queue manager for a clinic reception desk. It helps a small clinic organize scheduled appointments and walk-ins without collecting names, phone numbers, diagnosed conditions, or patient identifiers.

**Status:** initial working prototype (0.1.0). Independent project, not affiliated with OpenAI. It is an administrative tool, not a clinical triage system, EHR, or medical device. Test with synthetic data before any operational use.

## Run locally

Prerequisites: Python 3.10+ and a modern browser. Node.js 22+ is required only to run the tests.

1. Download or clone the repository.
2. In the project directory, run `python -m http.server 8765 --bind 127.0.0.1`.
3. Open http://127.0.0.1:8765/ (Windows users may double-click `start-local.cmd`).
4. Choose the work date. Create an anonymous appointment (select service and 15-minute time) or issue a walk-in token.
5. Check in a booked token when its visitor arrives; use Call next per service, then Complete or Cancel.
6. Export the selected day's token report as CSV.

The selected day's records are stored in this browser only. No account, network API, cloud service, or personal information is required. Browser data can disappear when local storage is cleared; CSV is an operational export, not a full backup or recovery mechanism. This version supports only one browser/tab at a time (no multi-user sync, access controls, or audit-grade recordkeeping). Do not enter real patient identifiers or use it to make clinical priority decisions. Urgent patients should be assessed through the clinic's existing emergency protocol, not this queue.

## Tests

```sh
node --test
```

The tests cover token uniqueness, validation, appointment conflicts, chronological waiting order, allowed status changes, date isolation, completed/cancelled slots, statistics, and safe CSV formatting. No package installation required.

## Project structure

- `index.html`, `styles.css`, `app.js`: responsive reception dashboard.
- `queue.js`: pure queue and appointment rules.
- `tests/queue.test.js`: regression tests.
- `CONTRIBUTING.md` and `SECURITY.md`: contribution and privacy guidance.

## Roadmap

Potential next milestones: configurable departments and booking intervals, explicit backup/restore schema, accessibility testing with staff, and a privacy-preserving multi-desk architecture with authentication and concurrency controls. No usage, adoption, or clinical outcomes are claimed yet. Feedback from real users will determine priorities.

## License

MIT. See LICENSE.
