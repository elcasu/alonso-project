import dotenv from "dotenv";
import TelegramBot from "node-telegram-bot-api";
import MqttDeviceService from "./adapters/mqttDeviceService.js";
import TelegramNotifier from "./adapters/telegramNotifier.js";
import CommandProcessor from "./core/commands.js";
import MqttClient from "./core/mqttClient.js";
import setupTelegram from "./interfaces/telegramListener.js";
import setupRest from "./interfaces/restListener.js";

dotenv.config();

async function main() {
  const mqttClient = new MqttClient({
    endpoint: "a2vgzm7r9iz6c8-ats.iot.us-east-2.amazonaws.com",
    certFile: "./aws_keys/AlonsoProject.cert.pem",
    privateFile: "./aws_keys/AlonsoProject.private.key",
    rootCaFile: "./aws_keys/root-CA.pem",
  });

  await mqttClient.connect();
  console.log("Connected to MQTT broker");

  const deviceService = new MqttDeviceService(mqttClient);
  const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });
  const notifier = new TelegramNotifier(bot);
  const processor = new CommandProcessor({ deviceService, notifier })

  mqttClient.subscribe(process.env.MQTT_FEEDBACK_TOPIC, (topic, payload) => {
    try {
      const buffer = Buffer.from(payload);
      const msg = JSON.parse(buffer.toString());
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
  setupRest({ port: process.env.PORT || 9600 }, processor);
}

main().catch((err) => {
  console.error("Error: ", err);
});
