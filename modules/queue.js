const mqtt = require('mqtt');
const { MQ_URL } = require('../constants');

class MessageQueue {
  constructor() {
    this.client = mqtt.connect(MQ_URL);
  }

  subscribe(topic) {
    this.client.subscribe(topic);
  }

  publish(topic, message) {
    this.client.publish(topic, message);
  }
}

module.exports = {
  MessageQueue,
}
