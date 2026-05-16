export default function Ticker() {
  const items = [
    { label: 'API Connected', status: 'online' },
    { label: 'Model Ready', status: 'active' },
    { label: 'Online', status: 'online' },
    { label: 'Thinking...', status: 'active' },
  ];

  const renderItems = () =>
    items.map((item, i) => (
      <li
        key={i}
        className="flex items-center gap-1.5 whitespace-nowrap px-4 text-[10px] font-medium uppercase tracking-[0.04em] text-text-primary"
      >
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full ${
            item.status === 'online'
              ? 'bg-success shadow-[0_0_4px_rgba(16,185,129,0.5)]'
              : 'bg-accent-orange shadow-[0_0_4px_rgba(255,123,0,0.5)]'
          }`}
        />
        {item.label}
      </li>
    ));

  return (
    <div
      className="relative mx-3 mb-2 h-7 overflow-hidden rounded-lg opacity-60"
      style={{
        maskImage: 'linear-gradient(transparent, black 20%, black 80%, transparent)',
        WebkitMaskImage: 'linear-gradient(transparent, black 20%, black 80%, transparent)',
      }}
    >
      <div className="flex h-full w-max items-center animate-ticker">
        <ul className="flex h-full items-center list-none p-0 m-0 flex-shrink-0">
          {renderItems()}
        </ul>
        <ul className="flex h-full items-center list-none p-0 m-0 flex-shrink-0">
          {renderItems()}
        </ul>
      </div>
    </div>
  );
}
