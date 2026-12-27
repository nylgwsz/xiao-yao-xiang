# 小药箱

家庭药品登记 H5：增删改查、临期提醒、用 6 位口令全家同步。数据存在 **Supabase**（免费云数据库），无需自建服务器。

> 原方案使用 LeanCloud，但其已停止新账号注册并逐步下线，因此改为 Supabase。

## 准备 Supabase（一次性）

1. 打开 [supabase.com](https://supabase.com) 注册并 **New project**（选离你近的区域，如 Singapore）。
2. 进入 **SQL Editor**，把项目里的 [`supabase/schema.sql`](supabase/schema.sql) 全文粘贴执行。  
   这会创建 `cabinets` / `medicines` 表，并打开 Realtime。
3. 复制两项到 `.env`（新控制台改了名字）：
   - **Project URL** → `VITE_SUPABASE_URL`  
     点项目顶部 **Connect**，或左侧 **Settings → Data API**，形如 `https://xxxx.supabase.co`
   - **Publishable key**（就是以前的 anon key）→ `VITE_SUPABASE_ANON_KEY`  
     在 **Settings → API Keys**，复制 `sb_publishable_...` 那一行  
     **不要**用 Secret key（`sb_secret_...`）
4. 若 Realtime 未生效：到 **Database → Publications**，确认 `medicines` 在 `supabase_realtime` 中；或重新执行 schema 里最后一行。

安全提示：当前用 anon key + 口令共享，适合家庭药箱；不要放高度敏感的医疗隐私。`.env` 不要提交到公开仓库。

## 本地运行

```bash
cp .env.example .env
# 编辑 .env，填入 URL 与 anon key

npm install
npm run dev
```

浏览器打开终端里的本地地址。手机访问时与电脑同一 Wi-Fi，用局域网 IP（如 `http://192.168.x.x:5173`）。

## 家庭使用（静态托管）

```bash
npm run build
```

把 `dist/` 上传到 [Cloudflare Pages](https://pages.cloudflare.com/) 或 [GitHub Pages](https://pages.github.com/)。构建时需带上同样的 `VITE_SUPABASE_*` 环境变量。

## 使用说明

1. 一人 **创建药箱**，在设置里复制 **6 位口令**。
2. 其他人打开同一 H5 → **加入药箱** → 输入口令。
3. 增删改药品；临期（30 天内）与过期会高亮。
4. 口令记在本机浏览器；「退出药箱」可清除。

## 技术栈

Vite + Vue 3 + TypeScript + `@supabase/supabase-js`
