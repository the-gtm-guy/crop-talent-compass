# Five-minute GitHub → Vercel checklist

Allow about five minutes once Node 24.x, Git, the GitHub CLI (`gh`), a personal GitHub account and a Vercel Hobby account are ready. Browser sign-in and the hosted build can add time. Commands below are for macOS/Linux or Git Bash on Windows. Open a terminal **inside the extracted `CROP-Talent-Compass` folder** (the folder with `package.json`).

```sh
node --version
npm --version
git --version
gh --version
```

```sh
npm ci && npm test && npm run build
```

Stop if any step above fails. The following expects a new local repo and a new repo name. Use your own name and email (a GitHub no-reply email works) if Git prompts for an identity; set them locally with `git config user.name "Your Name"` and `git config user.email "YOUR_GITHUB_NOREPLY_EMAIL"`, then retry the commit.

```sh
git init -b main
git add .
git status --short
git commit -m "Release Talent Compass portfolio demo"
gh auth status || gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
gh repo create crop-talent-compass --private --source=. --remote=origin --push
```

The code stays private; the production demo can still be public. If `crop-talent-compass` already exists on your account, pick a new name rather than pushing over it.

**Fastest Git-linked deploy:** in your personal Vercel dashboard click **Add New… → Project**, grant the Vercel GitHub App access to that one repo, then click **Import → Deploy**. Use the repository root, Vite preset, `npm ci`, `npm run build`, and `dist`; these are already declared in `vercel.json`. No variables or custom domain required. Confirm production branch `main`. Vercel Hobby is free for personal, non-commercial use within its limits.

**Terminal-only deploy option:** from this same folder run `npx --yes vercel@latest login` if not already signed in, then `npx --yes vercel@latest deploy --prod`. In first-time setup select your personal Hobby scope, choose a new project, use `./`, and keep the detected settings. If asked to connect the detected GitHub repo, choose Yes and approve the GitHub App in the browser. If the prompt does not appear, run `npx --yes vercel@latest git connect` from the same folder, or connect the repo under **Project → Settings → Git**. Use just one Vercel project.

Copy the stable **production** `https://…vercel.app` domain from the project’s Domains screen (not a per-build preview URL). Open it in a private browser window while signed out. It should load without an account. Open the scorer, load Tasha, check that the Digital Agility Bridge appears, and refresh. Only then paste the URL onto your resume, LinkedIn Featured section, or cover note. Suggested label: **Talent Compass — independent CROP alumni prototype (fictional demo)**.

Official references: [GitHub CLI](https://cli.github.com/manual/gh_repo_create), [Vercel's GitHub integration](https://vercel.com/docs/git/vercel-for-github), [Vercel CLI deploy](https://vercel.com/docs/cli/deploy), [Vercel Git connect](https://vercel.com/docs/cli/git), [Vercel Hobby](https://vercel.com/docs/plans/hobby).
