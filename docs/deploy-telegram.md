# 从零部署到 Telegram

你需要一个可访问的 HTTPS 网站和一个由你控制的 Telegram 测试机器人。Vercel 部署网页和 Next.js API，BotFather 把 Telegram 的打开按钮指向网页。

## 1. 创建测试机器人

1. 打开 Telegram，进入 [官方 BotFather](https://t.me/BotFather)。
2. 发送 `/newbot`，先输入显示名，再输入唯一且以 `bot` 结尾的用户名。记下用户名，下面用 `my_demo_bot` 举例。
3. 将 BotFather 返回的 Token 保存到自己的密码管理器。之后将它填入服务端变量 `TELEGRAM_BOT_TOKEN`。如果 Token 泄露，在 BotFather 撤销并重新部署。

## 2. 部署到 Vercel

1. 在 GitHub 打开模板仓库，用 **Fork** 创建自己账号下的副本。可以先按根目录 README 在本地运行。
2. 在 Vercel 打开 **Add New → Project**，通过 GitHub 导入你的仓库，框架选 **Next.js**，Root Directory 保持仓库根目录。
3. 在 **Project Settings → General → Node.js Version** 选择 **24.x**。Vercel 会读取 pnpm 锁文件。Build Command 使用默认值，项目会执行 `pnpm build`。
4. 点 **Deploy** 获取地址，例如 `https://my-demo.vercel.app`。打开它，确认首页和 **Telegram APIs** 页面能加载。
5. 在 **Project → Settings → Environment Variables** 给 **Production** 添加下表中的变量。在 **Deployments** 对当前生产版本执行 **Redeploy**，再打开生产域名确认新版。

| 变量 | 示例或来源 |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Vercel 的 HTTPS Production 域名，例如 `https://my-demo.vercel.app` |
| `NEXT_PUBLIC_APP_NAME` | 你的应用显示名，用于 TON Connect manifest |
| `NEXT_PUBLIC_TMA_URL` | 主 Mini App 采用 `https://t.me/my_demo_bot`，命名 App 采用 `https://t.me/my_demo_bot/shortname` |
| `NEXT_PUBLIC_SHARE_MSG` | 分享给好友时显示的默认文字 |
| `TELEGRAM_BOT_TOKEN` | 第一步生成的 BotFather Token，只填服务端变量 |

如果使用自定义域名，先在 Vercel **Domains** 完成 DNS 和证书配置，再把上表和 BotFather 的网页地址改成最终域名。Telegram 和钱包都需要直接访问站点及图标，部署保护和预览登录墙会阻挡它们。 [Vercel 环境变量](https://vercel.com/docs/environment-variables)

## 3. 在 BotFather 绑定网站

先配置菜单按钮，之后按需要开通主页和分享入口。BotFather 界面文案可能随客户端语言变化。

| 入口 | 怎么配置 | 怎么打开 |
| --- | --- | --- |
| 聊天菜单按钮 | 给 BotFather 发送 `/setmenubutton`，选择机器人，输入 HTTPS 站点地址和按钮文字，如 `Open app`。也可在 **Bot Settings → Menu Button** 设置 | 打开机器人私聊，点击输入框旁的 **Open app** |
| 主 Mini App | 发送 `/mybots`，选择机器人，进入 **Bot Settings → Configure Mini App**，启用 **Main Mini App** 并输入同一 HTTPS 地址 | 在机器人资料页点 **Launch app**，或打开 `https://t.me/my_demo_bot?startapp=demo_invite` |
| 命名 Mini App | 在 BotFather 使用 `/newapp` 创建，选择机器人并提供标题、简介、图片、HTTPS URL 和短名。按 BotFather 提示完成 | 打开 `https://t.me/my_demo_bot/shortname?startapp=demo_invite` |
| 私聊键盘和消息按钮 | 配好本地 `.env.local` 中的 Token 和生产 HTTPS 地址，运行 `pnpm bot:demo`，到测试机器人私聊发送 `/start` | 点 **Open keyboard demo** 或 **Open inline demo** 分别体验两种启动方式 |

给 BotFather 填的是 `https://my-demo.vercel.app` 这类网页地址。发给用户的是 `https://t.me/…` 启动链接。两种链接分别保存在不同变量中。 [Telegram 启动方式](https://core.telegram.org/bots/webapps#implementing-mini-apps)

## 4. 验收

先用普通浏览器打开部署地址，点完一个任务并核对积分历史。验证部署可用后，再从 Telegram 启动同一个地址。

1. 用 Telegram 手机端打开 **Open app**，首页应显示 Telegram 平台。进入 **Telegram APIs**，点击 **Verify Telegram launch**，正常时应显示已验证的用户编号。
2. 从带 `?startapp=demo_invite` 的链接打开，确认 Telegram APIs 和 Invites 显示 `demo_invite`。
3. 点 **Toggle native buttons**，试返回和主按钮。切换系统主题，再检查内容有没有被状态栏或底部区域遮住。
4. 在浏览器直接打开 `https://你的域名/tonconnect-manifest.json`，确认 `url`、名称和图标指向自己的应用。再从 Telegram 内连接测试钱包，查看连接状态。
5. 用另一个 Telegram 客户端重试。移动端、客户端版本和设备权限会影响扫码、位置和全屏等功能。

## 常见问题

| 现象 | 检查方法 |
| --- | --- |
| 打开后显示 Browser preview | 从 Telegram 的菜单、主 App 或 named App 入口重开。检查 HTTPS 页面能否加载 Telegram 官方脚本 |
| 点击打开后显示登录墙 | 使用公开生产域名，检查 Vercel Deployment Protection 和自定义域名 DNS |
| 验证接口返回 503 | 补上对应环境的 `TELEGRAM_BOT_TOKEN`，重新部署 |
| 验证返回 401 | 确认 Token 对应发起启动的机器人。关闭小程序并重新打开，获取新启动数据 |
| 邀请链接跳到了机器人聊天 | 核对 BotFather 是否已启用 Main Mini App 或注册命名 App |
| 钱包读不到 manifest | 检查 HTTPS 地址、公开访问、CORS 和图标是否正常返回 |
| `pnpm bot:demo` 无法收更新 | 使用单独的测试机器人。已有 webhook 或另一套长轮询会与脚本冲突 |

需要手机与本地代码联调时，给测试机器人使用公开 HTTPS 隧道指向本地端口，或部署一个独立测试项目。配置对应的域名、Token 和测试机器人，可与正式入口并行。
