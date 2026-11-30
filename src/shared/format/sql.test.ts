import { describe, expect, it } from 'vitest';
import { queryLabel } from './sql';

describe('queryLabel', () => {
  it('첫 테이블과 동작으로 짧은 이름을 만든다', () => {
    expect(queryLabel('SELECT s.* FROM game_summaries s JOIN games g ON g.id = s.game_id')).toBe(
      'game_summaries 조회',
    );
    expect(queryLabel('INSERT INTO request_metrics (a) VALUES ($1)')).toBe('request_metrics 추가');
    expect(queryLabel('UPDATE "games" SET a = $1')).toBe('games 수정');
    expect(queryLabel('delete from action_logs where id = $1')).toBe('action_logs 삭제');
  });

  it('알 수 없는 문장은 앞 30자로 자른다', () => {
    expect(queryLabel('WITH recent AS (SELECT 1) SELECT * FROM recent')).toBe(
      'WITH recent AS (SELECT 1) SELE…',
    );
    expect(queryLabel('BEGIN')).toBe('BEGIN');
  });
});
