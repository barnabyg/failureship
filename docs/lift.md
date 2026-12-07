# Ride the lift

From the repository root with Node.js 22 or newer, run this in PowerShell 7.

```powershell
npm.cmd ci && npm.cmd run dev -- --mode e2e --port 46172 --strictPort
```

Open each link in a **fresh private browser session**. Close all private windows
between runs because a saved game takes precedence over the starting month.

- [Promotion, month 7](http://localhost:46172/?seed=2&month=7&choose=take-the-blame,screenshot-on-the-note,word-with-the-analyst).
  Take the first meeting option. Expect Congratulations and a smooth rise to Team lead.
- [Demotion, month 9](http://localhost:46172/?seed=2&month=9&choose=take-the-blame,screenshot-on-the-note,claim-the-credit,word-with-the-analyst).
  Choose **Blame your capacity on the Senior Analyst** at the meeting.
  Expect a sideways move, a sharper drop and a small jolt back to Junior employee.

In both runs, answer the inbox from the top, file the report and otherwise take
the free option. Take the last way out of any consequence. Attend the meeting,
spend spare actions at your desk and continue through the month-end news.

During travel, try Escape and clicking the desk. Neither should advance play.
When the indicator changes to the new job, **Step out** should work and the new
floor should respond. With reduced motion enabled, the lift should arrive
immediately. Without WebGL, the indicator and text still give the destination.
