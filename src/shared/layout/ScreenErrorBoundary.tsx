import { Alert, Button } from 'antd';
import { Component, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

/**
 * 화면 하나가 렌더링 중에 깨져도 메뉴, 기간, 로그아웃은 살려 둔다.
 * 레이아웃에서 주소마다 key를 달리 주므로 다른 메뉴로 옮기면 다시 그린다.
 */
export class ScreenErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Alert
        type="error"
        showIcon
        message="이 화면을 그리지 못했어요."
        description={`다른 메뉴는 그대로 쓸 수 있어요. (${this.state.error.message})`}
        action={
          <Button size="small" onClick={() => this.setState({ error: null })}>
            다시 그리기
          </Button>
        }
      />
    );
  }
}
