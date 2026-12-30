import { describe, expect, it } from 'vitest';
import {
  answerText,
  gradeGuide,
  modelText,
  noRowsText,
  progress,
  ratingLabel,
  rowCountNote,
  rowExtras,
  wrongRate,
  wrongRateNote,
} from './display';
import type { AskQuestion, AskTotals } from './types';

const totals = (over: Partial<AskTotals>): AskTotals => ({
  questions: 0,
  typed: 0,
  suggestions: 0,
  errors: 0,
  gradable: 0,
  correct: 0,
  wrong: 0,
  unsure: 0,
  ...over,
});

describe('오답률', () => {
  it('틀림 ÷ (맞음 + 틀림)이고 개수를 함께 적는다', () => {
    expect(wrongRate({ correct: 6, wrong: 1 })).toBeCloseTo(1 / 7);
    expect(wrongRateNote({ correct: 6, wrong: 1 })).toBe('7개 중 1개 틀림');
    expect(wrongRate({ correct: 3, wrong: 0 })).toBe(0);
  });

  it('맞음과 틀림이 없으면 0%가 아니라 값이 없다', () => {
    expect(wrongRate({ correct: 0, wrong: 0 })).toBeNull();
    expect(wrongRateNote({ correct: 0, wrong: 0 })).toBe('맞음·틀림으로 채점한 질문이 없어요');
  });
});

describe('progress', () => {
  it('모르겠음도 채점한 것으로 센다', () => {
    expect(progress(totals({ gradable: 11, correct: 6, wrong: 1, unsure: 1 }))).toEqual({
      value: '8 / 11',
      note: '3개 남음 · 모르겠음 1',
    });
    expect(progress(totals({ gradable: 11 })).note).toBe('11개 남음');
  });

  it('다 끝낸 것과 채점할 것이 없는 것을 구분한다', () => {
    expect(progress(totals({ gradable: 2, correct: 1, unsure: 1 })).note).toBe('모두 채점했어요');
    expect(progress(totals({}))).toEqual({ value: '0 / 0', note: '채점할 질문이 없어요' });
  });
});

describe('질문 표시', () => {
  it('평가와 추천 질문 표시를 한 줄로 잇는다', () => {
    const q = { rating: 'GOOD', suggestion: true } as AskQuestion;
    expect(rowExtras(q)).toBe(' · 도움 됐어요 · 추천 질문');
    expect(rowExtras({ ...q, rating: null, suggestion: false })).toBe('');
    expect(ratingLabel('BAD')).toBe('이상해요');
    expect(ratingLabel(null)).toBe('-');
  });

  it('답함은 서버 문장을, 나머지는 앱 화면의 문구를 보인다', () => {
    expect(answerText({ status: 'ANSWERED', answer: '찾았어요.' })).toBe('찾았어요.');
    expect(answerText({ status: 'OUT_OF_SCOPE', answer: null })).toBe('야구 기록만 답할 수 있어요');
    expect(answerText({ status: 'NO_RECORD', answer: null })).toBe('조건에 맞는 기록이 없어요');
    expect(answerText({ status: 'ERROR', answer: null })).toBe('지금은 답을 만들지 못했어요');
  });

  it('추천 질문은 모델 대신 정해 둔 답이라고 적는다', () => {
    expect(modelText({ model: 'suggestion', suggestion: true })).toBe('추천 질문 (정해 둔 답)');
    expect(modelText({ model: 'm1', suggestion: false })).toBe('m1');
    expect(modelText({ model: null, suggestion: false })).toBe('-');
  });

  it('답한 결과에 따라 묻는 말이 다르다', () => {
    expect(gradeGuide('ANSWERED').ask).toBe('이 답이 맞나요?');
    expect(gradeGuide('OUT_OF_SCOPE').ask).toBe('이렇게 답한 게 맞나요?');
    expect(gradeGuide('NO_RECORD').hint).toContain('정말 기록이 없는');
  });
});

describe('rowCountNote', () => {
  it('줄 수가 다르면 바뀌었을 수 있다고 알린다', () => {
    expect(rowCountNote(3, 2, false)).toEqual({
      changed: true,
      text: '그때 3줄, 지금 2줄이에요. 그 사이 기록이 바뀌었을 수 있어요.',
    });
    expect(rowCountNote(1, 1, false)).toEqual({ changed: false, text: '그때 1줄, 지금 1줄' });
  });

  it('10줄이면 앱과 같이 잘린 것임을 적고, 그때를 모르면 비교하지 않는다', () => {
    expect(rowCountNote(10, 10, true).text).toContain('앱과 같이 10줄까지만 보여요');
    expect(rowCountNote(null, 2, false)).toEqual({ changed: false, text: '지금 2줄' });
  });

  it('그때 있던 기록이 없어진 것과 처음부터 없던 것을 구분한다', () => {
    expect(noRowsText(3)).toBe('지금은 조건에 맞는 기록이 없어요.');
    expect(noRowsText(0)).toBe('다시 찾아도 조건에 맞는 기록이 없어요.');
  });
});
