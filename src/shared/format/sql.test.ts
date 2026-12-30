import { describe, expect, it } from 'vitest';
import { queryFeature, queryFeatureLabel, queryLabel } from './sql';

describe('queryFeature', () => {
  it('TypeORM이 만든 조회 쿼리에서 첫 테이블로 기능을 정한다', () => {
    expect(
      queryLabel(
        'SELECT "Game"."id" AS "Game_id" FROM "games" "Game" WHERE "Game"."game_date" = $1',
      ),
    ).toBe('경기 일정 조회');
  });

  it('JOIN이 있어도 FROM의 테이블을 쓴다', () => {
    expect(
      queryLabel(
        'SELECT s.*, g.home_team FROM game_previews s JOIN games g ON g.id = s.game_id WHERE s.game_id = $1',
      ),
    ).toBe('경기 미리보기 조회');
  });

  it('추가·수정·삭제를 구분한다', () => {
    expect(
      queryLabel(
        'INSERT INTO request_metrics (bucket) VALUES ($1) ON CONFLICT (bucket) DO UPDATE SET request_count = $2',
      ),
    ).toBe('서버 지표 추가');
    expect(queryLabel('UPDATE "public"."app_notices" SET "active" = $1 WHERE "id" = $2')).toBe(
      '앱 공지 수정',
    );
    expect(queryLabel('DELETE FROM player_transactions WHERE season_year = $1')).toBe(
      '선수 이동 삭제',
    );
  });

  it('기록 질문과 채점 표를 구분한다', () => {
    expect(queryLabel('SELECT count(*) FROM ask_record_questions')).toBe('기록 질문 조회');
    expect(queryLabel('INSERT INTO "ask_record_grades" ("grade") VALUES ($1)')).toBe(
      'AI 질문 채점 추가',
    );
  });

  it('WITH 절은 본문 문장의 동사와 테이블을 본다', () => {
    expect(
      queryLabel(
        'WITH latest AS (SELECT source, max(checked_at) FROM scrape_source_health GROUP BY source) INSERT INTO standings (team) SELECT team FROM latest',
      ),
    ).toBe('팀 순위 추가');
  });

  it('본문이 CTE를 읽으면 CTE가 읽는 실제 테이블로 푼다', () => {
    expect(
      queryLabel(
        `WITH last AS (
           SELECT DISTINCT ON (source_name) source_name, scraped_at FROM scrape_source_health
           WHERE source_name = ANY($1) ORDER BY source_name, scraped_at DESC
         ), last_ok AS (
           SELECT source_name, MAX(scraped_at) AS last_success_at FROM scrape_source_health GROUP BY source_name
         )
         SELECT l.source_name, (SELECT COUNT(*) FROM scrape_source_health f WHERE f.source_name = l.source_name)
         FROM last l LEFT JOIN last_ok o ON o.source_name = l.source_name`,
      ),
    ).toBe('수집 상태 조회');
    expect(
      queryLabel(
        'WITH ls AS (SELECT game_id, max(jsonb_array_length(innings)) AS innings FROM game_line_scores GROUP BY $1), pa AS (SELECT game_id FROM plate_appearances GROUP BY $2) SELECT count(*) FROM ls LEFT JOIN pa USING (game_id)',
      ),
    ).toBe('이닝별 점수 조회');
  });

  it('CTE가 다른 CTE를 읽어도 실제 테이블까지 따라간다', () => {
    expect(
      queryLabel('WITH a AS (SELECT * FROM games), b AS (SELECT * FROM a) SELECT * FROM b'),
    ).toBe('경기 일정 조회');
  });

  it('WITH ORDINALITY 별칭은 CTE로 보지 않는다', () => {
    expect(
      queryLabel(
        'SELECT u.b FROM request_metrics, unnest(duration_buckets) WITH ORDINALITY AS u(b, ord)',
      ),
    ).toBe('서버 지표 조회');
  });

  it('괄호 안 FROM(extract 등)은 본문 테이블보다 앞서지 않는다', () => {
    expect(
      queryLabel(
        'SELECT extract(epoch from created_at) FROM server_error_logs WHERE created_at > $1',
      ),
    ).toBe('서버 오류 기록 조회');
  });

  it('본문에 테이블이 없으면 서브쿼리의 테이블을 쓴다', () => {
    expect(queryLabel('SELECT count(*) FROM (SELECT 1 FROM players) p')).toBe('선수 정보 조회');
  });

  it('테이블을 못 찾으면 SQL 앞 30자를 자른다', () => {
    expect(queryLabel('SET statement_timeout = $1 -- 운영 점검용 긴 문장')).toBe(
      'SET statement_timeout = $1 -- …',
    );
    expect(queryLabel('BEGIN')).toBe('BEGIN');
    expect(queryFeatureLabel('BEGIN')).toBe('기타');
  });

  it('모르는 테이블은 테이블 이름을, 테이블이 없으면 기타를 보인다', () => {
    expect(queryFeature('SELECT * FROM new_table')).toEqual({
      name: 'new_table',
      action: '조회',
      known: false,
    });
    expect(queryFeature('SELECT $1')).toEqual({ name: '기타', action: '조회', known: false });
  });
});
