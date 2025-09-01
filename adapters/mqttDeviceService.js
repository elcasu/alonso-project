const { DeviceService } = require("../core/ports");
const {
  CMD_TURN_ON,
  CMD_TURN_OFF,
  CMD_STATUS,
} = require("../core/commands");

class MqttDeviceService extends DeviceService {
  constructor(mqttClient) {
    super();
    this.mqttClient = mqttClient;
  }

  async turnOn(deviceId, opts = {}) {
    this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
      action: CMD_TURN_ON,
      deviceId,
      meta: opts,
    }));
  }

  async turnOff(deviceId, opts = {}) {
    this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
      action: CMD_TURN_OFF,
      deviceId,
      meta: opts,
    }));
  }

  async getStatus(deviceId, opts = {}) {
    console.log('OPTS --->', opts);
    this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
      action: CMD_STATUS,
      deviceId,
      meta: opts,
    }));
  }
}

module.exports = MqttDeviceService;
