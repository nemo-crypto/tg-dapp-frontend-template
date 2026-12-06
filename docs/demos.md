# Demo 操作手册

先看首页的环境提示。浏览器预览可以练习活动流程。原生能力请通过 Telegram 打开同一 HTTPS 地址，并按按钮看到的结果验收。

## 浏览器可体验

| 场景 | 步骤 | 预期结果 |
| --- | --- | --- |
| 任务 | 打开 `/task` → Mark complete → 刷新 | 完成状态保留，积分只记录一次 |
| 签到 | 打开 `/daily` → Claim 5 points → 刷新 | 当天按钮标为 Claimed today |
| 游戏 | 打开 `/game` → Start round → 连续点 Tap → 等倒计时 | 显示得分和最佳成绩，完成的回合写入历史 |
| 排行榜 | 打开 `/top` → 切换升降序 | 示例用户和浏览器累计积分一起排序 |
| 积分记录 | 打开 `/history` | 初始显示空状态。完成任务、签到或比赛后刷新可见流水 |
| 邀请 | 加上 `NEXT_PUBLIC_TMA_URL` 后打开 `/invite` | 显示可复制的 Telegram 链接。在 Telegram 中会使用当前用户的 `ref_<id>` |

活动积分保存在当前浏览器，用来演示交互。如果浏览器限制本地存储，积分只保留到关闭或刷新页面。正式业务应由后端核验完成条件并根据活动、用户和日期去重。

## Telegram 原生能力

| Demo | 怎么操作 | 观察什么 |
| --- | --- | --- |
| 启动身份 | `/telegram` → Verify Telegram launch | 看到通过服务端验签的用户编号。普通浏览器按钮不可用 |
| 主题、视口和原生按钮 | 切换深色主题，点 Expand / Fullscreen，再启用 Toggle native buttons | 页面主题、视口变化。返回按钮回首页，切走会清理监听 |
| 确认与反馈 | 点击 Confirm dialog、Haptics | 确认或取消均有反馈，触感依设备支持 |
| 分享、联系人、扫码和位置 | 分别打开分享 Story、扫码、位置、联系人和机器人消息授权 | 观察发送、允许、拒绝和取消流程。扫码和位置 Demo 只报告状态 |
| 预制消息 | 在测试机器人私聊发 `/prepared`，把返回 ID 填进 Prepared message ID | Telegram 打开原生分享对话框 |
| 键盘消息 | 运行 `pnpm bot:demo` 后发 `/start`，用 Open keyboard demo 打开，点 Send sample to bot | 页面关闭，机器人收到 `web_app_data` 后回一条确认 |
| 聊天选择 | 在测试机器人私聊发 `/chat`，将返回的 ID 填入 Bot chat request ID | 兼容客户端打开群组选择器，机器人收到选择后回一条确认。见 [Bot API](https://core.telegram.org/bots/api#savepreparedkeyboardbutton) |
| 存储 | 依次测试 Cloud、Device 和 Secure 的 Save / Read | 读取专用测试键。换设备时可以比较云存储与设备存储行为 |
| 下载与主屏幕 | 点 Download sample、Check home screen、Add to home screen | 看到原生下载对话框和当前主屏幕状态 |
| Stars 发票 | 从测试环境 bot 的 `/invoice` 获取链接，填入后点击 Open invoice | 看到发票弹窗及取消、等待、失败或支付状态 |
| TON Connect | 首页点 Connect wallet，再打开 `/wallet` | 查看地址和网络，测试断开与恢复。连接 Testnet 钱包后可演示 0.01 测试 TON 自转账。主网钱包的转账按钮不可用 |

支持情况取决于启动方式、客户端所报 Web App 版本及设备权限。接口版本见 [官方 Mini Apps 文档](https://core.telegram.org/bots/webapps#initializing-mini-apps)。

## 继续接入的启动方式

- **Main Mini App、直达链接、菜单、私聊键盘、私聊消息按钮**可以按部署指南逐一操作。
- **Inline Mode** 在 BotFather 用 `/setinline` 为测试 bot 开启，运行 `pnpm bot:demo`。在任意聊天输入 `@你的机器人用户名 demo`，点击 **Open Mini App**。页面中的 **Open inline mode** 可打开选择聊天的流程。 [Inline 模式](https://core.telegram.org/bots/webapps#inline-mode-mini-apps)
- **附件菜单**依赖机器人入口资格和 Telegram 客户端。用有资格的测试机器人联调 `startattach` 或 `attach` 参数与聊天类型。 [Attachment Menu](https://core.telegram.org/bots/webapps#launching-mini-apps-from-the-attachment-menu)
- **群组协作、排行榜、跨用户邀请奖励**需要后端依据已验证的用户、聊天上下文和业务事件保存状态。
