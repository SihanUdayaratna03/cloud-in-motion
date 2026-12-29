import { useState } from 'react';
import { Icon } from '../engine/icons';
import { t } from '../i18n';

export function Command({ note, code }: { note: string; code: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState('ok');
    } catch {
      setState('fail');
    }
    setTimeout(() => setState('idle'), 1800);
  };
  return (
    <figure className="command">
      <figcaption>{note}</figcaption>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
      <button type="button" onClick={copy}>
        <Icon name={state === 'ok' ? 'check' : 'copy'} size={16} />
        <span aria-live="polite">{t(state === 'ok' ? 'Copied' : state === 'fail' ? 'Select and copy' : 'Copy')}</span>
      </button>
    </figure>
  );
}
