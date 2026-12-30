// 앱 화면의 "AI 질문" 탭(KAN-188). 앱 기록 질문의 답을 채점하고 오답률을 본다.
// 질문 글은 주소나 브라우저 저장소에 넣지 않는다(연 질문은 화면 상태로만 든다).
import { useEffect, useRef, useState } from 'react';
import { usePageReset } from '../../../shared/layout/usePageReset';
import { usePeriod } from '../../../shared/period/PeriodContext';
import { periodKey } from '../../../shared/period/period';
import { useAskQuestions, useAskSummary, useFindNextUngraded, useGradeQuestion } from './api';
import { GradeDrawer } from './GradeDrawer';
import { QuestionListCard, type ListNotice } from './QuestionListCard';
import { ModelCard, SummaryCards } from './SummaryCards';
import type { AskFilter, AskGrade, AskQuestion } from './types';

const PAGE_SIZE = 20;
/** 다음 질문이 나온 뒤에도 단추를 잠가 두는 시간. 빠르게 두 번 눌러 못 본 질문까지 채점하지 않게 한다. */
const LOCK_MS = 500;

export function AskTab() {
  const { period } = usePeriod();
  const range = { from: period.from, to: period.to };
  const currentPeriod = periodKey(period);
  const [filter, setFilter] = useState<AskFilter>('all');
  const [page, setPage] = usePageReset(`${currentPeriod}|${filter}`);
  const summary = useAskSummary(range);
  const list = useAskQuestions({ ...range, filter, page, limit: PAGE_SIZE });
  const grading = useGradeQuestion();
  const findNext = useFindNextUngraded();

  const [opened, setOpened] = useState<AskQuestion | null>(null);
  const [previous, setPrevious] = useState<AskQuestion | null>(null);
  // "이 기간"의 알림이므로 기간을 바꾸면 보이지 않게 그때의 기간과 함께 든다.
  const [notice, setNotice] = useState<(ListNotice & { period: string }) | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState<{ id: string; grade: AskGrade } | null>(null);
  const [locked, setLocked] = useState(false);
  // 저장이 끝났을 때 그 질문 창이 아직 열려 있는지 본다. 사용자가 닫았으면 다시 열지 않는다.
  const openId = useRef<string | null>(null);

  useEffect(() => {
    if (!locked) return;
    const timer = window.setTimeout(() => setLocked(false), LOCK_MS);
    return () => window.clearTimeout(timer);
  }, [locked]);

  const show = (q: AskQuestion | null, prev: AskQuestion | null = null) => {
    openId.current = q?.id ?? null;
    setOpened(q);
    setPrevious(prev);
    setProblem(null);
    setNotice(null);
  };

  const grade = async (q: AskQuestion, value: AskGrade) => {
    if (saving || locked || q.grade === value) return;
    setProblem(null);
    setSaving({ id: q.id, grade: value });
    const isOpen = () => openId.current === q.id;
    const graded = { ...q, grade: value };
    try {
      await grading.mutateAsync({ id: q.id, grade: value });
    } catch {
      if (isOpen()) setProblem('채점을 저장하지 못했어요. 다시 눌러 주세요.');
      else setNotice({ kind: 'failed', item: q, period: currentPeriod });
      setSaving(null);
      return;
    }
    // 이미 채점한 질문을 고친 것이면 확인하러 연 질문을 잃지 않게 그대로 머문다.
    if (q.grade !== null) {
      if (isOpen()) setOpened(graded);
      setSaving(null);
      return;
    }
    try {
      const { item } = await findNext({ ...range, after: q.id });
      if (isOpen()) {
        show(item, item && graded);
        if (item) setLocked(true);
        else setNotice({ kind: 'done', item: graded, period: currentPeriod });
      }
    } catch {
      if (isOpen()) {
        setOpened(graded);
        setProblem('채점은 저장했어요. 다음 질문을 불러오지 못했으니 목록에서 골라 주세요.');
      }
    }
    setSaving(null);
  };

  return (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <SummaryCards query={summary} />
      <QuestionListCard
        query={list}
        loading={list.isPlaceholderData}
        filter={filter}
        onFilter={setFilter}
        page={page}
        onPage={setPage}
        openId={opened?.id}
        onOpen={(q) => show(q)}
        notice={notice?.period === currentPeriod ? notice : null}
        onCloseNotice={() => setNotice(null)}
      />
      <ModelCard query={summary} />
      <GradeDrawer
        question={opened}
        previous={previous}
        range={range}
        remaining={list.data?.counts.ungraded}
        savingGrade={saving && saving.id === opened?.id ? saving.grade : null}
        locked={locked || saving !== null}
        problem={problem}
        onGrade={(q, value) => void grade(q, value)}
        onOpen={(q) => show(q)}
        onClose={() => show(null)}
      />
    </div>
  );
}
