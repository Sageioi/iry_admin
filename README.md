Dashboard guidelines
 · MD
# Metrics Dashboard: Frontend Guidelines
 
## 1. Purpose
 
Build an admin dashboard that shows per-user content metrics (cards, images, videos), a list of users with a date, and overall totals. The data comes from three API calls in `App.jsx`:
 
```jsx
api.get_user_info(setInfo),
api.metrics(setMetrics, metrics_body),
api.activity(setActivity, activity_body),
```
 
| API call | State | Response (from the console logs) |
|---|---|---|
| `api.get_user_info` | `info` | Array of `[username, date]` pairs |
| `api.metrics` | `metrics` | `card_metrics`, `image_metrics`, `video_metrics` objects |
| `api.activity` | `activity` | Totals: `{ users, card, memory }` (counts of users, cards and memories) |
 
`metrics` and `activity` take a request body (`metrics_body`, `activity_body`). Check whether these carry a date range or filters, because they change what the numbers mean.
 
---
 
## 2. Data Sources
 
### 2.1 Metrics object (per-user usage), from `api.metrics`
 
```json
{
  "card_metrics":  { "Tega the Technologist": 2, "mega1234": 2 },
  "image_metrics": { "Tega the Technologist": 0, "mega1234": 0 },
  "video_metrics": { "Tega the Technologist": 1, "mega1234": 0 }
}
```
 
- Three metric groups: `card_metrics`, `image_metrics`, `video_metrics`.
- Each group is an object keyed by **username**, with an integer count as the value.
- Usernames are the join key across all three groups.
- A user may have `0` in a group. Zero is a valid value and must still be displayed.
 
### 2.2 Users and dates (array of pairs), from `api.get_user_info`
 
```json
[
  ["Tega the Technologist", "2026-11-29"],
  ["mega1234", "2026-11-29"]
]
```
 
- An array of `[username, date]` tuples. Date format is `YYYY-MM-DD`.
- **This array grows** as more users or records are added (currently length 2). Never hardcode the length or index positions.
- `get_user_info` returns the username and a date per user, so this is the **user list** and the source of truth for which users exist. The date is user-level info (likely signup or last-active date); confirm which and label the column accordingly.
 
### 2.3 Totals (summary counts), from `api.activity`
 
```json
{ "users": 2, "memory": 1, "card": 4 }
```
 
- `users`: total number of users.
- `card`: total cards. It equals the sum of `card_metrics` (2 + 2 = 4).
- `memory`: total memories (returned by `api.activity` alongside users and cards).
- There are no `image` or `video` totals here. Compute them on the client by summing `image_metrics` and `video_metrics`, or ask the backend to add them.
 
---
 
## 3. Growth Behaviour (important)
 
Everything on the dashboard must scale as data increases:
 
| Data | What grows | Frontend implication |
|---|---|---|
| Users/dates array | More `[username, date]` pairs | Render the list with `.map()`, add pagination or virtual scrolling past about 20 rows |
| `card_metrics`, `image_metrics`, `video_metrics` | More username keys, higher counts | Build rows with `Object.keys()` or `Object.entries()`; never reference users by name |
| Totals object | Higher numbers | Format with thousands separators (`1,234`); stat cards must not break on wide numbers |
 
Rules:
 
1. No hardcoded usernames, indexes or counts.
2. Treat the **users array** as the source of truth for which users exist, and look up their metrics by username.
3. If a user appears in one source but not another, default the missing metric to `0`.
4. Re-fetch or poll so counts update. Suggested interval is 30 to 60 seconds, or a manual Refresh button.
 
---
 
## 4. Normalising the Data
 
Merge the sources into one array of rows for the table and charts:
 
```js
const rows = usersWithDates.map(([username, date]) => ({
  username,
  date,
  cards:  metrics.card_metrics?.[username]  ?? 0,
  images: metrics.image_metrics?.[username] ?? 0,
  videos: metrics.video_metrics?.[username] ?? 0,
}));
 
const totals = {
  users:  summary.users,
  cards:  summary.card,
  memory: summary.memory,
  images: rows.reduce((s, r) => s + r.images, 0),
  videos: rows.reduce((s, r) => s + r.videos, 0),
};
```
 
Example result:
 
| username | date | cards | images | videos |
|---|---|---|---|---|
| Tega the Technologist | 2026-11-29 | 2 | 0 | 1 |
| mega1234 | 2026-11-29 | 2 | 0 | 0 |
 
---
 
## 5. Dashboard Layout
 
### 5.1 Top row: stat cards
 
Show one card per total, each with a label, a large number and an icon.
 
- **Users** (`summary.users`)
- **Cards** (`summary.card`)
- **Memory** (`summary.memory`)
- **Images** (computed)
- **Videos** (computed)
 
### 5.2 Middle row: charts
 
- **Grouped bar chart**: x-axis is username, with three bars per user (cards, images, videos).
- **Doughnut chart**: share of total content by type (cards vs images vs videos).
- Optional **line chart**: records per date, built from the dates array.
 
Suggested libraries: Recharts or Chart.js (both work with React).
 
### 5.3 Bottom: user table
 
| Column | Source | Notes |
|---|---|---|
| Username | users array | Truncate long names with a tooltip |
| Date | users array | Format as `29 Nov 2026`, keep ISO value for sorting |
| Cards | `card_metrics` | Right-aligned number |
| Images | `image_metrics` | Right-aligned number |
| Videos | `video_metrics` | Right-aligned number |
 
Features: sort by any column, search by username, pagination.
 
---
 
## 6. UI States
 
- **Loading**: skeleton placeholders for stat cards, charts and table rows.
- **Empty** (no users): show "No data yet" with a short explanation. Do not render empty charts.
- **Error**: show a message with a Retry button. Do not leave the page blank.
- **Zero values**: show `0`, not `-` or blank. A chart bar of 0 is correct.
 
---
 
## 7. Implementation Notes
 
- The three calls already run together. Track loading and error state **per call** (`info`, `metrics`, `activity`), so one failing call shows a warning on its own section instead of blanking the whole dashboard.
- Since `api.metrics` and `api.activity` take a body, re-call them when the body changes (for example a date-range picker) and put those values in the effect dependency list.
- Remove the `console.log` calls in `App.jsx` before release.
- Keep the data logic (merging, totals) in a hook such as `useDashboardData()`, separate from the display components.
- Use `useMemo` for the merged rows and totals so they recompute only when data changes.
- Make the layout responsive: stat cards in a 5, then 2, then 1 column grid; the table scrolls horizontally on mobile.
- Accessibility: add text alternatives or data tables for charts, and don't rely on colour alone to tell the three content types apart.
 
---
