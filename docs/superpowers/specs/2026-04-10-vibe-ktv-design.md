# Vibe KTV — 設計文件

**日期：** 2026-04-10  
**專案：** vibe-ktv  
**狀態：** 已確認

---

## 概念

活動現場互動遊戲。播放《王老先生有塊地》，每位參與者用手機加入，系統隨機分配一隻動物。歌詞唱到對應動物時，該手機螢幕爆閃 + 播放動物叫聲。手機螢幕本身作為氣氛燈，照亮整個場地。

---

## 頁面設計

### 加入頁 `/`
- 掃 QR Code 進入
- 輸入名字（可選）
- 系統隨機分配動物，跳轉遊戲頁

### 遊戲頁 `/play`
- 手機全螢幕氣氛燈
- 顯示：動物 emoji + 名字 + 當前歌詞（高亮顯示進行中的句子）
- 平時：A 風格（全螢幕彩虹顏色輪播，緩慢漸變）
- 觸發時：B 風格（爆閃 3 次，使用動物對應顏色）+ 播放叫聲
- 觸發後 3 秒回復彩虹輪播

### 主持人頁 `/host`
- 顯示所有在線玩家及其動物
- 大「開始」按鈕 → 倒數 3 秒 → 音樂自動播放
- 歌詞 cue 點自動觸發對應動物
- 每個動物保留手動補發按鈕（應急）
- 顯示播放進度條

---

## 動物系統

歌曲中的動物，每隻有固定顏色和叫聲：

| 動物 | Emoji | 顏色 | 叫聲 |
|------|-------|------|------|
| 牛   | 🐄    | 橘黃 #FF8C00 | 哞～ |
| 豬   | 🐷    | 粉紅 #FF69B4 | 噗噗 |
| 雞   | 🐔    | 金黃 #FFD700 | 咕咕 |
| 羊   | 🐑    | 白紫 #DDA0DD | 咩咩 |
| 鴨   | 🦆    | 青藍 #00CED1 | 呱呱 |
| 馬   | 🐴    | 深紫 #9370DB | 嘶～ |

---

## 同步機制

1. 主持人端用 HTML5 Audio 播放 MP3
2. `timeupdate` 事件每秒檢查播放時間
3. 對照 cue 點時間表，到點發送 Socket.io 事件 `trigger:{animal}`
4. 持有該動物的所有手機收到事件後觸發效果
5. 主持人可隨時手動補發（應急覆蓋）

### Cue 點時間表（初始值，可由主持人調整）

```js
const cues = {
  cow:     [12, 45],
  pig:     [18, 51],
  chicken: [24, 57],
  sheep:   [30, 63],
  duck:    [36, 69],
  horse:   [42, 75],
}
```

---

## 技術架構

- **後端：** Node.js + Express + Socket.io
- **前端：** 純 HTML/CSS/JS（手機瀏覽器直接跑，免安裝）
- **音效：** Web Audio API（動物叫聲）+ HTML5 Audio（背景音樂）
- **部署：** 本機跑 `node server.js`，手機連同一 WiFi 掃 QR Code 加入

---

## 檔案結構

```
vibe-ktv/
├── server.js
├── package.json
├── public/
│   ├── index.html         # 加入頁
│   ├── play.html          # 遊戲頁（手機氣氛燈）
│   ├── host.html          # 主持人控制台
│   ├── style.css
│   └── sounds/
│       ├── cow.mp3
│       ├── pig.mp3
│       ├── chicken.mp3
│       ├── sheep.mp3
│       ├── duck.mp3
│       └── horse.mp3
└── 王老先生有塊地.mp3      # 已下載
```

---

## Socket.io 事件

| 事件 | 方向 | 說明 |
|------|------|------|
| `join` | client → server | 玩家加入，帶名字 |
| `assigned` | server → client | 回傳分配的動物 |
| `player-list` | server → all | 廣播更新玩家列表 |
| `start` | host → server | 開始倒數並播歌 |
| `countdown` | server → all | 倒數 3,2,1 |
| `play` | server → all | 開始播放 |
| `trigger` | server → all | 觸發動物效果，帶 `{animal}` |
| `manual-trigger` | host → server | 主持人手動觸發 |
