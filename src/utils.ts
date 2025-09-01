import { parse } from "csv-parse"; // mantido caso ainda queira usar CSV
import fs from "node:fs";
import type { ContactsJson } from "./types.js";

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function readCsv(path: string) {
  const file = fs.createReadStream(path);
  const rows: any[] = [];
  return new Promise<any[]>((resolve, reject) => {
    file
      .pipe(parse({ columns: true, trim: true }))
      .on("data", (r) => rows.push(r))
      .on("end", () => resolve(rows))
      .on("error", reject);
  });
}

export function appendCsv(path: string, line: string) {
  fs.appendFileSync(path, line.endsWith("\n") ? line : line + "\n");
}

export function readJson<T = any>(path: string): T {
  const raw = fs.readFileSync(path, "utf-8");
  return JSON.parse(raw) as T;
}

export function onlyDigits(s: string) {
  return (s || "").replace(/\D/g, "");
}

export function toContact(
  x: string | { phone: string; name?: string; link?: string }
) {
  if (typeof x === "string") return { phone: onlyDigits(x) };
  return { phone: onlyDigits(x.phone), name: x.name, link: x.link };
}

export function validateContactsJson(data: ContactsJson) {
  if (!data?.senderPhoneNumberId)
    throw new Error("contacts.json: 'senderPhoneNumberId' é obrigatório.");
  if (!data?.recipients?.length)
    throw new Error("contacts.json: 'recipients' vazio.");
}
