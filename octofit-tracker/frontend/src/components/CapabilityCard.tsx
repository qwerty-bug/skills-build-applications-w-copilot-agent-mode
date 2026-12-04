import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  path: string;
  dataKey: string;
  emptyText: string;
  renderItem: (item: T) => React.ReactNode;
};

export function CapabilityCard<T>({
  title,
  description,
  path,
  dataKey,
  emptyText,
  renderItem,
}: Props<T>) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setItems(null);
    setError(null);

    getJson<Record<string, T[]>>(path)
      .then((data) => {
        if (active) setItems(data[dataKey] ?? []);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Unable to load data');
        }
      });

    return () => {
      active = false;
    };
  }, [path, dataKey]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {items === null && error === null && (
          <p role="status">Loading {title.toLowerCase()}...</p>
        )}
        {error !== null && (
          <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>
        )}
        {items !== null && items.length === 0 && (
          <p>{emptyText}</p>
        )}
        {items !== null && items.length > 0 && (
          <ul className="list-group list-group-flush">
            {items.map((item, index) => (
              <li className="list-group-item" key={index}>{renderItem(item)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
