import fs from "fs";
import ffmpeg from "fluent-ffmpeg";
import { parseMessage, parseVoice } from "../lib/parse-input.js";

async function setupTelegram(bot, commandProcessor) {
  const BOT_TOKEN = process.env.BOT_TOKEN;
  bot.on('text', async(msg) => {
    try {
      const { chat: { id: chatId }, text } = msg;
      const command = await parseMessage(text);
      const context = { userId: chatId };
      commandProcessor.handle(command, context);
    } catch(err) {
      console.error(`Telegram listener error: ${err}`)
    }
  });

  bot.on('voice', async (msg) => {
    try {
      // Get audio file
      const file = await bot.getFile(msg.voice.file_id);
      const url = `https://api.telegram.org/file/bot${BOT_TOKEN}/${file.file_path}`;

      const oggPath = `./tmp/temp_${msg.message_id}.ogg`;
      const wavPath = `./tmp/temp_${msg.message_id}.wav`;

      const res = await fetch(url);
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(oggPath, buffer);

      // 3. Convertir OGG → WAV con ffmpeg
      await new Promise((resolve, reject) => {
        ffmpeg(oggPath).toFormat("wav").on("end", resolve).on("error", reject).save(wavPath);
      });

      // First, get text from audio
      const textInput = await parseVoice(wavPath);

      // And now, parse the text input as we do in "message" event
      console.log('VOZ A TEXTO ---------->>>', textInput);
      const command = await parseMessage(textInput);
      const context = { userId: msg.chat.id };
      commandProcessor.handle(command, context);

    } catch (err) {
      console.error("Voice parsing error: ", err);
    }

  });
}

export default setupTelegram;
