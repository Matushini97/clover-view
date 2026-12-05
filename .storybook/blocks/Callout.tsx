import type { ReactNode } from 'react';

interface CalloutProps {
  /** Тип блока: note — нейтральный, tip — рекомендация, warning — предупреждение */
  variant?: 'note' | 'tip' | 'warning';
  title?: string;
  children?: ReactNode;
}

const palette = {
  note: { bar: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
  tip: { bar: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
  warning: { bar: '#d97706', bg: '#fffbeb', border: '#fde68a' },
} as const;

/**
 * Callout для MDX-документации: акцентированный блок с цветной полосой.
 * Используется в docs-страницах Storybook.
 */
export function Callout({ variant = 'note', title, children }: CalloutProps) {
  const c = palette[variant];
  return (
    <div
      style={{
        display: 'flex',
        gap: '12px',
        margin: '18px 0',
        padding: '14px 16px',
        borderRadius: '10px',
        background: c.bg,
        border: `1px solid ${c.border}`,
      }}
    >
      <span style={{ width: '3px', borderRadius: '2px', background: c.bar, flexShrink: 0 }} />
      <div style={{ fontSize: '14px', lineHeight: 1.6, color: '#0f172a' }}>
        {title && <strong style={{ display: 'block', marginBottom: '2px' }}>{title}</strong>}
        {children}
      </div>
    </div>
  );
}
