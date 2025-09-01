const logger = require('roarr').Roarr;
const { parseMessage } = require("../lib/parse-input");

async function setupTelegram(bot, commandProcessor) {
  bot.on('message', async(msg) => {
    try {
      const { chat: { id: chatId }, text } = msg;
      const command = await parseMessage(text);

      console.log('COMMAND -->', command);

      const context = { userId: chatId };
      const result = await commandProcessor.handle(command, context);

      // This is the case where we get a promise. i.e. waiting response
      // from device.
      if (result && typeof result.then === "function") {
        await bot.sendMessage(chatId, "Esperando respuesta del dispositivo...");
        try {
          const resolved = await result;
          await bot.sendMessage(chatId, `Respuesta del dispositivo: ${JSON.stringify(resolved)}`);
        } catch(err) {
          await bot.sendMessage(chatId, `Error: ${err.message}`);
        }
      } else {
        await bot.sendMessage(chatId, `Comando enviado al dispositivo: ${JSON.stringify(result)}`);
      }
    } catch(err) {
      logger.error(`Telegram listener error: ${err}`)
    }
  });
}

module.exports = setupTelegram;
