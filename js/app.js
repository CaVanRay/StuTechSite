/*
 * APPLICATION
 *
 * Handles the live clock, current/next shift information, schedule timeline,
 * employee pagination, and page refresh intervals.
 */

(function () {
    "use strict";

    var currentPage = 0;
    var ITEMS_PER_PAGE = 6;
    var TIME_ZONE = "America/Chicago";

    function el(id) {
        return document.getElementById(id);
    }

    // Format dates and times consistently in Central Time.
    function local(date, options) {
        return date.toLocaleString(
            "en-US",
            Object.assign({ timeZone: TIME_ZONE }, options)
        );
    }

    function dateKey(date) {
        return ["year", "month", "day"]
            .map(function (part) {
                var options = {};
                options[part] = part === "year" ? "numeric" : "2-digit";
                return local(date, options);
            })
            .join("-");
    }

    // Convert minutes after midnight into a readable time.
    function formatTime(minutes) {
        var hour = Math.floor(minutes / 60);

        return (
            (hour % 12 || 12) +
            ":" +
            ("0" + (minutes % 60)).slice(-2) +
            (hour < 12 ? " AM" : " PM")
        );
    }

    function createNode(tag, className, text) {
        var element = document.createElement(tag);
        element.className = className || "";
        element.textContent = text || "";
        return element;
    }

    function getTodayShifts(date) {
        if (typeof week === "undefined") {
            return [];
        }

        return week[local(date, { weekday: "short" })] || [];
    }

    function renderHourLabels(start, end) {
        var scale = el("hours");
        scale.textContent = "";

        for (var tick = start; tick <= end; tick += 60) {
            var hour = tick / 60;
            var label = hour === 12
                ? "Noon"
                : String(hour % 12 || 12);

            if (tick === start || tick === end) {
                label += hour < 12 ? " AM" : " PM";
            }

            scale.appendChild(createNode("span", "", label));
        }
    }

    function renderEmployeeRow(name, shifts, start, end) {
        var row = createNode("div", "row");
        var head = createNode("div", "rowhead");
        var periods = createNode("div", "periods");
        var track = createNode("div", "track");

        // Set the spacing of the timeline's vertical hour markers.
        track.style.backgroundSize = (6000 / (end - start)) + "% 100%";

        head.appendChild(createNode("b", "", name));

        shifts
            .filter(function (shift) {
                return shift[0] === name;
            })
            .sort(function (a, b) {
                return a[1] - b[1];
            })
            .forEach(function (shift) {
                var segment = createNode("span", "bar");

                segment.style.left =
                    ((shift[1] - start) * 100 / (end - start)) + "%";

                segment.style.width =
                    ((shift[2] - shift[1]) * 100 / (end - start)) + "%";

                track.appendChild(segment);

                periods.appendChild(
                    createNode(
                        "span",
                        "period",
                        formatTime(shift[1]) + " – " + formatTime(shift[2])
                    )
                );
            });

        head.appendChild(periods);
        row.appendChild(head);
        row.appendChild(track);

        return row;
    }

    function render() {
        var now = new Date();
        var timeParts = local(now, {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        }).split(":");

        var currentMinutes =
            (Number(timeParts[0]) % 24) * 60 + Number(timeParts[1]);

        var shifts = getTodayShifts(now);

        el("date").textContent = local(now, {
            weekday: "long",
            month: "long",
            day: "numeric"
        });

        el("clock").textContent = local(now, {
            hour: "numeric",
            minute: "2-digit"
        });

        var names = Array.from(new Set(shifts.map(function (shift) {
            return shift[0];
        })));

        var activeNames = names.filter(function (name) {
            return shifts.some(function (shift) {
                return (
                    shift[0] === name &&
                    shift[1] <= currentMinutes &&
                    currentMinutes < shift[2]
                );
            });
        });

        var nextShift = shifts
            .filter(function (shift) {
                return shift[1] > currentMinutes;
            })
            .sort(function (a, b) {
                return a[1] - b[1];
            })[0];

        el("current").textContent =
            activeNames.join("   ·   ") ||
            "No one scheduled";

        el("next").textContent = nextShift
            ? "Next start · " + nextShift[0] + " at " + formatTime(nextShift[1])
            : "";

        // Clear the previous timeline before drawing today's schedule.
        el("rows").textContent = "";

        var start = Math.min.apply(
            null,
            [480].concat(shifts.map(function (shift) {
                return Math.floor(shift[1] / 60) * 60;
            }))
        );

        var end = Math.max.apply(
            null,
            [1020].concat(shifts.map(function (shift) {
                return Math.ceil(shift[2] / 60) * 60;
            }))
        );

        renderHourLabels(start, end);

        var totalPages = Math.max(1, Math.ceil(names.length / ITEMS_PER_PAGE));
        var visibleNames = names.slice(
            (currentPage % totalPages) * ITEMS_PER_PAGE,
            ((currentPage % totalPages) + 1) * ITEMS_PER_PAGE
        );

        visibleNames.forEach(function (name) {
            el("rows").appendChild(
                renderEmployeeRow(name, shifts, start, end)
            );
        });

        el("page").textContent = totalPages > 1
            ? "Page " + (currentPage % totalPages + 1) + " / " + totalPages
            : "";
    }

    function initialize() {
        el("status").textContent =
            typeof week === "undefined"
                ? "Roster file unavailable"
                : "Library IT · Daily schedule";

        render();

        if (typeof window.updateWeather === "function") {
            window.updateWeather();
            window.setInterval(window.updateWeather, 15 * 60 * 1000);
        }

        // Rotate through employee pages every 15 seconds.
        window.setInterval(function () {
            currentPage++;
            render();
        }, 15 * 1000);

        // Reload periodically so the display stays fresh.
        window.setTimeout(function () {
            window.location.reload();
        }, 5 * 60 * 1000);

        // Keep the clock and current/next shift information current.
        window.setInterval(render, 30 * 1000);
    }

    initialize();
})();
