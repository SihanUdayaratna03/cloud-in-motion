import { Component, type ReactNode } from 'react';
import { t } from '../i18n';

const RELOADED = 'cloud-in-motion-reloaded';

/**
 * Catches a page that fails to open. After a new release the old files of a page are gone, so a tab that
 * was open from before cannot load them: one reload brings the new ones. Anything else gets a plain
 * message instead of an empty screen.
 */
export class Crash extends Component<{ children: ReactNode; path: string }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    const message = error instanceof Error ? error.message : '';
    const stale = /dynamically imported module|Importing a module script failed|error loading dynamically/i.test(message);
    let last = 0;
    try {
      last = Number(sessionStorage.getItem(RELOADED) ?? 0);
    } catch {
      /* No storage: show the message. */
    }
    if (stale && Date.now() - last > 30_000) {
      try {
        sessionStorage.setItem(RELOADED, String(Date.now()));
      } catch {
        /* Reload anyway. */
      }
      location.reload();
    }
  }

  componentDidUpdate(before: { path: string }) {
    // Another page may work: going there clears the message.
    if (before.path !== this.props.path && this.state.failed) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="page missing" role="alert">
        <h1>{t('This page did not open')}</h1>
        <p>{t('Your progress is safe. Load the page again, and if that does not help, report it with the button at the bottom.')}</p>
        <p className="row">
          <button type="button" className="btn primary" onClick={() => location.reload()}>
            {t('Load the page again')}
          </button>
        </p>
      </main>
    );
  }
}
