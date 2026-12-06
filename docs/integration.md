# 业务后端、Stars 与 TON 接入

## Telegram 身份验证

1. 用官方 WebApp 脚本拿到原始 `initData`。前端可以用 `initDataUnsafe` 决定显示内容。
2. 对 `/api/telegram/verify` 发 JSON POST，字段为 `initData`。服务端使用 `TELEGRAM_BOT_TOKEN` 验证签名及 300 秒时效。
3. Demo 校验后只返回用户编号与启动参数。正式应用可在校验后创建自己的短期会话，将 Session ID 放进 `HttpOnly`、`Secure` Cookie，并在每个业务 API 检查权限。邀请奖励的归因和去重放在后端。
4. 鉴权使用服务端可信身份。浏览器活动数据、URL 参数以及 `initDataUnsafe` 只用于界面显示和预览。

| 返回 | 含义 |
| --- | --- |
| `200` | 签名与时效通过，包含用户 ID |
| `400` | 请求体无效或缺少原始启动数据 |
| `401` | 数据过期、签名无效或缺少用户 |
| `503` | 服务端变量未配置 |

本模板保留已有的 `/api/session` 和 `/api/service` JSON-RPC 代理。迁移旧项目时设置 `TELEGRAM_BACKEND_URL` 与 `NEXT_PUBLIC_LEGACY_RPC=1`。前者为空时，代理沿用旧的 `NEXT_PUBLIC_API_URL`。将后端的登录、刷新和积分查询方法与 `user_login`、`user_refreshToken`、`point_getList` 核对，后端按账号授权和验签。旧 AES 与签名变量仅用于兼容旧调用，`NEXT_PUBLIC_*` 会随前端代码发布。新业务可直接使用上面的服务端校验入口。 [Telegram 官方验签说明](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)

## Telegram Stars

模板自带 Stars 的测试环境脚本。先按 Telegram 官方步骤切换到测试环境，创建独立的测试用户和机器人。将测试 Token 与公开 HTTPS 地址填入本地 `.env.local`，设置 `TELEGRAM_BOT_TEST_ENV=1`，执行 `pnpm bot:demo`。在测试机器人私聊发送 `/invoice`，把返回链接填到 `/telegram`。脚本会处理测试预检，并确认收到测试付款。部署的验证接口也需使用同一测试 Token。 [Telegram 测试环境](https://core.telegram.org/bots/webapps#using-bots-in-the-test-environment)

1. 在自己的测试机器人服务端调用 `createInvoiceLink`，以 `XTR` 为货币，提供标题、说明、唯一订单标识 `payload`、单项整数 Stars 价格，`provider_token` 留空。
2. 在 Telegram 内打开模板的 `/telegram`，把返回的发票链接填在 **Telegram Stars invoice**。
3. 实际收款时，由 bot 服务端响应 `pre_checkout_query`，核对订单、货币、金额与用户，并在时限内用 `answerPreCheckoutQuery` 回复。
4. 收到 Telegram 的 `successful_payment` 后，使用 `telegram_payment_charge_id` 与业务订单号去重并交付。页面的 `openInvoice` 回调可更新进度，后台支付状态以 Telegram 更新为准。

在 Telegram 内销售数字商品或服务应使用 Stars。实物支付按适用的 Bot Payments 服务商路径接入。 [Stars 支付](https://core.telegram.org/bots/payments-stars) · [Bot API](https://core.telegram.org/bots/api#createinvoicelink)

## TON Connect

1. 把 `NEXT_PUBLIC_APP_URL` 设置为应用实际公开 HTTPS origin。
2. 在生产站访问 `/tonconnect-manifest.json`，确认应用名称、图标、URL 和响应可跨域读取。图标源位于 `public/images/app-icon.png`，用自己应用的图标替换。
3. 在 Telegram 中点首页的 **Connect wallet**。检查地址、钱包网络以及关闭再打开时的连接状态。打开 `/wallet`，连接已领取测试币的 Testnet 钱包，并点击 **Open Testnet wallet confirmation**。确认金额为 0.01 测试 TON、收款地址为当前钱包后再批准，随后在浏览器查链上状态。
4. 绑定业务账号时，由服务端生成一次性挑战，客户端向钱包请求 `ton_proof`，服务端验证挑战、时间、域名和签名，再建立钱包绑定。
5. 接交易时按业务要求检查网络和收款方，显示金额及预期操作，等待用户钱包确认。业务交付由后端按链上确认和订单状态决定。首次验证使用 TON Testnet。

[TON Connect 文档](https://docs.ton.org/v3/guidelines/ton-connect/overview)
