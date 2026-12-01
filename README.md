# 示例星港库存演示系统

所有账号、商品和标识均为虚构演示数据。保留采购、入库、销售、出库、加工、库存和历史查询功能；初始库存和业务记录为空。

## 本地运行

需要 Node.js 20.19+ 或 22.12+、npm 和本地 PostgreSQL。

1. 创建独立数据库 `inventory_demo` 和本地用户 `demo_user`，设置本地演示密码；不要连接真实业务数据库。
2. 在项目根目录运行 `npm ci`，复制 `.env.example` 为 `.env`。
3. 在 `backend` 目录运行 `npm ci`，复制 `.env.example` 为 `.env`，按本地数据库信息修改连接串。
4. 自行生成并填写 `JWT_SECRET`（例如 `openssl rand -hex 32`），填写自选的 `DEMO_PASSWORD`；包中不提供可复用认证密钥。
5. 在 `backend` 目录运行 `node src/seed.js`，然后 `npm start`。
6. 另开终端，在根目录运行 `npm run dev`，访问 `http://localhost:5173`。

账号：`demo_company`（公司）、`demo_warehouse`（仓库）、`demo_reader`（只读）。密码均为你设置的 `DEMO_PASSWORD`。仅在独立的新演示数据库执行 seed；它不会删除既有数据，也不会更新既有账号密码。

`npm run build` 生成前端，`npm run preview` 预览。默认使用相对资源路径，API 指向本机；部署时自行设置 `VITE_API_URL` 和 `FRONTEND_URL`，远程数据库启用 `DATABASE_SSL=true`。未配置自动发布目标。

字体和图标样式仍使用公共 Google Fonts / jsDelivr CDN；可选 WebLLM 示例可能下载公开模型。它们不是原项目私有服务。

完整验证范围、脱敏清单和后续处置见 `SANITIZATION_REPORT.md`。
