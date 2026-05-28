import { useMemo, useState } from "react";

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

function pad(n) {
  return String(n).padStart(2, "0");
}

function formatDate(year, month, day) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

function getCalendarCells(year, month) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = getDaysInMonth(year, month);
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, date: formatDate(year, month, day) });
  }

  while (cells.length < 42) cells.push(null);
  return cells;
}

export default function CalendarPage({ events, actions, onOpenMindMap }) {
  const [month, setMonth] = useState(5);
  const [pendingEvent, setPendingEvent] = useState(null);
  const year = 2026;
  const cells = useMemo(() => getCalendarCells(year, month), [month]);

  const itemsByDate = useMemo(() => {
    const map = {};

    events.forEach((event) => {
      if (!map[event.date]) map[event.date] = [];
      map[event.date].push({ kind: "event", ...event });
    });

    actions.forEach((action) => {
      const date = action.startDate || action.dueDate;
      if (!date) return;
      if (!map[date]) map[date] = [];
      map[date].push({ kind: "action", ...action });
    });

    return map;
  }, [events, actions]);

  function handleClickEvent(item) {
    if (item.kind === "event") {
      setPendingEvent(item);
      return;
    }

    setPendingEvent(events.find((event) => event.id === item.eventId));
  }

  function confirmJump() {
    if (!pendingEvent) return;
    onOpenMindMap(pendingEvent.id);
    setPendingEvent(null);
  }

  return (
    <div className="page">
      {pendingEvent && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2>前往面試復盤？</h2>
            <p>你選擇了「{pendingEvent.title}」，是否開啟心智圖檢視？</p>

            <div className="modal-actions">
              <button onClick={() => setPendingEvent(null)}>取消</button>
              <button className="primary-btn" onClick={confirmJump}>
                開啟復盤
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="topbar">
        <div className="left-tools">
          <button onClick={() => setMonth(5)}>今天</button>
          <button onClick={() => setMonth((m) => Math.max(1, m - 1))}>上月</button>
          <button onClick={() => setMonth((m) => Math.min(12, m + 1))}>下月</button>

          <div>
            <h1>{year} 年 {month} 月</h1>
            <p>面試事件與待辦事項月曆</p>
          </div>
        </div>

        <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1} 月
            </option>
          ))}
        </select>
      </header>

      <main className="calendar-page">
        <div className="weekday-row">
          {WEEKDAYS.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        <div className="calendar-grid">
          {cells.map((cell, index) => {
            if (!cell) return <div key={index} className="day-cell muted" />;

            const items = itemsByDate[cell.date] || [];

            return (
              <div key={cell.date} className="day-cell">
                <div className="day-number">{cell.day}</div>

                <div className="event-list">
                  {items.map((item) => (
                    <button
                      key={`${item.kind}-${item.id}`}
                      className={item.kind === "event" ? "event-pill" : "action-pill"}
                      onClick={() => handleClickEvent(item)}
                    >
                      {item.kind === "event" ? item.title : `待辦：${item.title}`}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
