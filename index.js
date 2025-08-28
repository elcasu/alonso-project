const mqtt = require('mqtt');
const TelegramBot = require('node-telegram-bot-api');
const { parseMessage } = require("./lib/parse-input");
const {
  BOT_TOKEN,
  MQ_URL,
  HOUSE_CMD_TOPIC,
  HOUSE_FEEDBACK_TOPIC,
} = require("./constants");

const bot = new TelegramBot(BOT_TOKEN, { polling: true });
let currentChatId = null;

const mqClient = mqtt.connect(MQ_URL);
console.log("Connected to MQTT broker");

mqClient.subscribe(HOUSE_FEEDBACK_TOPIC, (err) => {
  if (!err) {
    console.log(`Subscribed to ${HOUSE_FEEDBACK_TOPIC}`);
  }
});

bot.onText(/(.+)/, (msg) => {
  parseMessage(msg.text).then((command) => {
    currentChatId = msg.chat.id;
    // check that the device has been recognized
    if (!command.device || command.device === 'none_specified') {
      noDeviceAction(currentChatId);
      return;
    }
    mqClient.publish(HOUSE_CMD_TOPIC, JSON.stringify(command));
    console.log('Command sent to queue');
  }).catch(err => {
    console.log('ERROR:', err);
  });
})

mqClient.on('message', (topic, message) => {
  if (!currentChatId) return;
  if (topic === HOUSE_FEEDBACK_TOPIC) {
    console.log(`Message received: ${message}. Sending to Telegram chat`);
    bot.sendMessage(currentChatId, message)
  }
});

function noDeviceAction(chatId) {
  bot.sendMessage(chatId, "Necesito mayor detalle acerca del dispositivo a controlar");
}
