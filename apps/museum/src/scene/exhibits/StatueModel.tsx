import { Component, Suspense, type ReactNode } from 'react';

import { ModelExhibit } from './ModelExhibit';

// Chưa có file hoặc file lỗi thì giữ hình tượng đơn giản.
class Boundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function StatueModel({ url, fallback }: { url: string; fallback: ReactNode }) {
  return (
    <Boundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <group position={[0, 1.31, 0]}>
          <ModelExhibit url={url} width={6.4} height={10} />
        </group>
      </Suspense>
    </Boundary>
  );
}
