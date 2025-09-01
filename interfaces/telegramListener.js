import { parseMessage } from "../lib/parse-input.js";

async function setupTelegram(bot, commandProcessor) {
  bot.on('message', async(msg) => {
    try {
      const { chat: { id: chatId }, text } = msg;
      const command = await parseMessage(text);

      console.log('COMMAND -->', command);

      const context = { userId: chatId };
      commandProcessor.handle(command, context);
    } catch(err) {
      console.error(`Telegram listener error: ${err}`)
    }
  });
}

export default setupTelegram;
