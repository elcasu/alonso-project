require('dotenv').config();
const mqtt = require('mqtt');
// const logger = require('roarr').Roarr;
const TelegramBot = require('node-telegram-bot-api');
const MqttDeviceService = require("./adapters/mqttDeviceService");
const TelegramNotifier = require("./adapters/telegramNotifier");
const CommandProcessor = require("./core/commands");
const setupTelegram = require("./interfaces/telegramListener");

async function main() {
  const mqttClient = mqtt.connect(process.env.MQ_URL);
  mqttClient.on('connect', () => {
    console.log("Connected to MQTT broker");
  });
  const deviceService = new MqttDeviceService(mqttClient);
  const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });
  const notifier = new TelegramNotifier(bot);
  const processor = new CommandProcessor({ deviceService, notifier })

  mqttClient.subscribe(process.env.MQTT_FEEDBACK_TOPIC, (err) => {
    if (err) {
      console.error(`Error connecting to feedback topic: ${err}`);
    }
  });

  mqttClient.on("message", (topic, buf) => {
    try {
      console.log('BUF ->>', buf.toString());
      const msg = JSON.parse(buf.toString());
      console.log('Feedback --->>>', msg);
      if (msg.meta && msg.meta.requestId) {
        processor.replyToPending(msg.meta.requestId, msg);
      } else {
        console.log(`Feedback recibido: ${msg}`);
      }
    } catch(err) {
      console.error(`Parsing message error: ${err}`);
    }
  });

  setupTelegram(bot, processor);
}

main();
