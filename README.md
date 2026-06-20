# イベントカレンダー

企画者向けイベント管理・競合チェックカレンダー（Next.js + Supabase）

## セットアップ

### 1. Node.js をインストール

https://nodejs.org/ja/ から LTS 版をインストールしてください。

### 2. 依存パッケージをインストール

```bash
cd event-calendar
npm install
```

### 3. Supabase プロジェクトを作成

1. https://supabase.com でプロジェクト作成
2. SQL エディタで `supabase/schema.sql` を実行
3. Settings → API から URL と anon key をコピー

### 4. 環境変数を設定

`.env.local.example` を `.env.local` にコピーして値を入力：

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 5. 開発サーバーを起動

```bash
npm run dev
```

→ http://localhost:3000 で開きます

## 機能

- **月別カレンダー表示** — 月移動、今日ボタン
- **競合チェック** — 同日の時間帯重複を自動検出・黄色ハイライト
- **グループフィルター** — バドミントン部 / テニスクラブ / 読書クラブ / ボランティア会
- **イベント追加** — 日付セルのダブルクリック or ＋ボタン
- **サイドバー** — 選択日のイベント一覧・全体の競合アラート

## ファイル構成

```
src/
  app/
    calendar/page.tsx     ← カレンダーページ（メイン）
  components/calendar/
    CalendarGrid.tsx      ← カレンダーグリッド
    Sidebar.tsx           ← 右サイドバー（詳細・競合）
    GroupFilter.tsx       ← グループフィルターバー
    EventModal.tsx        ← イベント追加モーダル
  lib/
    supabase.ts           ← Supabase クライアント
    conflicts.ts          ← 競合検出ロジック
    groups.ts             ← グループマスターデータ
  types/index.ts          ← 型定義
supabase/
  schema.sql              ← DB スキーマ（Supabase に貼って実行）
```
