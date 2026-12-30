// AI 질문 채점 API 응답 타입(KAN-188). 명세는 지라 KAN-187 댓글.
import type { Paginated, RangeQuery } from '../../../shared/api/types';

/** 오류에는 처리 중인 채 끝나지 않은 질문도 들어 있다. */
export type AskStatus = 'ANSWERED' | 'OUT_OF_SCOPE' | 'NO_RECORD' | 'ERROR';
export type AskRating = 'GOOD' | 'BAD';
export type AskGrade = 'CORRECT' | 'WRONG' | 'UNSURE';
export type AskFilter = 'all' | 'ungraded' | 'wrong';

/** 질문 목록 한 줄. */
export interface AskQuestion {
  id: string;
  askedAt: string;
  question: string;
  status: AskStatus;
  /** 정해 둔 SQL로 답하는 추천 질문. */
  suggestion: boolean;
  rating: AskRating | null;
  /** 채점 대상인지. 추천 질문과 오류는 false. */
  gradable: boolean;
  /** 채점 전이면 null. */
  grade: AskGrade | null;
}

export interface AskQuestionPage extends Paginated<AskQuestion> {
  from: string;
  to: string;
  /** 조회 기간 전체의 거르기별 개수. */
  counts: Record<AskFilter, number>;
}

export interface AskListQuery extends RangeQuery {
  filter: AskFilter;
  page: number;
  limit: number;
}

export interface AskNextQuery extends RangeQuery {
  after: string;
}

/** 다음 채점 전 질문: after보다 오래된 것, 없으면 맨 위부터. after 자신은 빼고 찾는다. */
export interface AskNext {
  item: AskQuestion | null;
}

export type AskCell = string | number | null;

/** 저장된 SQL을 다시 실행한 결과. 결과가 없으면 columns와 rows가 빈 배열이다. */
export type AskTable =
  | {
      status: 'OK';
      columns: { label: string; type: 'text' | 'number' }[];
      /** 최대 10줄. */
      rows: AskCell[][];
      rowCount: number;
      hasMore: boolean;
    }
  | { status: 'FAILED' };

export interface AskQuestionDetail extends AskQuestion {
  basis: string | null;
  model: string | null;
  /** 앱에 보인 답 문장. 답함일 때만 있다. */
  answer: string | null;
  sql: string | null;
  /** 답할 때의 줄 수. */
  rowCountThen: number | null;
  /** 다시 실행하지 않는 질문(SQL 없음, 오류)은 null. */
  table: AskTable | null;
}

export interface AskGradeResult {
  id: string;
  grade: AskGrade;
}

export interface AskGradeCounts {
  correct: number;
  wrong: number;
  unsure: number;
}

export interface AskTotals extends AskGradeCounts {
  questions: number;
  typed: number;
  suggestions: number;
  /** 직접 쓴 질문 중 오류. */
  errors: number;
  gradable: number;
}

export interface AskModelStat extends AskGradeCounts {
  model: string;
}

export interface AskSummary {
  from: string;
  to: string;
  totals: AskTotals;
  /** 조회 기간과 상관없이 지금까지 채점한 것 전부. */
  models: AskModelStat[];
}
