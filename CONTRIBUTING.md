# Contributing

Thank you for helping. Bug reports and small, focused pull requests are welcome. For a new feature, open an issue first.

## Find something to do

- [Good first issues](https://github.com/Reeju2019/health-tracker/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) are small and name the file to start in.
- [Help wanted](https://github.com/Reeju2019/health-tracker/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) lists the larger ones.

Write a comment on an issue before you start, so that two people do not do the same work. You need no Android phone for most of them: `npm run dev` opens the app in a browser. If you cannot run `npm run test:phone`, say so in your pull request, and it will be run before the merge.

## The rules

[AGENTS.md](AGENTS.md) has everything you need to catch up, for people and AI tools alike: how the app works, the rules, and the steps for getting a change into `main`.

The short version:

- The app stays offline and private.
- Never commit health data, backups, PDFs, or text copied from training programs.
- Your own AI notes and settings may live in your branch, for example in `.ai/`, but not in `main`.
- Every change passes `npm run lint`, `npm test`, `npm run build`, `npm run check:main` and `npm run test:phone` before it is merged.

By contributing, you agree that your work is shared under the [MIT license](LICENSE).
