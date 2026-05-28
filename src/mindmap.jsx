import { memo, useCallback, useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const INTERVIEW_CATEGORIES = [
  { id: "category-company", label: "公司與職缺理解", position: { x: 360, y: 30 } },
  { id: "category-tech", label: "技術題與系統設計", position: { x: 360, y: 170 } },
  { id: "category-project", label: "專案經驗表達", position: { x: 360, y: 310 } },
  { id: "category-communication", label: "溝通與情境題", position: { x: 760, y: 30 } },
  { id: "category-weakness", label: "待補強能力", position: { x: 760, y: 170 } },
  { id: "category-action", label: "後續行動", position: { x: 760, y: 310 } },
];

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getCategoryId(category) {
  return INTERVIEW_CATEGORIES.find((item) => item.label === category)?.id ?? "category-action";
}

function getCategoryLabel(categoryId) {
  return INTERVIEW_CATEGORIES.find((item) => item.id === categoryId)?.label ?? "後續行動";
}

function buildFlow(event, eventNodes, handlers) {
  const rootId = `event-${event.id}`;
  const flowNodes = [
    {
      id: rootId,
      type: "rootNode",
      position: { x: 40, y: 170 },
      data: {
        title: event.title,
        subtitle: `${event.company} · ${event.jobTitle}`,
        date: event.date,
      },
      draggable: false,
    },
    ...INTERVIEW_CATEGORIES.map((category) => ({
      id: category.id,
      type: "categoryNode",
      position: category.position,
      draggable: false,
      data: {
        label: category.label,
        onAdd: () => handlers.addNode(category.label, category.id),
      },
    })),
    ...eventNodes.map((node, index) => ({
      id: node.id,
      type: "reviewNode",
      position: node.position ?? {
        x: index % 2 === 0 ? 60 : 1080,
        y: 500 + Math.floor(index / 2) * 170,
      },
      data: {
        node,
        onUpdate: handlers.updateNode,
        onDelete: handlers.deleteNode,
      },
    })),
  ];

  const categoryEdges = INTERVIEW_CATEGORIES.map((category) => ({
    id: `${rootId}-${category.id}`,
    source: rootId,
    target: category.id,
    animated: false,
    type: "smoothstep",
  }));

  const reviewEdges = eventNodes.map((node) => ({
    id: `${node.parentId ?? getCategoryId(node.category)}-${node.id}`,
    source: node.parentId ?? getCategoryId(node.category),
    target: node.id,
    animated: false,
    type: "smoothstep",
  }));

  return {
    nodes: flowNodes,
    edges: [...categoryEdges, ...reviewEdges],
  };
}

export default function MindMapPage({ event, nodes, setNodes, onBack }) {
  const eventNodes = useMemo(
    () => nodes.filter((node) => node.eventId === event.id),
    [event.id, nodes],
  );

  const handlers = useMemo(
    () => ({
      addNode: (category, parentId) => {
        const newNode = {
          id: uid("node"),
          eventId: event.id,
          category,
          title: "新增節點",
          content: "寫下面試中的觀察、問題或改進方向。",
          parentId,
          position: {
            x: parentId.startsWith("category-") ? 1080 : 900,
            y: 90 + eventNodes.length * 90,
          },
        };

        setNodes((prev) => [...prev, newNode]);
      },
      updateNode: (id, patch) => {
        setNodes((prev) =>
          prev.map((node) => (node.id === id ? { ...node, ...patch } : node)),
        );
      },
      deleteNode: (id) => {
        setNodes((prev) => prev.filter((node) => node.id !== id));
      },
    }),
    [event.id, eventNodes.length, setNodes],
  );

  const flow = useMemo(
    () => buildFlow(event, eventNodes, handlers),
    [event, eventNodes, handlers],
  );

  const onNodesChange = useCallback(
    (changes) => {
      const positionChanges = changes.filter(
        (change) =>
          change.type === "position" &&
          change.position &&
          eventNodes.some((node) => node.id === change.id),
      );

      if (positionChanges.length === 0) return;

      setNodes((prev) =>
        prev.map((node) => {
          const change = positionChanges.find((item) => item.id === node.id);
          return change ? { ...node, position: change.position } : node;
        }),
      );
    },
    [eventNodes, setNodes],
  );

  const onConnect = useCallback(
    (connection) => {
      if (!connection.source || !connection.target) return;
      if (connection.source.startsWith("event-")) return;
      if (connection.target.startsWith("category-")) return;

      setNodes((prev) =>
        prev.map((node) =>
          node.id === connection.target
            ? {
                ...node,
                parentId: connection.source,
                category: connection.source.startsWith("category-")
                  ? getCategoryLabel(connection.source)
                  : node.category,
              }
            : node,
        ),
      );

    },
    [setNodes],
  );

  return (
    <div className="mindmap-page">
      <header className="topbar">
        <div className="left-tools">
          <button onClick={onBack}>返回月曆</button>
          <div>
            <h1>{event.title}</h1>
            <p>{event.company} · {event.jobTitle} · {event.date}</p>
          </div>
        </div>
      </header>

      <main className="flow-page">
        <section className="flow-toolbar">
          <div>
            <strong>進階心智圖</strong>
            <span>可拖曳節點、縮放畫布、建立連線，節點位置會自動保存。</span>
          </div>
          <button onClick={() => handlers.addNode("後續行動", "category-action")}>
            新增行動節點
          </button>
        </section>

        <section className="flow-canvas">
          <ReactFlow
            nodes={flow.nodes}
            edges={flow.edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onConnect={onConnect}
            fitView
            minZoom={0.35}
            maxZoom={1.4}
          >
            <MiniMap pannable zoomable />
            <Controls />
            <Background gap={22} size={1} />
          </ReactFlow>
        </section>
      </main>
    </div>
  );
}

const RootNode = memo(function RootNode({ data }) {
  return (
    <div className="flow-node root-flow-node">
      <Handle type="source" position={Position.Right} />
      <span>面試復盤</span>
      <strong>{data.title}</strong>
      <small>{data.subtitle}</small>
      <small>{data.date}</small>
    </div>
  );
});

const CategoryNode = memo(function CategoryNode({ data }) {
  return (
    <div className="flow-node category-flow-node">
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <div className="flow-node-title">
        <strong>{data.label}</strong>
        <button onClick={data.onAdd}>新增</button>
      </div>
    </div>
  );
});

const ReviewNode = memo(function ReviewNode({ data }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    title: data.node.title,
    content: data.node.content,
  });

  function save() {
    data.onUpdate(data.node.id, draft);
    setEditing(false);
  }

  return (
    <div className="flow-node review-flow-node">
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />

      {editing ? (
        <>
          <input
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          />
          <textarea
            value={draft.content}
            rows={4}
            onChange={(event) => setDraft({ ...draft, content: event.target.value })}
          />
          <div className="flow-node-actions">
            <button onClick={() => setEditing(false)}>取消</button>
            <button onClick={save}>儲存</button>
          </div>
        </>
      ) : (
        <>
          <span>{data.node.category}</span>
          <strong>{data.node.title}</strong>
          <p>{data.node.content}</p>
          <div className="flow-node-actions">
            <button
              onClick={() => {
                setDraft({
                  title: data.node.title,
                  content: data.node.content,
                });
                setEditing(true);
              }}
            >
              編輯
            </button>
            <button onClick={() => data.onDelete(data.node.id)}>刪除</button>
          </div>
        </>
      )}
    </div>
  );
});

const nodeTypes = {
  rootNode: RootNode,
  categoryNode: CategoryNode,
  reviewNode: ReviewNode,
};
