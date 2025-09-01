const { spawn } = require("child_process");

async function parseMessage(message) {
  return new Promise((resolve, reject) => {
    const prompt = `
      Contexto:
      Se trata de un sistema de control remoto de dispositivos hogareños. Por el momento
      solo tengo disponible una lámpara.

      Tu tarea es traducir órdenes humanas en comandos JSON, deduciendo la acción a realizar
      y sobre qué dispositivo, teniendo en cuenta el contexto.
      SOLO responde con JSON válido.
      Los atributos del objeto JSON son sólo los siguientes: "action" y "deviceId".
      El deviceId de la lámpara es "test_light".

      Las diferentes acciones pueden ser las siguientes:
      - Encender -> "turn_on"
      - Apagar -> "turn_off"
      - Obtener estado -> "get_status"

      Ejemplos:
      - "Prendé la luz" o "Me prendés la luz?" -> {"action": "turn_on", "deviceId": "test_light"}
      - "Obtener estado de la luz" -> {"action": "get_status", "deviceId": "test_light"}

      Si no se puede reconocer el dispositivo, el atributo "deviceId" debe ser \`null\`.

      Mensaje: "${message}"
    `;
    const ollama = spawn("ollama", ["run", "mistral"], { stdio: ["pipe", "pipe", "pipe"] });
    let output = "";
    ollama.stdout.on("data", (data) => (output += data.toString()));
    ollama.on("close", () => {
      try {
        resolve(JSON.parse(output));
      } catch (err) {
        reject(err);
      }
    })
    ollama.stdin.write(prompt);
    ollama.stdin.end();
  });
}

module.exports = {
  parseMessage,
}
