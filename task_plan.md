# 任务计划

## 当前目标

把项目从“首批真实数据源”推进到“真实外部集成可切换”的阶段：

- 接入 X 真实数据源
- 接入中文媒体真实数据源
- 接入真实邮件服务
- 补上真实 Postgres 烟雾验证路径

## 当前阶段

| 阶段 | 状态 | 说明 |
|---|---|---|
| 1. 第一批真实 feed 接入 | complete | OpenAI / Hugging Face / GitHub Releases / arXiv 已完成 |
| 2. X 真实源适配器 | complete | 已接入 X Recent Search API 代码路径 |
| 3. 中文媒体真实源适配器 | complete | 已接入 36氪 / IT之家 RSS |
| 4. 真实邮件服务骨架 | complete | 已支持 `preview` / `resend` |
| 5. 真实 Postgres 烟雾验证脚本 | complete | 已新增 `npm run db:smoke` |
| 6. 真实数据库实跑验收 | blocked | 当前环境缺少 `DATABASE_URL` |
| 7. X 实跑验收 | blocked | 当前环境缺少 `X_BEARER_TOKEN` |
| 8. Resend 实跑验收 | blocked | 当前环境缺少 `RESEND_API_KEY` / `EMAIL_FROM` |
| 9. 定时采集与定时简报生成 | complete | 已新增调度服务、`/api/cron/refresh` 与 `vercel.json` |

## 当前结论

- 代码层面的三条主链路已经接通：
  - 数据源
  - 邮件投递
  - 数据库验收脚本
- 当前主要阻塞已经从“开发问题”变成“环境配置问题”

## 下一步

1. 配置 `DATABASE_URL` 后运行 `npm run db:smoke`
2. 配置 `X_BEARER_TOKEN` 后验证首页是否出现 X 实时动态
3. 配置 `AUTH_DELIVERY_MODE=resend`、`RESEND_API_KEY`、`EMAIL_FROM` 后验证真实邮件
4. 完成定时采集与定时简报生成
