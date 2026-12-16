# StuTechSite

A web-based dashboard for displaying the weekly Student Tech schedule, including daily shifts, current staffing, and who is currently in the office.

The current implementation started as an AI-generated prototype created by Nic to establish the desired appearance and functionality. The goal of this project is to clean up, refactor, and expand upon that prototype to create a reliable, maintainable scheduling application.

## Project structure

- `index.html` — page content and script/style references
- `css/style.css` — all page styling
- `js/roster.js` — weekly employee shift data
- `js/weather.js` — College Station weather lookup
- `js/app.js` — clock, schedule display, timeline, and pagination

## Updating the roster

Edit `js/roster.js`.

Each shift uses this format:

```js
["Employee name", startMinutes, endMinutes]
```

Times are minutes after midnight. For example:

- `480` = 8:00 AM
- `540` = 9:00 AM
- `780` = 1:00 PM
- `1020` = 5:00 PM

The day keys are `Mon`, `Tue`, `Wed`, `Thu`, and `Fri`.

# Design Reference

The following screenshots represent the intended appearance and general layout of the application. They should be used as a visual reference during development, but the implementation can be improved as needed.

<img width="1126" height="1079" alt="image" src="https://github.com/user-attachments/assets/5d6a4fce-355d-4835-a032-17b2ab8722b5" /> 

<img width="1128" height="1078" alt="image" src="https://github.com/user-attachments/assets/e06a2930-ed11-4751-bfc4-9314e94e2b90" />

---

### Future feature ideas:

**<ins> Improved visual dashboard </ins>**
    - Add a more polished display with current staffing, upcoming shifts, and a clearer timeline.

**<ins> Weekly schedule view </ins>**
    - Allow the display to show the entire week's schedule instead of only today's shifts.

**<ins> Shift countdown </ins>**
    - Show things like "Justin starts in 15 minutes" or "2 employees currently working."


**<ins> Application health monitoring </ins>**
    - Show whether roster data loaded successfully, when it was last updated, and whether external services are available.
