import { v4 as uuidv4 } from "uuid";

// Timeout of 1 minute
const PENDING_TIMEOUT = 600000;

class CommandProcessor {
  static CMD_TURN_ON = "turn_on";
  static CMD_TURN_OFF = "turn_off";
  static CMD_STATUS = "get_status";

  constructor({ deviceService, notifier }) {
    this.deviceService = deviceService;
    this.notifier = notifier;
    this.pending = new Map();
  }

  async handle(command, context = {}) {
    const reqId = uuidv4();
    const promise = new Promise((resolve, reject) => {
      this.pending.set(reqId, { resolve, reject, context });

      setTimeout(() => {
        if (this.pending.has(reqId)) {
          this.pending.delete(reqId);
          console.error("Timeout waiting for device");
        }
      }, PENDING_TIMEOUT);
    });
    switch(command.action) {
      case CommandProcessor.CMD_TURN_ON:
        await this.deviceService.turnOn(command.deviceId, { requestId: reqId });
        break;
      case CommandProcessor.CMD_TURN_OFF:
        await this.deviceService.turnOff(command.deviceId, { requestId: reqId });
        break;
      case CommandProcessor.CMD_STATUS:
        await this.deviceService.getStatus(command.deviceId, { requestId: reqId });
        break;
      default:
        console.error("Unknown command");
    }
    return promise;
  }

  replyToPending(requestId, payload) {
    const entry = this.pending.get(requestId);
    if (entry) {
      const responses = {
        'on': 'La luz está encendida 💡',
        'off': 'La luz está apagada 🌚',
      }
      entry.resolve(payload);
      this.pending.delete(requestId);

      console.log('ENTRY ---------->>>', entry)
      console.log('===================>>', payload.status);

      if (entry.context && entry.context.userId) {
        this.notifier.sendMessage(entry.context.userId, responses[payload.status]);
      }
    }
  }
}

export default CommandProcessor;
