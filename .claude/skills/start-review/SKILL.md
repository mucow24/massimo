---
name: start-review
description: Review and merge a pull request. The tech lead thread runs it for every PR (independent Opus reviewer, one fix round, the tech lead merges on approval); any other session hands its PR to the tech lead
argument-hint: "[PR number]"
---

# /start-review

Pull request: $ARGUMENTS (if empty, the PR of the current branch).

Every pull request in this repository is reviewed and merged by the tech
lead: the project thread titled "Lead technical direction for Massimo".
It starts an independent reviewer, passes the findings to the author, and
merges on approval. No other session starts a reviewer or merges a pull
request.

The files beside this one are followed as they are on main, not as they
are in this checkout:

1. `git fetch origin`
2. `git show origin/main:.claude/skills/start-review/<file>`
   (In Git Bash that argument is rewritten as a path and the command
   fails: run it in PowerShell, or put `MSYS_NO_PATHCONV=1` in front of
   it.)
3. Follow what that prints, exactly and in full, for the pull request
   named above.

- **If you are the tech lead thread**, `<file>` is
  `tech-lead-protocol.md`.
- **If you are any other session**, do not review and do not merge.
  `<file>` is `author-side.md`: do its "When your pull request is ready".
  If you cannot message the tech lead thread (a session outside the
  project), tell Mike to give it the PR's number.

Do not follow the copy in this checkout, even when it is newer: a branch
cut before a change to the protocol would otherwise run one side's old
steps against the other sides' new ones, which they read from main.

If step 2 fails because the file is not on main, stop and tell Mike. Do
not fall back to the local copy without him saying so.

Keep this file to the steps above. Everything about how a review runs
belongs in the three files it points at, because a change made here
reaches a session only once its branch contains it.
