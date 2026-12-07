# Phase 6 playtest

Use these three short runs to judge the finished tower. Each starts just before a job
change. For a full run, follow [the climb to the top](playtest.md#the-top-of-floor-3).

## Ride the lift

From the repository root with Node.js 22 or newer, run this in PowerShell 7.

```powershell
npm.cmd ci && npm.cmd run dev -- --mode e2e --port 46172 --strictPort
```

Keep the terminal open while playing. Stop the server with Ctrl+C when finished.
Open each link in a **fresh private browser session**. Close all private windows
between runs because a saved game takes precedence over the starting month.

- [Promotion, month 7](http://localhost:46172/?seed=2&month=7&choose=take-the-blame,screenshot-on-the-note,word-with-the-analyst).
  Take the first meeting option. Expect Congratulations and a smooth rise from the
  grey records office to the oak panelling and amber pendants of Team lead.
- [Second promotion, month 11](http://localhost:46172/?seed=2&month=11&choose=take-the-blame,screenshot-on-the-note,claim-the-credit,word-with-the-analyst,sign-on-a-door,word-with-the-coordinator-2).
  Take the first meeting option. Expect Congratulations and a rise to Middle manager.
  Look for bottle green walls, brass lamps and the patterned red runner.
- [Demotion, month 9](http://localhost:46172/?seed=2&month=9&choose=take-the-blame,screenshot-on-the-note,claim-the-credit,word-with-the-analyst).
  Choose **Blame your capacity on the Senior Analyst** at the meeting.
  Expect a sideways move, a sharper drop and a small jolt back to Junior employee.

In each run, answer the inbox from the top, file the report and otherwise take
the free option. Take the last way out of any consequence. Attend the meeting,
spend spare actions at your desk and continue through the month-end news.

During travel, try Escape and clicking the desk. Neither should advance play.
When the indicator changes to the new job, **Step out** should work and the new
floor should match the landing. Try the meeting label on one run and click the
meeting table itself on another. If the inbox needs an answer first, deal with it.
Open a meeting and check that the panel is readable and the floor waits for an answer.
After the meeting, the remaining actions should work. With reduced motion enabled, the lift should arrive
immediately. Without WebGL, the indicator and text still give the destination.

## Owner decision

Record the verdict in [#173](https://github.com/barnabyg/failureship/issues/173).
The owner chose the members’ club and dropped the view of past decisions on lower floors
(story 89). Only the current floor stays on screen during play.

- **Promotion.** Could you tell which floor you had reached without reading the job title?
  Did each promotion feel worth earning?
- **The ride.** Did the ascent give you time to enjoy the change? Did the demotion feel like
  a loss? Was it clear when you could step out?
- **Navigation.** Did you ever mistake scenery for a place to act, lose a label against the
  background or find a panel hard to read? If so, record the floor and window size.
- **Sharing.** Would you send this version to friends now? Record yes or no. List anything
  that must change before sharing separately from polish that can wait.

The sharing decision is open.
