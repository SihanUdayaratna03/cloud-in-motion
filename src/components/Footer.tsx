import { cloudList } from '../clouds';

export function Footer() {
  return (
    <footer className="foot">
      <p>
        Cloud in Motion is an independent learning project. It is not made or endorsed by Amazon Web Services or Microsoft. Service names
        belong to their owners. Limits and prices change, so check the official documentation for{' '}
        {cloudList.map((c, i) => (
          <span key={c.id}>
            {i > 0 && ' or '}
            <a href={c.docs}>{c.name}</a>
          </span>
        ))}{' '}
        before you build.
      </p>
      <p>
        <a href="https://github.com/SihanUdayaratna03/cloud-in-motion">Source code on GitHub</a>
      </p>
    </footer>
  );
}
