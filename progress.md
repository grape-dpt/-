# 进度日志

## 2026-05-06

### 本轮完成

- 新增 `src/lib/sources/source-item-utils.ts`
- 新增 `src/lib/sources/x-source-items.ts`
- 新增 `src/lib/sources/chinese-media-source-items.ts`
- 新增 `src/lib/server/email-delivery.ts`
- 新增 `src/lib/server/postgres-smoke.ts`
- 新增 `scripts/postgres-smoke.mjs`
- 更新 `src/lib/sources/live-source-items.ts`
- 更新 `src/lib/server/auth-service.ts`
- 更新 `src/lib/server/app-services.ts`
- 新增 `src/lib/server/content-scheduler.ts`
- 更新 `src/app/api/auth/request-link/route.ts`
- 新增 `src/app/api/cron/refresh/route.ts`
- 更新 `src/components/login-card.tsx`
- 更新 `.env.example`
- 更新 `package.json`
- 新增 `vercel.json`

### 本轮新增测试

- `src/lib/sources/x-source-items.test.ts`
- `src/lib/sources/chinese-media-source-items.test.ts`
- `src/lib/server/email-delivery.test.ts`
- `src/lib/server/postgres-smoke.test.ts`

### 本轮核验

- `npm run typecheck`：通过
- `npm test`：15 个测试文件，29 个测试全部通过
- `npm run build`：通过
- `http://127.0.0.1:3000`：返回 200
- `GET /api/cron/refresh`：返回 `{"ok":true,...,"sourceItems":36}`

### 本轮未完成

- `npm run db:smoke` 未实跑，因为当前环境缺少 `DATABASE_URL`
- X 实时抓取未做线上验收，因为当前环境缺少 `X_BEARER_TOKEN`
- Resend 实际投递未做线上验收，因为当前环境缺少 `RESEND_API_KEY` 与 `EMAIL_FROM`

### 当前判断

项目已经从“真实 feed 骨架”走到了“真实集成骨架”阶段。  
现在最需要的不是继续堆 UI，而是补环境变量并做三次真实验收：

1. 数据库
2. X
3. 邮件
