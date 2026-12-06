function formatDate(value, showYear = true) {
    const date = new Date(value + "T00:00:00");
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = ["日", "月", "火", "水", "木", "金", "土"][date.getDay()];

    return `${showYear ? year + "年" : ""}${month}月${day}日（${weekday}）`;
}

fetch("events.json")
    .then(response => response.json())
    .then(events => {
        document.querySelectorAll(".event-list").forEach(container => {
			const limit = container.dataset.limit;
			const detailed = !limit;
			const trialOnly = container.dataset.trial === "true";

			const filteredEvents = trialOnly
				? events.filter(event =>
					event.tags?.includes("体験参加可") &&
					!event.tags?.includes("体験参加不可")
				)
				: events;

			const displayedEvents = limit
				? filteredEvents.slice(0, Number(limit))
				: filteredEvents;

            container.innerHTML = displayedEvents.map(event => {
                const multipleDays = event.endDate && event.endDate !== event.date;

                const dateText = multipleDays
                    ? `${formatDate(event.date)}〜${formatDate(
                        event.endDate,
                        event.date.slice(0, 4) !== event.endDate.slice(0, 4)
                    )}`
                    : formatDate(event.date);

                const tags = event.tags ?? [
                    multipleDays ? "宿泊" : "日帰り"
                ];

                return `
                    <div class="event-item" ${detailed ? `id="event-${event.id}"` : ""}>

                        <h3>
                            ${event.title}
                            <span class="event-date">${dateText}</span>

                            <span class="event-tags">
                                ${tags.map(tag => `
                                    <span class="event-tag" data-tag="${tag}">${tag}</span>
                                `).join("")}
                            </span>
                        </h3>

                        <div class="event-body">
                            <div class="event-text">

                                ${detailed && event.description ? `
                                    <p class="event-description">${event.description}</p>
                                ` : ""}

                                <div class="event-information">
                                    <p>集合時間：<span>${event.time}</span></p>
                                    <p>活動場所：<span>${event.place}</span></p>
									<p>参加費：<span>${event.fee}</span></p>

                                    ${detailed && event.meeting && event.meeting.trim() !== event.place.trim() ? `
                                        <p>集合場所：<span>${event.meeting}</span></p>
                                    ` : ""}
                                </div>

                                ${detailed && event.schedule?.length ? `
                                    <h4>スケジュール</h4>
                                    <div class="event-schedule">
                                        ${event.schedule.map(item => `
                                            <p>${item}</p>
                                        `).join("")}
                                    </div>
                                ` : ""}

                            </div>

                            ${detailed && event.image ? `
                                <img class="event-image"
                                     src="${event.image}"
                                     alt="${event.title}"
                                     loading="lazy">
                            ` : ""}
                        </div>

                        ${!detailed ? `
                            <a class="common-button event-detail-button"
                               href="event.html#event-${event.id}">
                                詳細
                            </a>
                        ` : ""}

                    </div>
                `;
            }).join("");
        });

        if (location.hash) {
            const target = document.getElementById(location.hash.slice(1));

            if (target) {
                target.scrollIntoView({
                    behavior: "instant",
                    block: "center"
                });
            }
        }
    })
    .catch(error => console.error("活動予定の読み込みエラー:", error));