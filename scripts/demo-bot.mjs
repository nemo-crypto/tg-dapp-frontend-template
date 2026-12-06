const token = process.env.TELEGRAM_BOT_TOKEN;
const testEnvironment = process.env.TELEGRAM_BOT_TEST_ENV === "1";
const appUrl = new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
if (!token || appUrl.protocol !== "https:" || appUrl.username || appUrl.password) {
  console.error("Set TELEGRAM_BOT_TOKEN and a public HTTPS NEXT_PUBLIC_APP_URL in .env.local.");
  process.exit(1);
}

async function telegram(method, payload = {}) {
  const response = await fetch("https://api.telegram.org/bot" + token + (testEnvironment ? "/test/" : "/") + method, {
    method: "POST",
    signal: AbortSignal.timeout(35_000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!result.ok) throw new Error(method + " failed (" + response.status + "). " + result.description);
  return result.result;
}

let offset = 0;
const bot = await telegram("getMe").catch(() => {
  console.error("Cannot connect to Telegram Bot API. Check the token, environment and network.");
  process.exit(1);
});
console.log("Demo bot @" + bot.username + " is listening. Press Ctrl+C to stop.");

async function handle(update) {
  if (update.inline_query) {
    await telegram("answerInlineQuery", {
      inline_query_id: update.inline_query.id,
      results: [],
      cache_time: 0,
      is_personal: true,
      button: { text: "Open Mini App", web_app: { url: appUrl.href } },
    });
    return;
  }

  if (testEnvironment && update.pre_checkout_query) {
    const query = update.pre_checkout_query;
    const ok = query.currency === "XTR" && query.total_amount === 1 &&
      query.invoice_payload === "template-demo:" + query.from.id;
    await telegram("answerPreCheckoutQuery", {
      pre_checkout_query_id: query.id,
      ok,
      ...(ok ? {} : { error_message: "Open a fresh test invoice from this bot." }),
    });
    return;
  }

  const message = update.message;
  if (!message || message.chat.type !== "private") return;
  const chat_id = message.chat.id;
  const text = message.text ?? "";
  if (testEnvironment && message.successful_payment) {
    await telegram("sendMessage", { chat_id, text: "Test payment received. This demo does not fulfill any order." });
  } else if (text === "/invoice" && message.from?.id) {
    if (!testEnvironment) {
      await telegram("sendMessage", { chat_id, text: "The demo invoice is available only on Telegram's test environment." });
      return;
    }
    const link = await telegram("createInvoiceLink", {
      title: "Template test product",
      description: "One test Star for a demo payment.",
      payload: "template-demo:" + message.from.id,
      currency: "XTR",
      provider_token: "",
      prices: [{ label: "Demo", amount: 1 }],
    });
    await telegram("sendMessage", { chat_id, text: link });
  } else if (message.web_app_data) {
    await telegram("sendMessage", { chat_id, text: "The bot received the Mini App demo event." });
  } else if (/^\/start(?:\s|$)/.test(text)) {
    const telegramUrl = new URL("/telegram", appUrl);
    telegramUrl.searchParams.set("launch", "keyboard");
    await telegram("sendMessage", {
      chat_id, text: "Open the API demo from a keyboard button.",
      reply_markup: { keyboard: [[{ text: "Open keyboard demo", web_app: { url: telegramUrl.href } }]], resize_keyboard: true },
    });
    await telegram("sendMessage", {
      chat_id, text: "Or try an inline button.",
      reply_markup: { inline_keyboard: [[{ text: "Open inline demo", web_app: { url: appUrl.href } }]] },
    });
  } else if (message.chat_shared) {
    await telegram("sendMessage", { chat_id, text: "The bot received the chat selection." });
  } else if (text === "/chat" && message.from?.id) {
    const prepared = await telegram("savePreparedKeyboardButton", {
      user_id: message.from.id,
      button: { text: "Choose a group", request_chat: { request_id: 1, chat_is_channel: false } },
    });
    await telegram("sendMessage", { chat_id, text: "Chat request ID: " + prepared.id });
  } else if (text === "/prepared" && message.from?.id) {
    const prepared = await telegram("savePreparedInlineMessage", {
      user_id: message.from.id,
      result: { type: "article", id: "template-demo", title: "Mini App demo", input_message_content: { message_text: "I tried the Mini App template." } },
      allow_user_chats: true,
      allow_group_chats: true,
    });
    await telegram("sendMessage", { chat_id, text: "Prepared message ID: " + prepared.id });
  }
}

while (true) {
  let updates;
  try {
    updates = await telegram("getUpdates", { offset, timeout: 25, allowed_updates: ["message", "inline_query", "pre_checkout_query"] });
  } catch {
    console.error("Could not poll Telegram. Check connectivity and whether this test bot already uses a webhook or another poller.");
    await new Promise(resolve => setTimeout(resolve, 3000));
    continue;
  }
  for (const update of updates) {
    try {
      await handle(update);
    } catch {
      console.error("Could not process Telegram update " + update.update_id + ".");
    }
    offset = update.update_id + 1;
  }
}
