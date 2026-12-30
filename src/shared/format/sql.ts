// 정규화된 SQL(pg_stat_statements)이 어떤 기능의 쿼리인지 화면용 이름을 붙이는 순수 함수.
// 서버는 SQL 문만 주므로, 쿼리가 다루는 첫 테이블로 기능을 정하고 SQL 동사로 동작을 붙인다.
// 테이블 목록은 서버(doo_kbo_scraping_server)의 @Entity 이름에 맞춘다. 서버에 테이블이 생기면 함께 고친다.

const TABLE_FEATURES: Record<string, string> = {
  games: '경기 일정',
  game_previews: '경기 미리보기',
  game_stats: '경기 기록',
  game_events: '문자 중계',
  game_line_scores: '이닝별 점수',
  plate_appearances: '타석 기록',
  players: '선수 정보',
  player_transactions: '선수 이동',
  season_batting_stats: '시즌 타자 기록',
  season_pitching_stats: '시즌 투수 기록',
  standings: '팀 순위',
  app_notices: '앱 공지',
  app_events: '앱 사용 지표',
  app_event_metrics: '앱 사용 지표',
  app_daily_installs: '앱 사용 지표',
  request_metrics: '서버 지표',
  server_error_logs: '서버 오류 기록',
  db_queries: 'DB 지표',
  db_query_metrics: 'DB 지표',
  ask_record_questions: '기록 질문',
  ask_record_grades: 'AI 질문 채점',
  scrape_source_health: '수집 상태',
};

const ACTIONS: Record<string, string> = {
  select: '조회',
  insert: '추가',
  update: '수정',
  delete: '삭제',
};

export interface QueryFeature {
  /** 기능 이름. 알 수 없는 테이블이면 테이블 이름, 테이블이 없으면 '기타'. */
  name: string;
  /** 조회/추가/수정/삭제. 알 수 없으면 null. */
  action: string | null;
  /** 목록에 있는 테이블이라 기능 이름이 확실한지. */
  known: boolean;
}

/** 큰따옴표와 스키마(public.)를 벗긴 테이블 이름. */
function tableName(raw: string): string {
  const name = raw.replace(/"/g, '');
  const dot = name.lastIndexOf('.');
  return (dot >= 0 ? name.slice(dot + 1) : name).toLowerCase();
}

const IDENT = '(?:"[^"]+"|[a-z_]\\w*)';
const TABLE_RE = new RegExp(`^(?:from|into|update|join)\\s+(${IDENT}(?:\\.${IDENT})?)`, 'i');
const VERB_RE = /^(select|insert|update|delete)\b/i;

const CTE_RE = new RegExp(`^(${IDENT})\\s+as\\s*(?:not\\s+)?(?:materialized\\s+)?\\(`, 'i');

/**
 * 괄호 밖(깊이 0)의 첫 동사와 그 문장의 첫 테이블을 찾는다.
 * WITH 절의 CTE 본문은 괄호 안이라 건너뛰고 본문 문장을 본다.
 * 본문이 읽는 이름이 CTE(`WITH last AS (...)`)면 그 CTE가 처음 읽는 실제 테이블로 푼다.
 * 본문에 테이블이 없으면(서브쿼리에서만 읽는 경우) 괄호 안의 첫 테이블을 쓴다.
 */
function scan(sql: string): { verb: string | null; table: string | null } {
  let depth = 0;
  let verb: string | null = null;
  let table: string | null = null;
  let anyTable: string | null = null;
  const cteTables = new Map<string, string | null>();
  let pendingCte: string | null = null;
  let openCte: string | null = null;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === '(') {
      depth++;
      if (depth === 1 && pendingCte !== null) {
        openCte = pendingCte;
        pendingCte = null;
      }
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
      if (depth === 0) openCte = null;
    } else if (/[a-z]/i.test(ch) && (i === 0 || !/[\w"]/.test(sql[i - 1]))) {
      const rest = sql.slice(i);
      if (depth === 0 && verb === null) {
        const c = CTE_RE.exec(rest);
        if (c) {
          pendingCte = tableName(c[1]);
          cteTables.set(pendingCte, null);
          continue;
        }
      }
      const v = depth === 0 ? VERB_RE.exec(rest) : null;
      if (v && verb === null) verb = v[1].toLowerCase();
      const t = TABLE_RE.exec(rest);
      if (t) {
        const name = tableName(t[1]);
        if (openCte !== null && cteTables.get(openCte) === null) cteTables.set(openCte, name);
        anyTable ??= name;
        if (depth === 0 && verb !== null) table ??= name;
      }
      if (verb !== null && table !== null) break;
    }
  }
  return { verb, table: resolveCte(table ?? anyTable, cteTables) };
}

/** CTE 이름을 그 CTE가 읽는 실제 테이블로 바꾼다. CTE가 다른 CTE를 읽으면 따라간다. */
function resolveCte(name: string | null, cteTables: Map<string, string | null>): string | null {
  let current = name;
  for (let hop = 0; current !== null && cteTables.has(current) && hop < 5; hop++) {
    current = cteTables.get(current) ?? null;
  }
  return current;
}

export function queryFeature(sql: string): QueryFeature {
  const { verb, table } = scan(sql);
  const action = verb ? ACTIONS[verb] : null;
  if (table === null) return { name: '기타', action, known: false };
  const name = TABLE_FEATURES[table];
  return name ? { name, action, known: true } : { name: table, action, known: false };
}

/** "경기 일정 조회"처럼 기능과 동작을 붙인 이름. 테이블을 못 찾으면 "기타 조회"나 "기타". */
export function queryFeatureLabel(sql: string): string {
  const { name, action } = queryFeature(sql);
  return action ? `${name} ${action}` : name;
}

/** "경기 일정 조회"처럼 짧은 이름. 테이블을 못 찾으면 SQL 앞 30자를 자른다. */
export function queryLabel(sql: string): string {
  if (queryFeature(sql).name !== '기타') return queryFeatureLabel(sql);
  const text = sql.trim().replace(/\s+/g, ' ');
  return text.length > 30 ? `${text.slice(0, 30)}…` : text;
}
