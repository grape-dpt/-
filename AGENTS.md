# 项目 AGENT

这份文件是这个项目的最小上下文入口，目标是让后续协作时用尽量少的 token 恢复状态。

## 1. 项目目标

这是一个中文 AI 情报工作台 V1：

- 聚合多平台 AI 资讯
- 按“事件”而不是“帖子”组织内容
- 提供中文日报 / 周报
- 支持轻量个性化
- 支持邮箱魔法链接登录

当前项目状态：

- 已是可运行的 Next.js 产品原型
- 已有页面、服务层、测试和数据聚合骨架
- 正在从“演示原型”过渡到“真实数据 + 真实基础设施”

## 2. 推荐阅读顺序

新会话或新协作者接手时，按这个顺序读：

1. `AGENTS.md`
2. `task_plan.md`
3. `progress.md`
4. `findings.md`

只有在需要改代码时，再继续读这些入口文件：

- `src/app/page.tsx`
- `src/lib/store.ts`
- `src/lib/server/app-services.ts`
- `src/lib/server/auth-service.ts`
- `src/lib/server/user-state-service.ts`
- `src/lib/intelligence/aggregate.ts`
- `src/lib/intelligence/rank.ts`
- `src/lib/briefs/generate.ts`

## 3. 当前阶段

### 已完成

- Next.js 应用骨架完成
- 首页 / 简报页 / 偏好页 / 事件详情页完成
- 魔法链接登录流程骨架完成
- In-memory / Postgres 仓储抽象完成
- 时间抽象完成
- Postgres schema 与初始化脚本完成
- 第一批真实数据源完成：
  - OpenAI News RSS
  - Hugging Face Blog RSS
  - GitHub Releases Atom
  - arXiv Atom
- 第二批真实数据源完成：
  - X Recent Search 适配器
  - 中文媒体 RSS 适配器（36氪 / IT之家）
- 聚合、排序、简报生成逻辑完成
- API 路由完成：
  - `/api/auth/request-link`
  - `/api/auth/verify`
  - `/api/feedback`
  - `/api/preferences`
- 真实邮件服务代码路径完成：
  - `preview`
  - `resend`
- 真实 Postgres 烟雾验证脚本完成：`npm run db:smoke`
- 定时采集与定时简报生成完成：
  - 调度服务：`src/lib/server/content-scheduler.ts`
  - 定时入口：`/api/cron/refresh`
  - Vercel cron 配置：`vercel.json`

### 仍未完成

- X 真实线上抓取验收（缺 `X_BEARER_TOKEN`）
- Resend 真实投递验收（缺 `RESEND_API_KEY` / `EMAIL_FROM`）
- 真实 Postgres 实跑验收（缺 `DATABASE_URL`）
- 定时采集任务 / 定时简报任务
- 生产级日志、监控、错误恢复

## 4. 关键代码地图

### 页面层

- `src/app/page.tsx`：首页情报流
- `src/app/briefs/page.tsx`：日报 / 周报归档
- `src/app/preferences/page.tsx`：关注偏好与来源开关
- `src/app/events/[eventId]/page.tsx`：事件详情
- `src/app/login/page.tsx`：登录入口

### API 层

- `src/app/api/auth/request-link/route.ts`
- `src/app/api/auth/verify/route.ts`
- `src/app/api/feedback/route.ts`
- `src/app/api/preferences/route.ts`

### 服务与数据层

- `src/lib/store.ts`：页面聚合入口
- `src/lib/time.ts`：快照时间与展示时间工具
- `src/lib/clock.ts`：统一时钟接口
- `src/lib/sources/feed-parser.ts`：RSS / Atom 解析
- `src/lib/sources/source-item-utils.ts`：来源归一化工具
- `src/lib/sources/live-source-items.ts`：真实源总装配
- `src/lib/sources/x-source-items.ts`：X 真实源适配器
- `src/lib/sources/chinese-media-source-items.ts`：中文媒体真实源适配器
- `src/lib/server/app-services.ts`：仓储与服务装配
- `src/lib/server/repository.ts`：仓储接口
- `src/lib/server/in-memory-repository.ts`：本地演示仓储
- `src/lib/server/postgres-repository.ts`：Postgres 仓储
- `src/lib/server/postgres-init.ts`：schema 初始化器
- `src/lib/server/postgres-smoke.ts`：Postgres 烟雾验证类型定义
- `src/lib/server/content-scheduler.ts`：定时采集与快照生成
- `src/lib/server/auth-service.ts`：魔法链接登录服务
- `src/lib/server/email-delivery.ts`：预览 / Resend 邮件投递
- `src/lib/server/user-state-service.ts`：偏好、反馈、来源开关
- `db/schema.sql`：数据库 schema
- `scripts/init-postgres.mjs`：数据库初始化
- `scripts/postgres-smoke.mjs`：真实数据库烟雾验证
- `src/app/api/cron/refresh/route.ts`：定时刷新入口
- `vercel.json`：定时调度配置

### 领域逻辑

- `src/lib/intelligence/aggregate.ts`：来源内容聚合成事件
- `src/lib/intelligence/rank.ts`：事件排序与个性化加权
- `src/lib/briefs/generate.ts`：日报 / 周报生成
- `src/lib/seed-data.ts`：演示数据
- `src/lib/types.ts`：领域类型定义

## 5. 环境变量

当前至少关注：

- `DATABASE_URL`
- `AUTH_DELIVERY_MODE`
- `EMAIL_FROM`
- `RESEND_API_KEY`
- `OPENAI_NEWS_RSS_URL`
- `HUGGING_FACE_BLOG_RSS_URL`
- `ARXIV_ATOM_URL`
- `GITHUB_RELEASE_REPOS`
- `X_BEARER_TOKEN`
- `CN_MEDIA_36KR_RSS_URL`
- `CN_MEDIA_ITHOME_RSS_URL`

说明：

- 未设置 `DATABASE_URL` 时，项目回退到内存仓储
- `AUTH_DELIVERY_MODE=preview` 时返回预览登录链接
- `AUTH_DELIVERY_MODE=resend` 时调用 Resend 正式投递
- 未设置 `X_BEARER_TOKEN` 时，X 数据源自动返回空列表

## 6. 运行方式

### 开发

```powershell
npm install
npm run dev
```

默认地址：

- `http://127.0.0.1:3000`

### 验证

```powershell
npm run db:init
npm run db:smoke
npm test
npm run typecheck
npm run build
```

## 7. 当前判断

这个项目现在最重要的，不是继续堆页面，而是把“真实源、真实邮件、真实数据库验收”补齐。  
当前代码路径已经基本打通，剩下最真实的阻塞是环境变量和外部服务凭证。

## 8. 推荐下一步

1. 配置 `DATABASE_URL` 并运行 `npm run db:smoke`
2. 配置 `X_BEARER_TOKEN`，验收首页是否出现 X 实时动态
3. 配置 `AUTH_DELIVERY_MODE=resend`、`RESEND_API_KEY`、`EMAIL_FROM`，验收真实邮件投递
4. 接定时任务，把采集与简报生成变成自动化流程
