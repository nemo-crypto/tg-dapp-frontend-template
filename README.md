# Telegram Mini App + TON 前端模板

用 Next.js 16.5、React 19.3、Tailwind CSS 4 和 TON Connect 6 搭建 Telegram Mini App。第一次使用可以直接在浏览器里玩任务、签到、小游戏和排行榜。部署并绑定测试机器人后，可以在 Telegram 里验证身份、试原生控件、分享、请求授权和打开支付发票。

## 第一次动手

1. 先用普通浏览器打开本地页面，完成一个任务并检查积分记录，确认基础导航和状态。
2. 按部署指南为 Bot 配置可访问的 HTTPS 地址，从 Telegram 点菜单按钮重新打开。确认首页从 **Browser preview** 切到 Telegram 环境。
3. 如果站点可直接访问但 Telegram 内打不开，先检查 Bot 菜单 URL 和部署地址是否一致，再看 Telegram 脚本和服务端验证接口的响应。[部署到 Telegram](docs/deploy-telegram.md)

## 从零启动

1. 安装 [Git](https://git-scm.com/downloads) 和 [Node.js 24 LTS](https://nodejs.org/en/download)。打开 macOS 的终端或 Windows PowerShell，运行 `git --version` 和 `node --version`。Node 版本应以 `v24.` 开头。
2. 在终端逐行运行下面的命令。如果已安装 pnpm，先用 `pnpm --version` 检查是否为 `9.7.0`。
3. 打开 [http://localhost:3000](http://localhost:3000)。首页显示 **Browser preview**。点 **Tasks** 完成一个任务，再点 **Points history** 查看积分记录。

```bash
npm install -g pnpm@9.7.0
git clone https://github.com/nemo-crypto/tg-dapp-frontend-template.git
cd tg-dapp-frontend-template
pnpm install --frozen-lockfile
pnpm dev
```

本地预览可以直接启动。需要加配置时，在终端运行 `cp .env.example .env.local`。Windows PowerShell 用 `Copy-Item .env.example .env.local`。在编辑器打开 `.env.local` 修改配置，然后重启开发服务。按 Ctrl+C 停止服务。

## 接下来做什么

| 目标 | 入口 |
| --- | --- |
| 把项目部署到 Vercel，再在 Telegram 里打开 | [从零部署与 BotFather 配置](docs/deploy-telegram.md) |
| 逐项体验功能并复现 Demo | [Demo 操作手册](docs/demos.md) |
| 给自己的项目接后端、Telegram Stars 或 TON | [业务与钱包接入](docs/integration.md) |

## 开发命令

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动本地开发 |
| `pnpm lint` | 检查代码 |
| `pnpm typecheck` | 生成路由类型并检查 TypeScript |
| `pnpm test` | 测试代理、刷新、调试控制台和 Telegram 身份验证 |
| `pnpm build` | 生成生产构建 |
| `pnpm start` | 预览生产构建 |
| `pnpm bot:demo` | 用测试机器人生成聊天按钮、预制分享消息和群组选取请求 |

页面在 `src/app/`。入口和 Telegram 脚本加载在 [Root.tsx](src/components/Root/Root.tsx)，可交互示例在 [Telegram API Demo](src/app/telegram/page.tsx)，服务端身份验证在 [验证接口](src/app/api/telegram/verify/route.ts)。站点、邀请链接和机器人配置见 [.env.example](.env.example)。
