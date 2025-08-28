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

      Ejemplos:
      "Prendé la luz" o "Me prendés la luz?" -> {"action": "turn_on", "device": "test_light"}

      Si no se puede reconocer el dispositivo, el atributo "device" debe ser "none_specified"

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
