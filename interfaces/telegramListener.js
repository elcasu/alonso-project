const logger = require('roarr').Roarr;
const { parseMessage } = require("../lib/parse-input");

async function setupTelegram(bot, commandProcessor) {
  bot.on('message', async(msg) => {
    try {
      const { chat: { id: chatId }, text } = msg;
      const command = await parseMessage(text);

      console.log('COMMAND -->', command);

      const context = { userId: chatId };
      commandProcessor.handle(command, context);
    } catch(err) {
      logger.error(`Telegram listener error: ${err}`)
    }
  });
}

module.exports = setupTelegram;
