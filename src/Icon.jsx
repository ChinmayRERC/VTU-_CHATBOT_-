import React, { useState } from 'react';

export const Icon = ({ name, className = '' }) => <svg className={`icon ${className}`} aria-hidden="true"><use href={`#i-${name}`} /></svg>;

/** Deleting asks once more, in place */
export function Remove({ label, question, onRemove }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button type="button" className="tool" aria-label={label} title={label} onClick={() => setAsking(true)}><Icon name="bin" /></button>;
  return (
    <span className="sure" role="group" aria-label={question}>
      <span>{question}</span>
      <button type="button" className="link danger" autoFocus onClick={() => { setAsking(false); onRemove(); }}>Delete</button>
      <button type="button" className="link" onClick={() => setAsking(false)}>Keep</button>
    </span>
  );
}
