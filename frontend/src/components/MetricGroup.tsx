type MetricItem = {
  label: string;
  value: string;
};

type MetricGroupProps = {
  title: string;
  items: MetricItem[];
};

export function MetricGroup({ title, items }: MetricGroupProps) {
  return (
    <article className="metric-group">
      <p className="card-label">{title}</p>
      <dl className="metric-list">
        {items.map((item) => (
          <div className="metric-row" key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
