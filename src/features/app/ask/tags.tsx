import { Tag, Typography } from 'antd';
import { GRADE_LABEL, STATUS_LABEL } from './display';
import type { AskGrade, AskQuestion, AskStatus } from './types';

const GRADE_COLOR: Record<AskGrade, string> = {
  CORRECT: 'success',
  WRONG: 'error',
  UNSURE: 'default',
};

export function GradeTag({ q }: { q: AskQuestion }) {
  if (!q.gradable) return <Typography.Text type="secondary">채점 안 함</Typography.Text>;
  return (
    <Tag color={q.grade ? GRADE_COLOR[q.grade] : 'warning'} style={{ margin: 0 }}>
      {q.grade ? GRADE_LABEL[q.grade] : '채점 전'}
    </Tag>
  );
}

export function StatusText({ status }: { status: AskStatus }) {
  if (status !== 'ERROR') return <>{STATUS_LABEL[status]}</>;
  return <Typography.Text type="danger">{STATUS_LABEL.ERROR}</Typography.Text>;
}
