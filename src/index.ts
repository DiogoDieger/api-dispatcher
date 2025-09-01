import "dotenv/config";
import {
  appendCsv,
  readJson,
  sleep,
  toContact,
  validateContactsJson,
} from "./utils.js";
import { sendTemplateMessage } from "./sendTemplate.js";
import type { Contact, ContactsJson } from "./types.js";

const DEFAULT_TEMPLATE_NAME = "live_started_now";
const DEFAULT_TEMPLATE_LANG = "pt_BR";
const DELAY = Number(process.env.SEND_DELAY_MS ?? 500);

async function main() {
  const cfg = readJson<ContactsJson>("contacts.json");
  validateContactsJson(cfg);

  const phoneNumberId = cfg.senderPhoneNumberId;
  const templateName = cfg.templateName || DEFAULT_TEMPLATE_NAME;
  const templateLang = cfg.templateLang || DEFAULT_TEMPLATE_LANG;
  const useBodyVars = cfg.useBodyVars ?? true; // 👈 pega do JSON

  const defName = cfg.defaultVars?.name ?? "amigo";
  const defLink = cfg.defaultVars?.link ?? "";

  const recipients: Contact[] = cfg.recipients.map(toContact);

  console.log(`Remetente (phone_number_id): ${phoneNumberId}`);
  console.log(`Template: ${templateName} (${templateLang})`);
  console.log(`Destinatários: ${recipients.length}`);
  console.log(`useBodyVars: ${useBodyVars}`);

  appendCsv("sent.csv", "phone,status,message_id,error");
  appendCsv("errors.csv", "phone,error");

  const defImage = cfg.defaultImage;

  for (let i = 0; i < recipients.length; i++) {
    const c = recipients[i];
    const phone = c.phone;
    const name = c.name ?? defName;
    const link = c.link ?? defLink;
    const image = c.image ?? defImage; // 👈 pega do contato ou do default

    const vars = [name, link]; // só usados se useBodyVars = true

    try {
      const res = await sendTemplateMessage(
        phoneNumberId,
        phone,
        templateName,
        templateLang,
        vars,
        link,
        useBodyVars,
        image // 👈 imagem do header
      );

      const msgId = res?.messages?.[0]?.id ?? "";
      console.log(`[${i + 1}/${recipients.length}] OK ${phone} msgId=${msgId}`);
      appendCsv("sent.csv", `${phone},OK,${msgId},`);
    } catch (err: any) {
      const detail = err?.response?.data
        ? JSON.stringify(err.response.data)
        : String(err);
      console.error(
        `[${i + 1}/${recipients.length}] FAIL ${phone} -> ${detail}`
      );
      appendCsv("errors.csv", `${phone},${detail.replace(/,/g, ";")}`);
    }

    await sleep(DELAY);
  }

  console.log("Processo concluído.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
