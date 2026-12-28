// Optional cloud chat. LM Studio stays the default: nothing here runs unless NVIDIA is picked in Settings.
export const NVIDIA_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b';

const reasons = (model) => ({
  401: 'NVIDIA did not accept the API key. Check it in Settings, or create a new one at build.nvidia.com.',
  402: 'This NVIDIA account has no credits left. Check it at build.nvidia.com, or switch back to LM Studio in Settings.',
  403: 'NVIDIA did not accept the API key. Check it in Settings, or create a new one at build.nvidia.com.',
  404: `NVIDIA does not offer the model "${model}". Change the model name in Settings.`,
  429: 'NVIDIA is limiting how fast you can ask. Wait a minute, then retry.'
});

/** Starts a streamed answer. Throws an Error whose message can be shown as it is. */
export async function askNvidia({ key, model, messages, temperature, maxTokens, signal, url = process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1' }) {
  key = String(key || '').trim();
  if (!key) throw new Error('Add your NVIDIA API key in Settings, or switch back to LM Studio there.');
  // fetch() quotes a malformed header in its error, which would print the key on screen and in the log
  if (!/^[\w-]+$/.test(key)) throw new Error('That does not look like an NVIDIA API key. Copy it again from build.nvidia.com into Settings.');

  let res;
  try {
    res = await fetch(`${url}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      // These models think before they answer, so thinking gets its own room on top of the answer length
      body: JSON.stringify({ model, messages, temperature, max_tokens: maxTokens + 8192, stream: true }),
      signal
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error('Could not reach NVIDIA. Check your internet connection, or switch back to LM Studio in Settings.');
  }
  if (!res.ok) throw new Error(reasons(model)[res.status] || `NVIDIA returned HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res;
}
