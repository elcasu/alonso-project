const { iot, mqtt } = require('aws-crt');

class MqttClient {
  constructor({ endpoint, certFile, privateFile, rootCaFile }) {
    const configBuilder = iot.AwsIotMqttConnectionConfigBuilder
      .new_mtls_builder_from_path( certFile, privateFile);

    configBuilder.with_certificate_authority_from_path(
      undefined,
      rootCaFile
    );

    configBuilder.with_clean_session(false);
    configBuilder.with_client_id(`alonso-client-${Date.now()}`);
    configBuilder.with_endpoint(endpoint);

    const config = configBuilder.build();
    const client = new mqtt.MqttClient();
    this.connection = client.new_connection(config);
  }

  async connect() {
    return this.connection.connect();
  }

  subscribe(topic, callback) {
    this.connection.subscribe(topic, mqtt.QoS.AtLeastOnce, callback);
  }

  publish(topic, payload) {
    this.connection.publish(topic, payload, mqtt.QoS.AtLeastOnce);
  }
}

module.exports = MqttClient;
