import { mqtt } from "aws-crt";
import { DeviceService } from "../core/ports.js";
import CommandProcessor from "../core/commands.js";

class MqttDeviceService extends DeviceService {
  constructor(mqttClient) {
    super();
    this.mqttClient = mqttClient;
  }

  async turnOn(deviceId, opts = {}) {
    try {
      this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
        action: CommandProcessor.CMD_TURN_ON,
        deviceId,
        meta: opts,
      }), mqtt.QoS.AtLeastOnce);
    } catch (err) {
      console.error("Error: ", err);
    }
  }

  async turnOff(deviceId, opts = {}) {
    this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
      action: CommandProcessor.CMD_TURN_OFF,
      deviceId,
      meta: opts,
    }), mqtt.QoS.AtLeastOnce);
  }

  async getStatus(deviceId, opts = {}) {
    this.mqttClient.publish(process.env.MQTT_COMMAND_TOPIC, JSON.stringify({
      action: CommandProcessor.CMD_STATUS,
      deviceId,
      meta: opts,
    }), mqtt.QoS.AtLeastOnce);
  }
}

export default MqttDeviceService;
