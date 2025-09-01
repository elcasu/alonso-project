export class DeviceService {
  async turnOn(_deviceId) { throw new Error("Not implemented"); }
  async turnOff(_deviceId) { throw new Error("Not implemented"); }
  async getStatus(_deviceId) { throw new Error("Not implemented"); }
}

export class Notifier {
  async sendMessage(_userId, _message) { throw new Error("Not implemented"); }
}
