import type { ReactNode } from 'react';
import type { Checked, Detail, Visit } from '../catalog/visit';

function CheckedBy({ publisher, url, on }: Checked) {
  return (
    <a className="checked" href={url}>
      {publisher} · dicek {on}
    </a>
  );
}

/** A rule or warning that has to be read before the opening hours. */
export function Notice({ value, checked }: Detail) {
  return (
    <div className="notice">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9.2" />
        <path d="M12 11.2v5M12 7.6v.1" />
      </svg>
      <div>
        <p>{value}</p>
        {checked && <CheckedBy {...checked} />}
      </div>
    </div>
  );
}

/** Rows of label and value. Children add rows of their own. */
export function Facts({ facts, children }: Pick<Visit, 'facts'> & { children?: ReactNode }) {
  return (
    <dl className="facts">
      {facts.map(({ label, value, checked }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {value}
            {checked && <CheckedBy {...checked} />}
          </dd>
        </div>
      ))}
      {children}
    </dl>
  );
}

/** Opens Google Maps in a new tab, so the map in Singgah keeps its place. */
export function Route({ href, name }: { href: string; name: string }) {
  return (
    <a
      className="route"
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Buka rute ke ${name} di Google Maps, tab baru`}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.5 3.5 3.4 10.6l7.4 2.6 2.6 7.4z" />
      </svg>
      Buka rute
    </a>
  );
}
