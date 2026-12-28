import type { ProvinceCatalog } from '../../catalog/validate';
import { DestinationArt } from '../../components/DestinationArt';
import { Region } from '../../components/Region';
import { destinationPath } from '../../utils/routes';

export function DestinationList({ province, destinations }: ProvinceCatalog) {
  return (
    <ul className="postcards" role="list">
      {destinations.map((destination) => (
        <li key={destination.id}>
          <a className="postcard" href={destinationPath(province, destination)}>
            <div className="picture">
              <DestinationArt
                entryId={destination.id}
                categoryId={destination.categoryId}
                layout="card"
              />
              <span className="kind">{destination.kind === 'place' ? 'Tempat' : 'Kawasan'}</span>
            </div>
            <div className="caption">
              <Region name={destination.region} />
              <h3>{destination.name}</h3>
              <p>{destination.summary}</p>
              <span className="action">
                Lihat detail
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M3 12h17m-7-7 7 7-7 7" />
                </svg>
              </span>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
