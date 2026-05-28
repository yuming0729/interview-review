import { useEffect, useState } from "react";
import CalendarPage from "./calendar";
import MindMapPage from "./mindmap";
import "./style.css";

const STORAGE_KEY = "interview-review-app-state-v1";

const demoEvents = [
  {
    id: "event-taishin-20260526",
    title: "台新面試",
    date: "2026-05-26",
    type: "interview",
    status: "已完成",
    company: "台新",
    jobTitle: "資訊系統 / 後端工程師",
    stage: "第一關",
    summary: "整理技術題、專案經驗與後續改善項目。",
  },
  {
    id: "event-itri-20260518",
    title: "工研院面試",
    date: "2026-05-18",
    type: "interview",
    status: "已完成",
    company: "工研院",
    jobTitle: ".NET 後端工程師",
    stage: "第一關",
    summary: "整理 SQL、MVC、系統設計與面試回饋。",
  },
];

const demoNodes = [
  {
    id: "node-1",
    eventId: "event-taishin-20260526",
    category: "公司與職缺理解",
    title: "補強金融業務理解",
    content: "整理公司產品、部門角色、職缺要求，讓回答更貼近實際工作。",
    parentId: "category-company",
    position: { x: 60, y: 110 },
  },
  {
    id: "node-2",
    eventId: "event-taishin-20260526",
    category: "技術題與系統設計",
    title: "複習 SQL JOIN 與 API 設計",
    content: "把面試中卡住的題目拆成範例，補上查詢邏輯與邊界情境。",
    parentId: "category-tech",
    position: { x: 60, y: 260 },
  },
];

const demoActions = [
  {
    id: "action-1",
    eventId: "event-taishin-20260526",
    title: "複習 SQL JOIN 題型",
    startDate: "2026-05-27",
    dueDate: "2026-05-27",
    status: "進行中",
  },
];

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  return {
    events: demoEvents,
    nodes: demoNodes,
    actions: demoActions,
  };
}

export default function App() {
  const [page, setPage] = useState("calendar");
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [appState, setAppState] = useState(loadInitialState);
  const { events, nodes, actions } = appState;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  }, [appState]);

  const selectedEvent = events.find((event) => event.id === selectedEventId);

  function goToMindMap(eventId) {
    setSelectedEventId(eventId);
    setPage("mindmap");
  }

  function goBackCalendar() {
    setPage("calendar");
  }

  return (
    <>
      {page === "calendar" && (
        <CalendarPage
          events={events}
          actions={actions}
          setEvents={(updater) =>
            setAppState((prev) => ({
              ...prev,
              events: typeof updater === "function" ? updater(prev.events) : updater,
            }))
          }
          onOpenMindMap={goToMindMap}
        />
      )}

      {page === "mindmap" && selectedEvent && (
        <MindMapPage
          event={selectedEvent}
          nodes={nodes}
          setNodes={(updater) =>
            setAppState((prev) => ({
              ...prev,
              nodes: typeof updater === "function" ? updater(prev.nodes) : updater,
            }))
          }
          actions={actions}
          setActions={(updater) =>
            setAppState((prev) => ({
              ...prev,
              actions: typeof updater === "function" ? updater(prev.actions) : updater,
            }))
          }
          onBack={goBackCalendar}
        />
      )}
    </>
  );
}
