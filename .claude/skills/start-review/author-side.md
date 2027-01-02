# Review and merge: the author's part

You wrote a pull request in this repository. The tech lead (the project
thread titled "Lead technical direction for Massimo") runs its review
and merges it. A separate reviewer thread reviews it and posts its findings
and its verdict as PR comments; you fix what needs fixing and answer in
a PR comment.

- You are the only session that changes the PR's branch.
- You do not start a reviewer, and you do not message one: every message
  goes to the tech lead thread (`message_thread`; `list_threads` shows
  its id).
- You do not merge, and you do not turn on auto-merge.

This file is always followed as it is on main, never as it is in your
checkout: `git fetch origin`, then
`git show origin/main:.claude/skills/start-review/author-side.md`. (In
Git Bash that argument is rewritten as a path and the command fails: run
it in PowerShell, or put `MSYS_NO_PATHCONV=1` in front of it.) The tech
lead and the reviewer read their files from main in the same way.

The PR's comments are the record. Every session posts from Mike's GitHub
account, so the comment headers below are how readers tell them apart;
use them exactly, with full 40-character commit SHAs except where a
short one is asked for. Write each body to a scratch file and post it
with `gh api repos/{owner}/{repo}/issues/<number>/comments -F body=@<file>`
(in a project thread `gh pr` does not work; `gh api` does).

## When your pull request is ready

1. It is pushed, it is not a draft, and its description's first heading
   is `## Problem`: one or two sentences stating the problem, with no
   mention of the solution. The gate has passed on the pushed head
   (`npm run pre-pr`, as `CLAUDE.md` "Testing" says), and you have asked
   the `ARCHITECTURE.md` question `CLAUDE.md` puts to every pull request.
2. Message the tech lead thread: `PR <number> is ready for review:
   <url>. Branch <branch>, head <full sha>.`
3. In the same message, list every bug and loose end you came across
   that this pull request does not fix ("Bugs are never out of scope",
   below). If there is none, say so.

Then go on with other work or end your turn. The tech lead's message
continues you.

## When the tech lead sends you findings

Its message points at the reviewer's comment (`## 🤖 Reviewer (Opus
5.5)`) and, if it has findings of its own, at its comment
(`## 🤖 Tech lead: findings`, numbered T1, T2 and so on). There is one
round of fixes.

1. Take each numbered finding on its merits. Fix what is right. Where
   you believe a finding is wrong, do not fix it and do not ignore it:
   decline it with your reason. Apply a `[suggestion]` when it is a clear
   and cheap improvement; otherwise decline it in a line.
2. "Later" is not an answer. If a fix belongs in another pull request,
   decline it here and say that; the tech lead finds it a home.
3. Keep the fixes to the findings. Do not widen the PR.
4. Run the gate (`npm run pre-pr`), then commit and push. Never
   force-push. GitHub runs `ci` on the pushed head; do not wait for it.
5. Post the response:

   ```
   ## 🤖 Author: response
   Head is now `<full head sha>`

   1. Fixed in `<short sha>`: <what changed>
   2. Declined: <reason>
   T1. Fixed in `<short sha>`: <what changed>
   ```

6. Message the tech lead thread: `Author response posted on PR <number>:
   <comment url>. Head is now <full sha>.` Nothing else; the argument
   belongs in the PR comment.

## See the checks through

The tech lead cannot wait for the checks: GitHub's events for a pull
request go to one session, the one subscribed to its activity, and that
is you, as the session that opened it (subscribe if you are not). After
every push, when GitHub tells you the checks have ended on the head, read
`ci`
(`gh api "repos/{owner}/{repo}/commits/<sha>/check-runs?per_page=100"`;
`ci` is the required check and passes only when the `checks` and `e2e`
jobs both did)
and message the tech lead thread: `Checks on PR <number> at <full sha>:
passed`, or which job failed. The tech lead merges on that message. A
failed check is yours to fix, and the fix moves the head.

## When the head must move

An approval covers one commit, so every new commit after a verdict goes
back to the reviewer. The head moves when the tech lead asks for it
(the branch is behind main or conflicts with it), and when a check
fails.

1. Make the change. Bring main in with a merge, never a rebase, and
   never force-push. Keep it to what is needed.
2. Push. GitHub runs `ci` on the new head; do not wait for it. Then
   post:

   ```
   ## 🤖 Author: head moved
   Approved at `<approved sha, or "no verdict yet">`, head is now `<full head sha>`

   <why it moved; for a merge of main, each conflicted file and how you resolved it; for a fix, what failed and what changed>
   ```

3. Message the tech lead thread: `Head moved on PR <number>: <comment
   url>. Head is now <full sha>.`

## Bugs are never out of scope

Every bug you find gets reported, at once, to the tech lead thread: in
your pull request's code or anywhere else, while writing it or while
answering a review. One line each: the file and line, what goes wrong,
how to trigger it, how sure you are. "This does not belong in this PR"
decides where a bug is fixed, never whether it is raised.

Do not leave one only in the PR's description, a commit message, a code
comment or your own notes, and do not fix one that is outside your pull
request's problem in that pull request: the tech lead sees it fixed in a
pull request of its own, or flags it to Mike.
