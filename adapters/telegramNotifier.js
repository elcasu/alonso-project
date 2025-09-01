import { Notifier } from "../core/ports.js";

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
      console.error("Telegram send error: ", err);
    }
  }
}

export default TelegramNotifier;
