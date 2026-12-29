import { useEffect, useRef, useState, type FormEvent } from 'react';
import { t, useLang } from '../i18n';
import { call, codeOf } from '../lib/api';
import { Trouble } from './Trouble';

/** A link that opens a small form for telling the owner about a mistake on this page. */
export function Report() {
  const lang = useLang();
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'' | 'busy' | 'sent' | { failed: string }>('');

  useEffect(() => {
    if (open) box.current?.showModal();
  }, [open]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setState('busy');
    try {
      await call('POST', 'report', { place: location.pathname, lang, message });
      setMessage('');
      setState('sent');
    } catch (e) {
      setState({ failed: codeOf(e) });
    }
  };
  const close = () => {
    setOpen(false);
    setState('');
  };

  return (
    <>
      <button type="button" className="as-link report-open" onClick={() => setOpen(true)}>
        {t('Report a mistake')}
      </button>
      {open && (
        <dialog
          ref={box}
          className="report"
          aria-labelledby="report-title"
          onClose={close}
          onClick={(e) => e.target === box.current && close()}
        >
          <form onSubmit={send}>
            <h2 id="report-title">{t('Report a mistake')}</h2>
            {state === 'sent' ? (
              <p role="status">{t('Thank you. Your message was sent.')}</p>
            ) : (
              <>
                <label>
                  {t('What is wrong on this page? You can write in Sinhala or English.')}
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={5}
                    autoFocus
                  />
                </label>
                <p className="hint">{t('Only the message and the address of the page are sent.')}</p>
                {typeof state === 'object' && <Trouble code={state.failed} />}
              </>
            )}
            <div className="row">
              {state !== 'sent' && (
                <button type="submit" className="btn primary" disabled={state === 'busy'}>
                  {t('Send the message')}
                </button>
              )}
              <button type="button" className="btn" onClick={close}>
                {t('Close')}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}
