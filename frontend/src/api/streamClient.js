import { API_BASE_URL } from "./axiosClient";

/**
 * Streams a Server-Sent Events response from a POST endpoint using fetch (EventSource doesn't support POST/headers).
 *
 * @param {string} path - e.g. "/resume/generate"
 * @param {object} body - JSON payload
 * @param {(token: string) => void} onToken - called for every streamed token
 * @param {() => void} onDone - called when the stream finishes
 * @param {(err: Error) => void} onError - called on failure
 */
export const streamSSE = async ({ path, body, onToken, onDone, onError }) => {
  const token = localStorage.getItem("accessToken");

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok || !response.body) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || `Request failed with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop(); // keep incomplete chunk for next read

      for (const event of events) {
        const line = event.trim();
        if (!line.startsWith("data:")) continue;

        const jsonStr = line.replace(/^data:\s*/, "");
        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed.error) {
            onError?.(new Error(parsed.error));
            return;
          }
          if (parsed.done) {
            onDone?.();
            return;
          }
          if (parsed.token) {
            onToken(parsed.token);
          }
        } catch {
          // ignore malformed keep-alive fragments
        }
      }
    }
    onDone?.();
  } catch (err) {
    onError?.(err);
  }
};
