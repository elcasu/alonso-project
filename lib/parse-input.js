import { spawn } from "child_process";

export async function parseVoice(wavPath) {
  return new Promise((resolve, reject) => {
    const whisperPath = "./bin/whisper.cpp";
    const whisper = spawn(`${whisperPath}/build/bin/whisper-cli`, [
      "-m", `${whisperPath}/models/ggml-base.bin`,
      "-l", "es",
      "-f", wavPath,
      "--no-prints",
    ]);

    let output = "";
    whisper.stdout.on("data", (data) => (output += data.toString()));
    whisper.stderr.on("data", (data) => console.error("Whisper:", data.toString()));

    whisper.on("close", () => {
      const lines = output.split("\n").filter(Boolean);
      const text = lines.at(-1) || "";
      resolve(text.trim());
    });
  });
}

export async function parseMessage(message) {
  return new Promise((resolve, reject) => {
    const prompt = `
      Contexto:
      Se trata de un sistema de control remoto de dispositivos hogareños. Por el momento
      solo tengo disponible una lámpara.

      Tu tarea es traducir órdenes humanas en comandos JSON, deduciendo la acción a realizar
      y sobre qué dispositivo, teniendo en cuenta el contexto.
      *SOLO responde con un JSON válido.*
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
      Es de vital importancia que la respuesta sea solo un objeto JSON.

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
