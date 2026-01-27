import React from 'react';

export type AlertKind = 'success' | 'danger' | 'warning' | 'info';

type Props = {
  kind: AlertKind;
  children: React.ReactNode;
  onClose?: () => void;
};

function normalize(node: React.ReactNode): React.ReactNode {
  if (node == null) return null;

  if (typeof node === 'string' || typeof node === 'number') return node;

  if (React.isValidElement(node)) return node;

  if (Array.isArray(node)) {
    return node.map((x, i) => <div key={i}>{normalize(x)}</div>);
  }

  if (typeof node === 'object') {
    const anyNode = node as any;

    // NestJS suele devolver: { message, error, statusCode }
    if (anyNode?.message) {
      if (Array.isArray(anyNode.message)) return anyNode.message.join(', ');
      if (typeof anyNode.message === 'string') return anyNode.message;
    }

    try {
      return JSON.stringify(node);
    } catch {
      return String(node);
    }
  }

  return String(node);
}

export default function Alert({ kind, children, onClose }: Props) {
  return (
    <div className={`alert alert-${kind} d-flex align-items-start justify-content-between`} role="alert">
      <div>{normalize(children)}</div>
      {onClose ? (
        <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
      ) : null}
    </div>
  );
}
