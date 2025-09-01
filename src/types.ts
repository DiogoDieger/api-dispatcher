export type Contact = {
  phone: string;
  name?: string;
  link?: string;
  image?: string; // 👈 novo
};

export type ContactsJson = {
  senderPhoneNumberId: string;
  templateName?: string;
  templateLang?: string;
  useBodyVars?: boolean;
  defaultVars?: { name?: string; link?: string };
  defaultImage?: string; // 👈 novo
  recipients: Array<string | Contact>;
};
