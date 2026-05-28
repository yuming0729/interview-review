# 面試經驗規劃與復盤系統開發規格書

## 1. 專案概述

本專案是一套協助求職者管理面試流程、整理面試經驗、追蹤待辦事項與累積復盤資料的前端應用。系統以月曆作為主要入口，讓使用者能快速查看不同日期的面試、準備事項與後續行動，並透過心智圖或結構化筆記整理每一場面試的重點。

專案初期以 React 前端單頁應用為主，資料先儲存在瀏覽器 `localStorage`，後續可擴充為後端 API 與資料庫版本。

## 2. 專案目標

- 建立一個可視化的面試時程管理工具。
- 協助使用者記錄每場面試的公司、職缺、階段、狀態與心得。
- 將面試復盤拆成固定分類，方便長期比較與回顧。
- 將復盤結果轉換成具體待辦事項，並顯示在月曆上。
- 作為作品集展示 React 狀態管理、互動 UI、資料建模與前端產品規劃能力。

## 3. 目標使用者

- 正在求職、轉職或準備實習面試的人。
- 需要追蹤多家公司面試進度的人。
- 希望整理面試題目、檢討表現與規劃補強項目的人。
- 想把求職過程系統化管理的工程師或學生。

## 4. 核心使用流程

1. 使用者進入月曆頁。
2. 在指定日期新增面試事件或準備待辦。
3. 點擊面試事件，查看事件摘要。
4. 進入該場面試的復盤頁。
5. 依照分類紀錄面試問題、回答狀況、反思與補強方向。
6. 從復盤內容建立後續行動項目。
7. 回到月曆查看後續行動的日期與完成狀態。

## 5. 功能規格

### 5.1 月曆頁

月曆頁是系統首頁，用來呈現面試與待辦的時間分布。

必要功能：

- 顯示 2026 年各月份月曆。
- 可切換上月、下月與指定月份。
- 在日期格中顯示面試事件與待辦事項。
- 點擊面試事件後，可選擇進入復盤頁。
- 點擊待辦事項後，可查看或編輯待辦內容。

後續擴充：

- 支援新增事件。
- 支援拖曳事件到不同日期。
- 支援依狀態篩選，例如一面、二面、Offer、已婉拒。
- 支援本週、本月待辦摘要。

### 5.2 面試事件管理

面試事件用來記錄單一場面試或求職相關節點。

欄位：

- 事件名稱
- 公司名稱
- 職缺名稱
- 面試日期
- 面試階段
- 面試狀態
- 面試摘要
- 備註

狀態選項：

- 已投遞
- HR 聯絡
- 一面
- 二面
- 技術面
- 主管面
- Offer
- 感謝信
- 已婉拒
- 已取消

必要功能：

- 新增面試事件。
- 編輯面試事件。
- 刪除面試事件。
- 從月曆點擊事件進入復盤頁。

### 5.3 復盤頁

復盤頁用來整理單場面試的經驗與改進方向。

建議分類：

- 公司與職缺理解
- 技術題與系統設計
- 專案經驗表達
- 溝通與情境題
- 自我介紹與履歷
- 待補強能力
- 後續行動

必要功能：

- 顯示面試基本資訊。
- 依分類顯示復盤節點。
- 新增復盤節點。
- 編輯節點標題與內容。
- 刪除節點。
- 從節點建立待辦事項。

心智圖方向：

- MVP 階段可使用分類卡片呈現。
- 進階階段可使用 React Flow 或 D3 tree layout 建立真正的節點式心智圖。
- 節點需支援拖曳、縮放、連線與位置保存。

### 5.4 待辦事項管理

待辦事項用來追蹤面試後的補強計畫。

欄位：

- 待辦標題
- 關聯面試事件
- 分類
- 優先級
- 狀態
- 開始日期
- 截止日期
- 備註

優先級：

- high
- medium
- low

狀態：

- 未開始
- 進行中
- 已完成
- 暫停

必要功能：

- 新增待辦。
- 編輯待辦。
- 刪除待辦。
- 標記完成。
- 在月曆日期中顯示待辦。

### 5.5 搜尋與篩選

後續版本應支援搜尋與篩選，方便資料累積後快速查找。

搜尋條件：

- 公司名稱
- 職缺名稱
- 面試題目
- 復盤內容
- 待辦標題

篩選條件：

- 日期範圍
- 面試狀態
- 面試階段
- 待辦完成狀態
- 優先級

### 5.6 統計儀表板

儀表板用來呈現求職與面試準備狀況。

建議指標：

- 總面試數
- 本月面試數
- 已完成復盤數
- 待辦完成率
- Offer 數
- 最常出現的技術分類
- 最常需要補強的能力

## 6. 資料模型

### 6.1 InterviewEvent

```ts
type InterviewEvent = {
  id: string;
  title: string;
  date: string;
  type: "interview" | "daily";
  status: string;
  company: string;
  jobTitle: string;
  stage: string;
  summary: string;
  note?: string;
};
```

### 6.2 ReviewNode

```ts
type ReviewNode = {
  id: string;
  eventId: string;
  category: string;
  title: string;
  content: string;
  parentId?: string;
  position?: {
    x: number;
    y: number;
  };
};
```

### 6.3 ActionItem

```ts
type ActionItem = {
  id: string;
  eventId: string;
  title: string;
  category: string;
  priority: "high" | "medium" | "low";
  status: "todo" | "doing" | "done" | "paused";
  startDate?: string;
  dueDate?: string;
  note?: string;
};
```

### 6.4 AppState

```ts
type AppState = {
  events: InterviewEvent[];
  reviewNodes: ReviewNode[];
  actionItems: ActionItem[];
};
```

## 7. 頁面規劃

### 7.1 CalendarPage

用途：

- 顯示月曆。
- 顯示面試事件與待辦。
- 提供進入復盤頁的入口。

主要元件：

- MonthSwitcher
- CalendarGrid
- CalendarCell
- EventPill
- ActionPill
- EventDetailModal

### 7.2 ReviewPage / MindMapPage

用途：

- 顯示單場面試復盤。
- 管理復盤節點。
- 建立後續行動。

主要元件：

- ReviewHeader
- CenterTopic
- ReviewCategory
- ReviewNodeCard
- NodeEditor
- ShapePalette

### 7.3 DashboardPage

用途：

- 顯示統計摘要。
- 幫助使用者理解求職進度。

主要元件：

- SummaryCards
- InterviewStatusChart
- ActionCompletionChart
- WeaknessCategoryList

## 8. 技術規格

前端：

- React
- Vite
- CSS Modules 或一般 CSS
- lucide-react

狀態管理：

- MVP 使用 `useState` 與 `localStorage`
- 後續可改用 Zustand、Redux Toolkit 或 React Query

資料儲存：

- MVP：localStorage
- 進階：Node.js API + SQLite / PostgreSQL

心智圖技術選項：

- MVP：HTML + CSS + SVG
- 進階：React Flow
- 複雜樹狀布局：D3 tree layout

## 9. 開發階段

### Phase 1：MVP

- 建立 Vite + React 專案。
- 完成月曆頁。
- 完成面試事件 demo 資料顯示。
- 完成復盤頁。
- 完成復盤節點新增、編輯、刪除。
- 完成基本 CSS。

### Phase 2：資料可操作

- 新增面試事件表單。
- 編輯與刪除面試事件。
- 新增待辦事項。
- 待辦完成狀態切換。
- 使用 localStorage 保存資料。

### Phase 3：使用體驗強化

- 新增事件詳情側欄。
- 新增搜尋與篩選。
- 新增復盤模板。
- 加入表單驗證。
- 改善 RWD 與小螢幕體驗。

### Phase 4：進階心智圖

- 導入 React Flow。
- 支援節點拖曳。
- 支援節點連線。
- 支援展開與收合。
- 保存節點位置。

目前完成狀態：

- 已導入 `@xyflow/react` 作為心智圖畫布。
- 已支援畫布縮放、平移、MiniMap 與控制工具。
- 已將中心主題、復盤分類與復盤節點改為 React Flow 節點。
- 已支援拖曳復盤節點，並將節點座標保存到 `localStorage`。
- 已支援從分類節點新增復盤節點。
- 已支援透過連線更新復盤節點的父節點。
- 展開與收合尚未實作，建議下一階段加入節點群組收合功能。

### Phase 5：作品集完整化

- 新增統計儀表板。
- 新增 Markdown 匯出。
- 撰寫 README。
- 補充截圖與使用說明。
- 部署到 Vercel 或 Netlify。

## 10. 驗收標準

MVP 驗收：

- 使用者可以在月曆看到面試事件。
- 使用者可以點擊面試事件並進入復盤頁。
- 使用者可以新增、編輯與刪除復盤節點。
- 使用者可以返回月曆頁。
- 專案可透過 `npm run dev` 啟動。
- 專案可透過 `npm run build` 成功編譯。

Phase 2 驗收：

- 使用者新增的面試事件在重新整理後仍存在。
- 待辦事項可以新增、編輯、刪除與標記完成。
- 待辦事項會出現在對應日期的月曆格中。

Phase 4 驗收：

- 使用者可以拖曳心智圖節點。
- 節點位置重新整理後仍能保存。
- 節點連線會跟著位置變動。
- 心智圖畫面不會出現嚴重重疊。

## 11. 未來擴充方向

- 帳號登入與雲端同步。
- 多份求職計畫管理。
- 面試題庫管理。
- AI 協助整理面試心得。
- AI 產生補強計畫。
- 匯出 PDF。
- Google Calendar 同步。
- 行動版介面優化。
