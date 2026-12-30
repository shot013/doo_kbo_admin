// AI 질문 채점 예시 데이터. 질문·선수·팀·숫자는 모두 지어낸 값이다(공개 저장소라 실제 질문은 쓰지 않는다).
// 채점은 메모리에만 남아 브라우저를 새로 고치면 처음 상태로 돌아간다.
import { ApiError } from '../../../shared/api/client';
import { registerMocks, type MockQuery } from '../../../shared/api/mockRegistry';
import { minutesAgo, paginate } from '../../../shared/api/mockUtils';
import type {
  AskCell,
  AskFilter,
  AskGrade,
  AskGradeCounts,
  AskGradeResult,
  AskNext,
  AskQuestion,
  AskQuestionDetail,
  AskQuestionPage,
  AskSummary,
  AskTable,
} from './types';

const DAY = 24 * 60;
const V2 = 'kbo-sql:v2';
const REGULAR = '2026 정규시즌 기준';
const SEASON = '2026 시즌 기준';

const table = (columns: [string, 'text' | 'number'][], ...rows: AskCell[][]): AskTable => ({
  status: 'OK',
  columns: columns.map(([label, type]) => ({ label, type })),
  rows,
  rowCount: rows.length,
  hasMore: false,
});
const NO_ROWS = table([]);
const TEAM: [string, 'text'] = ['팀', 'text'];
const PLAYER: [string, 'text'] = ['선수', 'text'];

type Seed = Partial<AskQuestionDetail> & { ago: number; question: string };

const SEEDS: Seed[] = [
  {
    ago: 0.2 * DAY,
    question: '가장 키 큰 선수는 누구야?',
    rating: 'BAD',
    basis: '현재 명단 기준',
    rowCountThen: 1,
    sql: 'SELECT player_name, team_name, height\nFROM players\nWHERE height IS NOT NULL\nORDER BY height DESC\nLIMIT 1',
    table: table([PLAYER, TEAM, ['키(cm)', 'number']], ['선수 A', '팀 가', 198]),
  },
  {
    ago: 0.21 * DAY,
    question: '올해 홈런 1위는 누구야?',
    suggestion: true,
    model: 'suggestion',
    basis: REGULAR,
    rowCountThen: 1,
    sql: 'SELECT player_name, team_name, home_runs\nFROM season_batting_stats\nWHERE season_year = 2026\nORDER BY home_runs DESC\nLIMIT 1',
    table: table([PLAYER, TEAM, ['홈런', 'number']], ['선수 B', '팀 나', 41]),
  },
  {
    ago: 1.1 * DAY,
    question: '9월에 제일 많이 이긴 팀은?',
    basis: SEASON,
    rowCountThen: 3,
    sql: "SELECT winner_team_name AS team_name, count(*) AS wins\nFROM games\nWHERE game_date BETWEEN '2026-09-01' AND '2026-09-30'\n  AND status = 'FINISHED'\nGROUP BY winner_team_name\nORDER BY wins DESC\nLIMIT 3",
    table: table([TEAM, ['승', 'number']], ['팀 다', 16], ['팀 가', 14]),
  },
  { ago: 1.4 * DAY, question: '내일 야구장 날씨 어때?', status: 'OUT_OF_SCOPE' },
  {
    ago: 1.8 * DAY,
    question: '홈과 원정 승률 차이가 가장 큰 팀은?',
    basis: SEASON,
    rowCountThen: 1,
    sql: 'SELECT team_name, home_win_rate - away_win_rate AS gap\nFROM standings\nWHERE season_year = 2026\nORDER BY gap DESC\nLIMIT 1',
    table: { status: 'FAILED' },
  },
  {
    ago: 2.2 * DAY,
    question: '무승부가 제일 많은 팀은?',
    rating: 'BAD',
    grade: 'WRONG',
    basis: SEASON,
    rowCountThen: 1,
    sql: 'SELECT team_name, wins\nFROM standings\nWHERE season_year = 2026\nORDER BY wins DESC\nLIMIT 1',
    table: table([TEAM, ['승', 'number']], ['팀 가', 84]),
  },
  {
    ago: 3 * DAY,
    question: '1995년에 볼넷 제일 많이 고른 타자는?',
    status: 'NO_RECORD',
    grade: 'UNSURE',
    rowCountThen: 0,
    sql: 'SELECT player_name, team_name, walks\nFROM season_batting_stats\nWHERE season_year = 1995\nORDER BY walks DESC\nLIMIT 1',
    table: NO_ROWS,
  },
  {
    ago: 3.6 * DAY,
    question: '선발승이 제일 많은 투수는?',
    status: 'ERROR',
    model: null,
    sql: 'SELECT player_name, team_name, starter_wins\nFROM season_pitching_stats\nWHERE season_year = 2026\nORDER BY starter_wins DESC\nLIMIT 1',
  },
  {
    ago: 3.7 * DAY,
    question: '팀 나에서 삼진 제일 많이 잡은 투수 3명',
    rating: 'GOOD',
    grade: 'CORRECT',
    basis: REGULAR,
    rowCountThen: 3,
    sql: "SELECT player_name, strikeouts\nFROM season_pitching_stats\nWHERE season_year = 2026\n  AND team_name = '팀 나'\nORDER BY strikeouts DESC\nLIMIT 3",
    table: table([PLAYER, ['삼진', 'number']], ['투수 A', 171], ['투수 B', 148], ['투수 C', 120]),
  },
  {
    ago: 4.5 * DAY,
    question: '3루타 제일 많이 친 타자는?',
    grade: 'CORRECT',
    basis: REGULAR,
    rowCountThen: 1,
    sql: 'SELECT player_name, team_name, triples\nFROM season_batting_stats\nWHERE season_year = 2026\nORDER BY triples DESC\nLIMIT 1',
    table: table([PLAYER, TEAM, ['3루타', 'number']], ['선수 C', '팀 라', 9]),
  },
  { ago: 5.2 * DAY, question: '점심 뭐 먹을까?', status: 'OUT_OF_SCOPE', grade: 'CORRECT' },
  // 처음 보이는 7일 밖의 채점 전 질문. 기간을 늘려야 보인다.
  { ago: 12 * DAY, question: '원정에서 제일 강한 팀은?', status: 'NO_RECORD', rowCountThen: 0 },
];

const questions: AskQuestionDetail[] = SEEDS.map(({ ago, ...seed }, i) => {
  const status = seed.status ?? 'ANSWERED';
  const suggestion = seed.suggestion ?? false;
  const basis = seed.basis ?? null;
  return {
    id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
    askedAt: minutesAgo(ago),
    status,
    suggestion,
    rating: null,
    gradable: !suggestion && status !== 'ERROR',
    grade: null,
    basis,
    model: V2,
    answer: basis ? `${basis}으로 찾은 기록이에요. 표를 확인해 주세요.` : null,
    sql: null,
    rowCountThen: null,
    table: null,
    ...seed,
  };
});

const inRange = (q: MockQuery) =>
  questions.filter((x) => x.askedAt >= String(q.from ?? '') && x.askedAt < String(q.to ?? '~'));
const isUngraded = (x: AskQuestion) => x.gradable && x.grade === null;
const FILTERS: Record<AskFilter, (x: AskQuestion) => boolean> = {
  all: () => true,
  ungraded: isUngraded,
  wrong: (x) => x.grade === 'WRONG',
};

const toItem = (d: AskQuestionDetail): AskQuestion => ({
  id: d.id,
  askedAt: d.askedAt,
  question: d.question,
  status: d.status,
  suggestion: d.suggestion,
  rating: d.rating,
  gradable: d.gradable,
  grade: d.grade,
});

const countGrades = (rows: AskQuestion[]): AskGradeCounts => ({
  correct: rows.filter((r) => r.grade === 'CORRECT').length,
  wrong: rows.filter((r) => r.grade === 'WRONG').length,
  unsure: rows.filter((r) => r.grade === 'UNSURE').length,
});

function find(id: string): AskQuestionDetail {
  const found = questions.find((x) => x.id === id);
  if (!found) throw new ApiError(404, '요청한 정보를 찾지 못했어요.');
  return found;
}

registerMocks({
  '/admin/ask-record/questions': (q): AskQuestionPage => {
    const rows = inRange(q);
    const filter = (q.filter ?? 'all') as AskFilter;
    return {
      from: String(q.from ?? ''),
      to: String(q.to ?? ''),
      ...paginate(rows.filter(FILTERS[filter]).map(toItem), q),
      counts: {
        all: rows.length,
        ungraded: rows.filter(FILTERS.ungraded).length,
        wrong: rows.filter(FILTERS.wrong).length,
      },
    };
  },
  '/admin/ask-record/questions/next': (q): AskNext => {
    const rows = inRange(q);
    const at = rows.findIndex((x) => x.id === q.after);
    const next = [...rows.slice(at + 1), ...rows.slice(0, Math.max(at, 0))].find(isUngraded);
    return { item: next ? toItem(next) : null };
  },
  '/admin/ask-record/questions/:id': (_q, _b, p): AskQuestionDetail => ({ ...find(p.id) }),
  '/admin/ask-record/questions/:id/grade': (_q, body, p): AskGradeResult => {
    const { grade } = body as { grade: AskGrade };
    find(p.id).grade = grade;
    return { id: p.id, grade };
  },
  '/admin/ask-record/summary': (q): AskSummary => {
    const rows = inRange(q);
    const typed = rows.filter((x) => !x.suggestion);
    return {
      from: String(q.from ?? ''),
      to: String(q.to ?? ''),
      totals: {
        questions: rows.length,
        typed: typed.length,
        suggestions: rows.length - typed.length,
        errors: typed.filter((x) => x.status === 'ERROR').length,
        gradable: rows.filter((x) => x.gradable).length,
        ...countGrades(rows),
      },
      models: [
        { model: V2, ...countGrades(questions) },
        { model: 'kbo-sql:v1', correct: 9, wrong: 3, unsure: 0 },
      ],
    };
  },
});
