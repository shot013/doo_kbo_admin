// AI 질문 채점의 원본 값을 화면 표시용으로 바꾸는 순수 함수(KAN-188).
import { formatCount } from '../../../shared/format/format';
import type {
  AskFilter,
  AskGrade,
  AskGradeCounts,
  AskQuestion,
  AskQuestionDetail,
  AskRating,
  AskStatus,
  AskTotals,
} from './types';

export const STATUS_LABEL: Record<AskStatus, string> = {
  ANSWERED: '답함',
  OUT_OF_SCOPE: '야구 기록이 아님',
  NO_RECORD: '기록 없음',
  ERROR: '오류',
};

export const GRADE_LABEL: Record<AskGrade, string> = {
  CORRECT: '맞음',
  WRONG: '틀림',
  UNSURE: '모르겠음',
};

export const RATING_LABEL: Record<AskRating, string> = { GOOD: '도움 됐어요', BAD: '이상해요' };

export const OLDER_HINT = '더 이전 질문은 위에서 기간을 늘려 보세요.';

export const EMPTY_TEXT: Record<AskFilter, string> = {
  all: '이 기간에는 질문이 없어요.',
  ungraded: '채점 전 질문이 없어요.',
  wrong: '틀림으로 채점한 질문이 없어요.',
};

export function ratingLabel(rating: AskRating | null): string {
  return rating ? RATING_LABEL[rating] : '-';
}

/** 오답률 = 틀림 ÷ (맞음 + 틀림). 둘 다 없으면 0%로 읽히지 않게 null이다. */
export function wrongRate({ correct, wrong }: Pick<AskGradeCounts, 'correct' | 'wrong'>) {
  const judged = correct + wrong;
  return judged > 0 ? wrong / judged : null;
}

/** 오답률 카드의 설명. 질문 수가 적어 비율만 보면 잘못 읽기 쉬우므로 개수를 함께 적는다. */
export function wrongRateNote({ correct, wrong }: Pick<AskGradeCounts, 'correct' | 'wrong'>) {
  const judged = correct + wrong;
  if (judged === 0) return '맞음·틀림으로 채점한 질문이 없어요';
  return `${formatCount(judged)}개 중 ${formatCount(wrong)}개 틀림`;
}

/** 채점 카드. 모르겠음도 채점한 것으로 센다. */
export function progress(t: AskTotals): { value: string; note: string } {
  const graded = t.correct + t.wrong + t.unsure;
  const left = t.gradable - graded;
  const value = `${formatCount(graded)} / ${formatCount(t.gradable)}`;
  if (t.gradable === 0) return { value, note: '채점할 질문이 없어요' };
  if (left <= 0) return { value, note: '모두 채점했어요' };
  const unsure = t.unsure > 0 ? ` · 모르겠음 ${formatCount(t.unsure)}` : '';
  return { value, note: `${formatCount(left)}개 남음${unsure}` };
}

/** 좁은 화면에서 질문 아래에 붙이는 한 줄(시각과 결과 뒤). */
export function rowExtras(q: AskQuestion): string {
  return [q.rating && RATING_LABEL[q.rating], q.suggestion && '추천 질문']
    .filter(Boolean)
    .map((v) => ` · ${v}`)
    .join('');
}

/** 앱에 보인 답 문장. 답하지 못한 질문의 문장은 서버에 없어 앱 화면의 제목과 같은 문구를 쓴다. */
export function answerText(d: Pick<AskQuestionDetail, 'status' | 'answer'>): string {
  if (d.status === 'OUT_OF_SCOPE') return '야구 기록만 답할 수 있어요';
  if (d.status === 'NO_RECORD') return '조건에 맞는 기록이 없어요';
  if (d.status === 'ERROR') return '지금은 답을 만들지 못했어요';
  return d.answer ?? '-';
}

export function modelText(d: Pick<AskQuestionDetail, 'model' | 'suggestion'>): string {
  return d.suggestion ? '추천 질문 (정해 둔 답)' : (d.model ?? '-');
}

/** 채점 단추 위의 물음과 고르는 기준. 답하지 않은 것도 그렇게 답한 것이 옳았는지로 채점한다. */
export function gradeGuide(status: AskStatus): { ask: string; hint: string } {
  if (status === 'OUT_OF_SCOPE')
    return {
      ask: '이렇게 답한 게 맞나요?',
      hint: '야구 기록을 물은 게 아니었으면 맞음, 답할 수 있는 질문이었으면 틀림이에요.',
    };
  if (status === 'NO_RECORD')
    return {
      ask: '이렇게 답한 게 맞나요?',
      hint: '정말 기록이 없는 질문이었으면 맞음, 답할 수 있는 질문이었으면 틀림이에요.',
    };
  return {
    ask: '이 답이 맞나요?',
    hint: '숫자 하나하나보다 질문에 맞는 기록을 찾았는지로 골라 주세요.',
  };
}

/** 앱이 보이는 답 표의 가장 많은 줄 수. */
const MAX_ROWS = 10;

/** 그때와 지금의 줄 수 비교. 그때 줄 수를 모르면 바뀌었다고 하지 않는다. */
export function rowCountNote(
  then: number | null,
  now: number,
  hasMore: boolean,
): { changed: boolean; text: string } {
  if (then !== null && then !== now)
    return {
      changed: true,
      text: `그때 ${then}줄, 지금 ${now}줄이에요. 그 사이 기록이 바뀌었을 수 있어요.`,
    };
  const counts = then === null ? `지금 ${now}줄` : `그때 ${then}줄, 지금 ${now}줄`;
  const capped = hasMore || now >= MAX_ROWS ? ` · 앱과 같이 ${MAX_ROWS}줄까지만 보여요` : '';
  return { changed: false, text: counts + capped };
}

export function noRowsText(then: number | null): string {
  return `${then ? '지금은' : '다시 찾아도'} 조건에 맞는 기록이 없어요.`;
}
