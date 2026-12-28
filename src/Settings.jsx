import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { store } from './store.js';
import { game, settings, setSetting, onNvidia } from './state.js';
import { vault, loadStatus, manageModel } from './vault.js';
import { setQuiet } from './reward.js';
import { Icon } from './Icon.jsx';

const shown = store(false);
export const openSettings = () => shown.set(true);

export default function Settings() {
  const open = shown.use(), box = useRef(null);
  useLayoutEffect(() => {
    if (open && !box.current.open) box.current.showModal();
    else if (!open && box.current.open) box.current.close();
  }, [open]);
  useEffect(() => { if (open) loadStatus(); }, [open]);
  return (
    <dialog id="settings" ref={box} aria-labelledby="settingsname" onClose={() => shown.set(false)} onClick={(e) => e.target === box.current && shown.set(false)}>
      {open && <Fields />}
    </dialog>
  );
}

function Text({ name, label, hint, ...rest }) {
  const value = settings.use((s) => s[name]);
  return <label className="ask">{label}<input value={value} autoComplete="off" spellCheck={false} onChange={(e) => setSetting(name, e.target.value)} {...rest} />{hint && <small>{hint}</small>}</label>;
}
const Switch = ({ label, hint, ...rest }) => <label className="field"><span>{label}{hint && <small>{hint}</small>}</span><input type="checkbox" role="switch" className="switch" {...rest} /></label>;

function Models({ name, legend, type, auto, manage }) {
  const { lm, busy } = vault.use(), chosen = settings.use((s) => s[name]);
  const list = lm.modelList.filter((m) => m.type === type);
  return (
    <fieldset className="models">
      <legend>{legend}</legend>
      {auto && <label className="choice"><input type="radio" name={name} checked={chosen === ''} onChange={() => setSetting(name, '')} /><span>{auto}</span></label>}
      {list.map((m) => (
        <div key={m.id} className="choice">
          <label><input type="radio" name={name} checked={chosen === m.id} onChange={() => setSetting(name, m.id)} /><span>{m.name}<small>{[m.sizeBytes && `${(m.sizeBytes / 1e9).toFixed(1)} GB`, m.quantization, m.vision && 'reads images', m.loaded ? 'loaded' : 'not loaded'].filter(Boolean).join(', ')}</small></span></label>
          {manage && lm.canManage && <button type="button" className="key alt small" disabled={!!busy} aria-label={`${m.loaded ? 'Unload' : 'Load'} ${m.name}`} onClick={() => manageModel(m.loaded ? 'unload' : 'load', m)}>{busy === m.id ? 'Working' : m.loaded ? 'Unload' : 'Load'}</button>}
        </div>
      ))}
      {!list.length && <p className="fine">{lm.connected ? 'None found. Download one in LM Studio.' : 'Your models are listed here when LM Studio is on.'}</p>}
    </fieldset>
  );
}

function Fields() {
  const s = settings.use(), { lm, checked, busy, modelError } = vault.use(), quiet = game.use((g) => g.quiet), nvidia = onNvidia(s);
  return (
    <>
      <div className="head"><h2 id="settingsname">Settings</h2><button type="button" className="chip round" aria-label="Close settings" onClick={() => shown.set(false)}><Icon name="close" /></button></div>
      <Switch label="Sounds" checked={!quiet} onChange={(e) => setQuiet(!e.target.checked)} />

      <section>
        <h3>Who answers</h3>
        <label className="choice"><input type="radio" name="provider" checked={!nvidia} onChange={() => setSetting('provider', 'lmstudio')} /><span>LM Studio on this Mac<small>Works offline. Nothing leaves this Mac.</small></span></label>
        <label className="choice"><input type="radio" name="provider" checked={nvidia} onChange={() => setSetting('provider', 'nvidia')} /><span>NVIDIA<small>Needs the internet and a key. Your question, the last few messages and the parts of your notes used to answer are sent to NVIDIA.</small></span></label>
        {nvidia && (
          <div className="stack">
            <Text name="nvidiaKey" label="NVIDIA key" type="password" placeholder="nvapi-..." />
            <Text name="nvidiaModel" label="NVIDIA model" placeholder="nvidia/nemotron-3-ultra-550b-a55b" />
            <p className="fine">Create a key at <a href="https://build.nvidia.com" target="_blank" rel="noreferrer">build.nvidia.com</a>. It is saved in this browser on this Mac.</p>
          </div>
        )}
      </section>

      <section>
        <h3>LM Studio</h3>
        <div className="row bottom"><Text name="url" label="Address" placeholder="http://localhost:1234/v1" /><button type="button" className="key small" onClick={loadStatus}>Connect</button></div>
        <p className={checked && !lm.connected ? 'error' : 'fine'} role="status">{!checked ? 'Checking' : lm.connected ? 'Connected.' : `Not connected${lm.error ? ` (${lm.error})` : ''}. Open LM Studio, start its local server, then press Connect.`}</p>
        <Models name="chatModel" legend="Chat model" type="llm" manage />
        <Models name="embedModel" legend="Search model" type="embedding" auto="Choose for me (the loaded one)" manage />
        <Switch label="Search notes by meaning" hint={`Uses the search model as well as the words. ${lm.defaultEmbeddingModel ? `Found ${lm.defaultEmbeddingModel}.` : 'Without one, only words are matched.'}`} checked={s.useEmbeddings} onChange={(e) => setSetting('useEmbeddings', e.target.checked)} />
        <Models name="ocrModel" legend="Model that reads scanned PDFs" type="llm" auto="Choose for me (an OCR model if there is one, else one that reads images)" />
        {busy && <p className="wait">Working on {busy}. Loading can take a minute.</p>}
        {modelError && <p className="error" role="alert">{modelError}</p>}
        {lm.connected && !lm.canManage && <p className="fine">Loading and unloading from here needs LM Studio 0.4 or newer. Choosing a model still works if it is loaded in LM Studio.</p>}
      </section>

      <section>
        <h3>Answer length</h3>
        <Text name="maxTokens" label="Most tokens in an answer" type="number" min="512" step="256" hint="1,000 tokens are about 750 words. Models that think first spend part of this on thinking." />
      </section>

      <details open={!!s.cloudOcrUrl}>
        <summary>Read scanned PDFs with NVIDIA instead</summary>
        <div className="stack">
          <p className="fine">Off while the address is empty. If you enter one, scanned pages are sent there and leave this Mac.</p>
          <Text name="cloudOcrUrl" label="Address" placeholder="https://integrate.api.nvidia.com/v1/chat/completions" />
          <Text name="cloudOcrModel" label="Model" />
          <Text name="cloudOcrKey" label="Key" type="password" placeholder="nvapi-..." />
        </div>
      </details>
      <p className="fine">Your papers, notes, search and chats are kept on this Mac, and nothing tracks you. The app goes online only for what you choose: NVIDIA for chat, NVIDIA for scanned pages, and downloading question papers.</p>
    </>
  );
}
