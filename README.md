# Telegram Mini App + TON 前端模板

用 Next.js 16.5、React 19.3、Tailwind CSS 4 和 TON Connect 6 搭建 Telegram Mini App。第一次使用可以直接在浏览器里玩任务、签到、小游戏和排行榜。部署并绑定测试机器人后，可以在 Telegram 里验证身份、试原生控件、分享、请求授权和打开支付发票。

## 第一次动手

1. 第一次在本地浏览器走完任务和积分记录，然后按部署指南设置 Bot 菜单。进入 Telegram 后核对平台标签，并在真实 Telegram 会话内验证服务端身份校验。
2. 如果仅 Telegram 内打开失败，先比较 Bot 菜单 HTTPS 地址和部署 URL，再查看页面脚本与 `/api/telegram/verify` 请求。

[部署到 Telegram](docs/deploy-telegram.md)

### 对照本地预览和 Telegram 会话

先从普通浏览器打开 `/telegram` 并记录首页的平台标签，再从自己的 Bot 菜单打开部署后的首页，并进入 Telegram API Demo。对比 Telegram 能力与服务端验证结果。

普通浏览器会显示 `Browser preview`。`pnpm test` 中的身份验证用例可帮助核对服务端判定条件。 [查看相关代码或说明](tests/telegram-verify.test.mjs)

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
