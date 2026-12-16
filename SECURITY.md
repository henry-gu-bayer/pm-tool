# Security Policy

Project Plan Viewer is a local, browser-based CSV tool. It does not require a backend, database, authentication, telemetry, or cloud sync.

## Supported Versions

This repository currently supports the latest version on the default branch.

## Reporting A Vulnerability

Please report security issues through GitHub Issues unless the issue includes sensitive details. For sensitive reports, contact the repository maintainer directly.

When reporting, include:

- A concise description of the issue
- Steps to reproduce
- Browser and operating system
- Whether the issue affects local file access, CSV parsing/export, or user data exposure

## Data Handling

CSV files may contain sensitive project data. Do not commit real customer data, employee names, production schedules, credentials, infrastructure details, private URLs, or sensitive notes.

Sample CSV files in this repository must remain sanitized fixtures.

## Local File Access

File access is user-initiated through browser file pickers or browser-supported file handles. Do not add broader file access, upload flows, telemetry, analytics, or network sync without an explicit product decision and security review.

## Dependencies

The application currently has no external JavaScript dependencies and no build-time package dependencies. Adding dependencies should be treated as a security-sensitive change.
