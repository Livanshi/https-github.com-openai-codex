# Security and privacy

This is a local, single-reception-desk prototype. Bind the included demo server to loopback only. Do not deploy it publicly or use it as an electronic medical record. Tokens and appointment slots are anonymous operational records; do not enter patient names, clinical notes, email addresses or telephone numbers.

Do not put secrets, live databases, exported clinic CSVs or identifiable screenshots in the repository. If a vulnerability could reveal private information, avoid creating a public issue containing that information. Contact the repository maintainer privately if a private reporting mechanism is available.

Version 0.1.0 has no authentication, role-based access, data synchronization, encryption at rest, or regulatory-compliance certification. A production rollout needs an independent security and privacy review.
