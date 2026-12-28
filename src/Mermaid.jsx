import React, { useEffect, useRef } from 'react';
import { toLetters } from './maths.js';

const dark = matchMedia('(prefers-color-scheme: dark)');
let library, theme, counter = 0; // Mermaid is large, so it loads only the first time a diagram is shown
const drawn = new Map(); // finished drawings by colours and source, so that an answer still being written does not draw them again

/** The page's own colours as #rrggbb, because Mermaid cannot read oklch() */
const dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
function colours() {
  const probe = document.body.appendChild(document.createElement('i'));
  const list = ['glow', 'ink', 'deep', 'soft', 'panel', 'page', 'line'].map((name) => {
    probe.style.color = `var(--${name})`;
    dot.fillStyle = getComputedStyle(probe).color;
    dot.fillRect(0, 0, 1, 1);
    return `#${[...dot.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('')}`;
  });
  probe.remove();
  return list;
}
const keyOf = (code) => colours().join() + code;
/** Mermaid source -> SVG markup. Throws on invalid source (e.g. a block still streaming in). */
async function renderMermaid(code) {
  const mermaid = await (library ||= import('mermaid').then((m) => m.default));
  const key = keyOf(code), list = colours(), [glow, ink, deep, soft, panel, page, line] = list;
  if (drawn.has(key)) return drawn.get(key);
  if (theme !== list.join()) {
    theme = list.join();
    const fontFamily = "'Atkinson Hyperlegible Next Variable', system-ui, sans-serif";
    mermaid.initialize({
      startOnLoad: false, securityLevel: 'strict', theme: 'base', look: 'classic', fontFamily,
      themeVariables: {
        darkMode: dark.matches, fontFamily, background: page, textColor: ink, titleColor: ink, lineColor: soft,
        primaryColor: glow, primaryTextColor: ink, primaryBorderColor: deep, secondaryColor: panel, secondaryTextColor: ink, secondaryBorderColor: soft, tertiaryColor: panel, tertiaryTextColor: ink, tertiaryBorderColor: line,
        clusterBkg: panel, clusterBorder: line, edgeLabelBackground: page, noteBkgColor: panel, noteTextColor: ink, noteBorderColor: soft,
      },
    });
  }
  const text = code.replace(/(?<!\$)\$([^$\n]+)\$(?!\$)/g, (_, tex) => toLetters(tex)); // an arrow marked $\epsilon$ says ε
  await mermaid.parse(text);
  const { svg } = await mermaid.render(`vtu-mmd-${++counter}`, text);
  drawn.set(key, svg);
  return svg;
}

function paint(box) {
  const { code } = box.dataset;
  const ready = drawn.get(keyOf(code));
  if (ready) { box.innerHTML = ready; return; } // produced by mermaid in strict mode
  renderMermaid(code).then((svg) => { if (box.dataset.code === code) box.innerHTML = svg; }, () => {
    box.replaceChildren(Object.assign(document.createElement('pre'), { textContent: code }));
  });
}
dark.addEventListener('change', () => document.querySelectorAll('.diagram').forEach(paint)); // diagrams follow light and dark

/** Replace ```mermaid code blocks inside rendered markdown with drawn diagrams */
export function renderMermaidBlocks(root) {
  for (const source of root?.querySelectorAll('pre > code.language-mermaid') || []) {
    const pre = source.parentElement, code = source.textContent;
    const swap = () => {
      const box = document.createElement('div');
      box.className = 'diagram';
      box.dataset.code = code;
      pre.replaceWith(box);
      paint(box);
    };
    if (drawn.has(keyOf(code))) swap();
    else renderMermaid(code).then(() => pre.isConnected && swap(), () => { /* incomplete or invalid diagram: keep showing its source */ });
  }
}

export default function MermaidDiagram({ code }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.dataset.code = code; paint(ref.current); }, [code]);
  return <div ref={ref} className="diagram" />;
}
