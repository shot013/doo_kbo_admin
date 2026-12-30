// 채점 창(KAN-188). 질문 글·시각·결과·평가는 목록 값으로 바로 보이고, 나머지는 질문 내용을 받아 채운다.
import { Alert, Button, Descriptions, Drawer, Grid, Skeleton, Space, Typography } from 'antd';
import { useEffect, useRef } from 'react';
import { ApiError } from '../../../shared/api/client';
import type { RangeQuery } from '../../../shared/api/types';
import { formatCount, formatKst } from '../../../shared/format/format';
import { QueryState } from '../../../shared/layout/QueryState';
import { useAskQuestion, useNextUngraded } from './api';
import { AnswerSections } from './AnswerSections';
import { GRADE_LABEL, modelText, ratingLabel } from './display';
import { GradeFooter } from './GradeFooter';
import { GradeTag, StatusText } from './tags';
import type { AskGrade, AskQuestion } from './types';

const { Text, Title } = Typography;

interface GradeDrawerProps {
  question: AskQuestion | null;
  /** 방금 채점하고 넘어온 앞 질문. */
  previous: AskQuestion | null;
  range: RangeQuery;
  remaining: number | undefined;
  savingGrade: AskGrade | null;
  locked: boolean;
  problem: string | null;
  onGrade: (q: AskQuestion, grade: AskGrade) => void;
  onOpen: (q: AskQuestion) => void;
  onClose: () => void;
}

export function GradeDrawer(props: GradeDrawerProps) {
  const { question } = props;
  if (!question) return null;
  return <OpenDrawer {...props} question={question} />;
}

function OpenDrawer({
  question: q,
  previous,
  range,
  remaining,
  savingGrade,
  locked,
  problem,
  onGrade,
  onOpen,
  onClose,
}: GradeDrawerProps & { question: AskQuestion }) {
  const narrow = !Grid.useBreakpoint().sm;
  const detail = useAskQuestion(q.id);
  const next = useNextUngraded({ ...range, after: q.id }).data?.item;
  const deleted = detail.error instanceof ApiError && detail.error.status === 404;
  const d = detail.isError ? undefined : detail.data;

  // 앞 질문을 아래까지 내려 읽었어도 새 질문은 맨 위부터 보인다.
  const top = useRef<HTMLDivElement>(null);
  // 새 Chrome의 scrollIntoView는 Promise를 돌려주므로, effect가 그것을 돌려주지 않게 중괄호로 감싼다.
  useEffect(() => {
    void top.current?.scrollIntoView?.({ block: 'end' });
  }, [q.id]);

  const later = (text: string | undefined) =>
    detail.isPending ? (
      <Skeleton.Input active size="small" style={{ width: 90, height: 18 }} />
    ) : (
      (text ?? '-')
    );

  return (
    <Drawer
      open
      width="min(720px, 100vw)"
      onClose={onClose}
      title={
        <Space size={8} wrap>
          {q.gradable ? '질문 채점' : '질문 보기'}
          <Text type="secondary" style={{ fontWeight: 400 }}>
            {formatKst(q.askedAt)}
          </Text>
          <GradeTag q={q} />
        </Space>
      }
      extra={
        remaining !== undefined && (
          <Text type="secondary">남은 질문 {formatCount(remaining)}개</Text>
        )
      }
      footer={
        <GradeFooter
          question={q}
          deleted={deleted}
          ready={d !== undefined}
          savingGrade={savingGrade}
          locked={locked}
          problem={problem}
          onGrade={(grade) => onGrade(q, grade)}
          onNext={next ? () => onOpen(next) : undefined}
        />
      }
    >
      <div ref={top} />
      {deleted ? (
        <Alert
          type="info"
          showIcon
          message="90일이 지나 지워진 질문이에요."
          description="질문은 90일 동안만 보관해요. 이미 채점했다면 모델별 오답률에는 남아 있어요."
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gap: 20,
            gridTemplateColumns: 'minmax(0, 1fr)',
            wordBreak: 'keep-all',
          }}
        >
          {previous?.grade && (
            <Alert
              type="success"
              showIcon
              message={`앞 질문을 "${GRADE_LABEL[previous.grade]}"으로 저장했어요.`}
              action={
                <Button size="small" type="link" onClick={() => onOpen(previous)}>
                  앞 질문 보기
                </Button>
              }
            />
          )}
          <div>
            <Title level={4} style={{ margin: '0 0 12px', overflowWrap: 'anywhere' }}>
              {q.question}
            </Title>
            <Descriptions
              size="small"
              colon={false}
              column={2}
              bordered={!narrow}
              layout={narrow ? 'vertical' : 'horizontal'}
              styles={
                narrow
                  ? { content: { paddingBottom: 4 } }
                  : { label: { width: 110, whiteSpace: 'nowrap' } }
              }
              items={[
                { key: 'status', label: '결과', children: <StatusText status={q.status} /> },
                { key: 'rating', label: '사용자 평가', children: ratingLabel(q.rating) },
                { key: 'basis', label: '기준', children: later(d?.basis ?? undefined) },
                { key: 'model', label: '모델', children: later(d && modelText(d)) },
              ]}
            />
          </div>
          <QueryState
            query={detail}
            errorText="질문 내용을 불러오지 못했어요."
            errorHint={q.gradable ? '답과 표를 볼 수 있어야 채점할 수 있어요.' : undefined}
            skeleton={<Skeleton active title={false} paragraph={{ rows: 6 }} />}
          >
            {(data) => (
              <AnswerSections
                d={data}
                retrying={detail.isFetching}
                onRetry={() => void detail.refetch()}
              />
            )}
          </QueryState>
        </div>
      )}
    </Drawer>
  );
}
