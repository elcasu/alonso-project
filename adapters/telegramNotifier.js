const logger = require('roarr').Roarr;
const { Notifier } = require("../core/ports");

class TelegramNotifier extends Notifier {
  constructor(bot) {
    super();
    this.bot = bot;
  }

  async sendMessage(userId, message) {
    const text = typeof message === "string" ? message : JSON.stringify(message);
    try {
      await this.bot.sendMessage(userId, text);
    } catch (err) {
      logger.error("Telegram send error: ", err);
    }
  }
}

module.exports = TelegramNotifier;
