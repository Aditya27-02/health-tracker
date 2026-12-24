# Contributing

Thank you for helping. Bug reports and small, focused pull requests are welcome. For a new feature, open an issue first.

[AGENTS.md](AGENTS.md) has everything you need to catch up, for people and AI tools alike: how the app works, the rules, and the steps for getting a change into `main`.

The short version:

- The app stays offline and private.
- Never commit health data, backups, PDFs, or text copied from training programs.
- Your own AI notes and settings may live in your branch, for example in `.ai/`, but not in `main`.
- Every change passes `npm run lint`, `npm test`, `npm run build`, `npm run check:main` and `npm run test:phone` before it is merged.

By contributing, you agree that your work is shared under the [MIT license](LICENSE).
