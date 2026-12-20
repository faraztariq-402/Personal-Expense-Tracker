'use client';

export function Skeleton({ width = '100%', height = 16, radius, className = '', style }) {
  return (
    <span
      className={`skeleton ${className}`.trim()}
      style={{
        width,
        height,
        borderRadius: radius,
        ...style
      }}
      aria-hidden="true"
    />
  );
}

export function StatCardsSkeleton({ count = 3, showBadge = true }) {
  return (
    <div
      className="stat-cards-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${count}, 1fr)`,
        gap: count === 4 ? '1.25rem' : '1.5rem',
        marginBottom: '2rem'
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div className="stat-card" key={i}>
          <Skeleton width={52} height={52} radius="var(--radius-md)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <Skeleton width="55%" height={12} />
            <Skeleton width="75%" height={26} />
            {showBadge && <Skeleton width="50%" height={20} className="skeleton-pill" />}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5, columns = 6 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <tr key={rowIdx}>
          {Array.from({ length: columns }).map((__, colIdx) => {
            const width =
              colIdx === 0
                ? '75%'
                : colIdx === 1
                  ? '88%'
                  : colIdx === columns - 1
                    ? '64px'
                    : '60%';
            return (
              <td key={colIdx}>
                <Skeleton
                  width={width}
                  height={colIdx === columns - 1 ? 26 : 16}
                  className={colIdx === 2 || colIdx === 4 ? 'skeleton-pill' : ''}
                  style={colIdx === columns - 1 ? { marginLeft: 'auto' } : undefined}
                />
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

export function BudgetGaugeSkeleton({ size = 130 }) {
  return (
    <div style={{ textAlign: 'center', padding: '1rem 0' }}>
      <div style={{ width: size, height: size, margin: '0 auto', position: 'relative' }}>
        <Skeleton width={size} height={size} className="skeleton-circle" />
        <div
          style={{
            position: 'absolute',
            inset: 14,
            borderRadius: '50%',
            background: 'var(--bg-card)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem'
          }}
        >
          <Skeleton width={54} height={24} />
          <Skeleton width={42} height={10} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '1.25rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
          <Skeleton width={60} height={10} />
          <Skeleton width={70} height={18} />
        </div>
        <div style={{ width: 1, background: 'var(--border-color)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
          <Skeleton width={64} height={10} />
          <Skeleton width={70} height={18} />
        </div>
      </div>
    </div>
  );
}

export function CategoryGridSkeleton({ count = 6 }) {
  return (
    <div className="categories-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="category-card" key={i}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
            <Skeleton width={48} height={48} radius="var(--radius-md)" style={{ flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1 }}>
              <Skeleton width="55%" height={16} />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Skeleton width={58} height={18} className="skeleton-pill" />
                <Skeleton width={52} height={16} />
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <Skeleton width={34} height={30} radius="var(--radius-sm)" />
            <Skeleton width={34} height={30} radius="var(--radius-sm)" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = 280 }) {
  return (
    <div
      style={{
        height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem'
      }}
    >
      <Skeleton width="100%" height={height - 32} radius="var(--radius-md)" />
      <div style={{ display: 'flex', gap: '1rem', width: '60%', justifyContent: 'center' }}>
        <Skeleton width="28%" height={12} className="skeleton-pill" />
        <Skeleton width="28%" height={12} className="skeleton-pill" />
        <Skeleton width="28%" height={12} className="skeleton-pill" />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
      <div className="card" style={{ textAlign: 'center', height: 'fit-content' }}>
        <Skeleton width={84} height={84} className="skeleton-circle" style={{ margin: '0 auto 1rem' }} />
        <Skeleton width="55%" height={18} style={{ margin: '0 auto 0.5rem' }} />
        <Skeleton width="70%" height={12} style={{ margin: '0 auto 1.25rem' }} />
        <Skeleton width="60%" height={22} className="skeleton-pill" style={{ margin: '0 auto 1.5rem' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
          <Skeleton height={34} radius="var(--radius-sm)" />
          <Skeleton height={34} radius="var(--radius-sm)" />
          <Skeleton height={34} radius="var(--radius-sm)" />
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="card">
          <Skeleton width="40%" height={20} style={{ marginBottom: '1.5rem' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <Skeleton height={42} radius="var(--radius-md)" />
            <Skeleton height={42} radius="var(--radius-md)" />
            <Skeleton height={42} radius="var(--radius-md)" />
            <Skeleton width={150} height={42} radius="var(--radius-md)" />
          </div>
        </div>
      </div>
    </div>
  );
}
