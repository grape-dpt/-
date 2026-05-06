# AI 情报工作台

一个面向个人使用的中文 AI 情报聚合与简报应用。

它的目标是把分散在多个平台上的 AI 动态整理成“事件”视角，而不是一条条零散帖子，并且在应用内输出可读的中文日报 / 周报。

## 当前能力

- 聚合多平台 AI 资讯
- 按事件聚合原始源与中文解读源
- 首页情报流
- 日报 / 周报归档
- 关注偏好与来源开关
- 邮箱魔法链接登录
- 真实数据源接入骨架
- 定时采集与定时简报生成入口

## 当前已接入的数据源

### 原始源

- OpenAI News RSS
- Hugging Face Blog RSS
- GitHub Releases Atom
- arXiv Atom
- X Recent Search API

### 中文媒体源

- 36氪 RSS
- IT之家 RSS

## 当前状态

这个项目已经不是纯原型了，当前处于“可运行应用 + 真实集成骨架已打通”的阶段。

已完成：

- Next.js 应用骨架
- 首页 / 简报页 / 偏好页 / 事件详情页
- 聚合、排序、简报生成逻辑
- In-memory / Postgres 仓储抽象
- 真实邮件投递抽象（`preview` / `resend`）
- 真实数据库烟雾验证脚本
- 定时刷新入口 `/api/cron/refresh`

仍依赖外部配置才能完成真实验收：

- `DATABASE_URL`
- `X_BEARER_TOKEN`
- `AUTH_DELIVERY_MODE=resend`
- `RESEND_API_KEY`
- `EMAIL_FROM`

## 技术栈

- Next.js 14
- React 18
- TypeScript
- PostgreSQL (`pg`)
- Vitest
- Testing Library

## 本地运行

```powershell
npm install
npm run dev
```

默认地址：

- [http://127.0.0.1:3000](http://127.0.0.1:3000)

## 环境变量

可以先复制 `.env.example`，再按需要补实际值。

关键变量：

```env
DATABASE_URL=postgres://...
X_BEARER_TOKEN=...
AUTH_DELIVERY_MODE=preview
RESEND_API_KEY=re_...
EMAIL_FROM=AI 情报台 <noreply@example.com>
CRON_SECRET=change-me
```

说明：

- 不配置 `DATABASE_URL` 时，项目回退到内存仓储
- 不配置 `X_BEARER_TOKEN` 时，X 数据源返回空列表
- `AUTH_DELIVERY_MODE=preview` 时返回预览登录链接
- `AUTH_DELIVERY_MODE=resend` 时调用 Resend 正式投递

## 验证命令

```powershell
npm run db:init
npm run db:smoke
npm run typecheck
npm test
npm run build
```

## 定时任务

项目已提供定时刷新入口：

- `GET /api/cron/refresh`

默认在 [vercel.json](</C:/Users/G/Documents/New project 2/vercel.json>) 中配置为每 30 分钟运行一次：

```json
{
  "crons": [
    {
      "path": "/api/cron/refresh",
      "schedule": "*/30 * * * *"
    }
  ]
}
```

如果设置了 `CRON_SECRET`，调用时需要：

```http
Authorization: Bearer <CRON_SECRET>
```

## 目录概览

```text
src/app/                         页面与 API 路由
src/lib/intelligence/            聚合与排序
src/lib/briefs/                  日报 / 周报生成
src/lib/sources/                 数据源适配器
src/lib/server/                  仓储、认证、调度、邮件
db/schema.sql                    数据库 schema
scripts/init-postgres.mjs        数据库初始化
scripts/postgres-smoke.mjs       真实数据库烟雾验证
```

## 下一步建议

1. 配置真实环境变量并完成三次外部验收：数据库、X、邮件
2. 接通生产环境定时任务
3. 增强简报的持久化与历史查询能力
4. 增加采集失败监控与告警
