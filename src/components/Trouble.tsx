import { NAME_MAX } from '../../shared/exam';
import { t } from '../i18n';

/** Why something that needs the server did not work. */
export function Trouble({ code }: { code: string }) {
  return (
    <p role="alert" className="trouble">
      {code === 'offline'
        ? t('The server did not answer. Check your connection and try again.')
        : code === 'name'
          ? t('This name cannot be printed. Use letters, and no more than {n} of them.', { n: NAME_MAX })
          : code === 'date'
            ? t('The date must be today’s date.')
            : code === 'message'
              ? t('Write a few words about the mistake first.')
              : code === 'too-often'
                ? t('That was too often in one hour. Try again a little later.')
                : t('Something went wrong on the server. Try again in a minute.')}
    </p>
  );
}
