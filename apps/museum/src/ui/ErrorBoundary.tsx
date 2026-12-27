import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren,
  State
> {
  state: State = {
    hasError: false
  };

  static getDerivedStateFromError(): State {
    return {
      hasError: true
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid h-screen place-items-center bg-[#101315] text-white">
          <div>
            <h1 className="text-xl">
              Museum gặp lỗi hiển thị
            </h1>

            <p className="mt-3 text-stone-400">
              Hãy tải lại trang hoặc sử dụng danh sách hiện vật.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}