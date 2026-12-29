import { useEffect, useRef, useState } from 'react';
import type { Certificate as Data } from '../../shared/exam';
import { Icon } from '../engine/icons';
import { t } from '../i18n';
import { addressOf, download, draw, longDate, PAGE, titleOf } from '../lib/certificate';

/** The certificate on screen, with the buttons that save it as a file. */
export function Certificate({ c }: { c: Data }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'' | 'busy' | 'failed'>('');

  useEffect(() => {
    void draw(canvas.current!, c, 2246);
  }, [c]);

  const get = async (as: 'pdf' | 'png') => {
    setState('busy');
    try {
      await download(c, as);
      setState('');
    } catch {
      setState('failed');
    }
  };

  return (
    <>
      <canvas
        ref={canvas}
        width={PAGE.w}
        height={PAGE.h}
        role="img"
        aria-label={`Certificate of Achievement. ${c.name}. ${titleOf(c)}. ${c.score}%. ${longDate(c.date)}. ${c.number}`}
      />
      <div className="row">
        <button type="button" className="btn primary big" disabled={state === 'busy'} onClick={() => get('pdf')}>
          <Icon name="down" size={20} /> {t('Download PDF')}
        </button>
        <button type="button" className="btn big" disabled={state === 'busy'} onClick={() => get('png')}>
          {t('Download as a picture')}
        </button>
      </div>
      {state === 'failed' && <p role="alert">{t('The file could not be made. Try the other format, or another browser.')}</p>}
    </>
  );
}

const onLinkedIn = (c: Data) =>
  `https://www.linkedin.com/profile/add?${new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: titleOf(c),
    organizationName: 'Cloud in Motion',
    issueYear: c.date.slice(0, 4),
    issueMonth: String(Number(c.date.slice(5, 7))),
    certUrl: `https://${addressOf(c)}`,
    certId: c.number,
  })}`;

/** The address that proves the certificate, ready to pass on. */
export function Share({ c }: { c: Data }) {
  const [copied, setCopied] = useState(false);
  const address = addressOf(c);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${address}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2_000);
    } catch {
      /* The address is on the page, and can be selected by hand. */
    }
  };
  return (
    <div className="share">
      <code>{address}</code>
      <div className="row">
        <button type="button" className="btn" onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={18} /> {t(copied ? 'Copied' : 'Copy the address')}
        </button>
        <a className="btn" href={onLinkedIn(c)} target="_blank" rel="noreferrer">
          {t('Add it to LinkedIn')}
        </a>
      </div>
    </div>
  );
}
