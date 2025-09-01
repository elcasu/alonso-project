const logger = require('roarr').Roarr;
const { v4: uuidv4 } = require('uuid');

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
    switch(command.action) {
      case CommandProcessor.CMD_TURN_ON:
        await this.deviceService.turnOn(command.deviceId);
        return {
          ok: true,
          action: CommandProcessor.CMD_TURN_ON,
          deviceId: command.deviceId,
        }
      case CommandProcessor.CMD_TURN_OFF:
        await this.deviceService.turnOff(command.deviceId);
        return {
          ok: true,
          action: CommandProcessor.CMD_TURN_OFF,
          deviceId: command.deviceId,
        }
      case CommandProcessor.CMD_STATUS:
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
        await this.deviceService.getStatus(command.deviceId, { requestId: reqId });
        return promise;
      default:
        console.error("Unknown command");
    }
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

      if (entry.context && entry.context.userId) {
        this.notifier.sendMessage(entry.context.userId, responses[payload.status]);
      }
    }
  }
}

module.exports = CommandProcessor;
