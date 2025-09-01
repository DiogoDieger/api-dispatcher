import { postGraph } from "./meta.js";

export async function sendTemplateMessage(
  phoneNumberId: string,
  to: string,
  templateName: string,
  lang: string,
  variables: string[],
  buttonUrlOptional?: string,
  useBodyVars: boolean = true,
  headerImageUrl?: string // 👈 novo parâmetro
) {
  if (!phoneNumberId) throw new Error("phoneNumberId vazio.");

  const components: any[] = [];

  // Header IMAGE é obrigatório se template pede imagem
  if (headerImageUrl) {
    components.push({
      type: "header",
      parameters: [
        {
          type: "image",
          image: { link: headerImageUrl },
        },
      ],
    });
  } else {
    throw new Error(
      `Template ${templateName} exige HEADER IMAGE mas nenhuma URL foi fornecida.`
    );
  }

  if (useBodyVars && variables.length > 0) {
    components.push({
      type: "body",
      parameters: variables.map((v) => ({ type: "text", text: v })),
    });
  }

  if (buttonUrlOptional) {
    components.push({
      type: "button",
      sub_type: "url",
      index: "0",
      parameters: [{ type: "text", text: buttonUrlOptional }],
    });
  }

  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: lang },
      components,
    },
  };

  return postGraph(phoneNumberId, "/messages", payload);
}
