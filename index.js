require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const MqttDeviceService = require("./adapters/mqttDeviceService");
const TelegramNotifier = require("./adapters/telegramNotifier");
const CommandProcessor = require("./core/commands");
const setupTelegram = require("./interfaces/telegramListener");
const MqttClient = require("./core/mqttClient");

//   const configBuilder = iot.AwsIotMqttConnectionConfigBuilder
//     .new_mtls_builder_from_path(
//       './aws_keys/AlonsoProject.cert.pem',
//       './aws_keys/AlonsoProject.private.key',
//     );
// 
//   configBuilder.with_certificate_authority_from_path(
//     undefined,
//     './aws_keys/root-CA.pem'
//   );
// 
//   configBuilder.with_clean_session(false);
//   configBuilder.with_client_id(`alonso-client-${Date.now()}`);
//   configBuilder.with_endpoint('a2vgzm7r9iz6c8-ats.iot.us-east-2.amazonaws.com');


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
}

main().catch((err) => {
  console.error("Error: ", err);
});
