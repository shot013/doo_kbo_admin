import { CheckOutlined, CloseOutlined, QuestionOutlined, RightOutlined } from '@ant-design/icons';
import { Alert, Button, Typography, theme } from 'antd';
import { GRADE_LABEL, gradeGuide } from './display';
import type { AskGrade, AskQuestion } from './types';

const { Text } = Typography;

/** 채점 창 아래에 고정하는 채점 단추와 "다음 채점 전 질문". */
export function GradeFooter({
  question: q,
  deleted,
  ready,
  savingGrade,
  locked,
  problem,
  onGrade,
  onNext,
}: {
  question: AskQuestion;
  deleted: boolean;
  /** 질문 내용을 받았는지. 답을 보지 못한 채 채점하지 않게 한다. */
  ready: boolean;
  savingGrade: AskGrade | null;
  /** 저장하는 중이거나 막 넘어온 직후. */
  locked: boolean;
  problem: string | null;
  onGrade: (grade: AskGrade) => void;
  onNext?: () => void;
}) {
  const { token } = theme.useToken();
  const line = (text: string) => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4px 12px',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <Text type="secondary" style={{ fontSize: 13 }}>
        {text}
      </Text>
      {onNext && (
        <Button
          type="link"
          size="small"
          disabled={locked}
          style={{ padding: 0, marginLeft: 'auto' }}
          onClick={onNext}
        >
          다음 채점 전 질문 <RightOutlined />
        </Button>
      )}
    </div>
  );
  const body = () => {
    if (deleted) return line('지워진 질문은 채점할 수 없어요.');
    if (!q.gradable)
      return line(
        q.suggestion
          ? '추천 질문은 정해 둔 SQL로 답해서 채점하지 않아요.'
          : '답을 만들지 못한 질문이라 채점하지 않아요.',
      );
    const guide = gradeGuide(q.status);
    const disabled = locked || !ready;
    const buttons = [
      {
        grade: 'CORRECT' as const,
        icon: <CheckOutlined />,
        color: token.colorSuccessTextActive,
      },
      { grade: 'WRONG' as const, icon: <CloseOutlined />, color: token.colorError },
      { grade: 'UNSURE' as const, icon: <QuestionOutlined />, color: token.colorTextSecondary },
    ];
    return (
      <>
        {problem && <Alert type="error" showIcon message={problem} />}
        <div>
          <Text strong>{guide.ask}</Text>
          <Text type="secondary" style={{ display: 'block' }}>
            {guide.hint}
          </Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          {buttons.map(({ grade, icon, color }) => {
            const on = q.grade === grade;
            return (
              <Button
                key={grade}
                size="large"
                block
                icon={icon}
                aria-pressed={on}
                disabled={disabled}
                loading={savingGrade === grade}
                onClick={() => onGrade(grade)}
                style={
                  disabled
                    ? undefined
                    : {
                        color: on ? token.colorBgContainer : color,
                        borderColor: color,
                        background: on ? color : token.colorBgContainer,
                      }
                }
              >
                {GRADE_LABEL[grade]}
              </Button>
            );
          })}
        </div>
        {line(
          savingGrade
            ? '저장하는 중이에요.'
            : q.grade
              ? '다른 것을 누르면 채점이 바뀌어요.'
              : '누르면 저장되고 다음으로 넘어가요.',
        )}
      </>
    );
  };
  return <div style={{ display: 'grid', gap: 8, padding: 8, wordBreak: 'keep-all' }}>{body()}</div>;
}
