const { mqtt } = require('aws-crt');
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
    try {
      this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
        action: CMD_TURN_ON,
        deviceId,
        meta: opts,
      }), mqtt.QoS.AtLeastOnce);
    } catch (err) {
      console.error("Error: ", err);
    }
  }

  async turnOff(deviceId, opts = {}) {
    this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
      action: CMD_TURN_OFF,
      deviceId,
      meta: opts,
    }), mqtt.QoS.AtLeastOnce);
  }

  async getStatus(deviceId, opts = {}) {
    this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
      action: CMD_STATUS,
      deviceId,
      meta: opts,
    }), mqtt.QoS.AtLeastOnce);
  }
}

module.exports = MqttDeviceService;
