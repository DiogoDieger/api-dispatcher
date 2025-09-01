import axios, { AxiosError } from "axios";

const BASE_URL = "https://graph.facebook.com/v21.0";
const token = process.env.WHATSAPP_TOKEN!;
if (!token) throw new Error("Faltou WHATSAPP_TOKEN no .env");

export async function postGraph(
  phoneNumberId: string,
  endpoint: string,
  body: object,
  attempt = 1,
  max = Number(process.env.RETRY_MAX ?? 5)
): Promise<any> {
  try {
    const { data } = await axios.post(
      `${BASE_URL}/${phoneNumberId}${endpoint}`,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );
    return data;
  } catch (e) {
    const err = e as AxiosError<any>;
    const status = err.response?.status;
    const isRetryable = status === 429 || (status && status >= 500);

    if (isRetryable && attempt < max) {
      const wait = Math.min(60000, 2 ** attempt * 500);
      console.warn(
        `Retry ${attempt}/${max} (status ${status}). Aguardando ${wait}ms...`
      );
      await new Promise((r) => setTimeout(r, wait));
      return postGraph(phoneNumberId, endpoint, body, attempt + 1, max);
    }
    throw err;
  }
}
