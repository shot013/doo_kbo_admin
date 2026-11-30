import type { Interval } from '../../shared/api/types';

export type DbSortBy = 'totalMs' | 'calls' | 'avgMs' | 'maxMs';

export interface QueryStat {
  /** pg_stat_statements queryid. bigint라 문자열로 받는다. */
  queryId: string;
  query: string;
  calls: number;
  avgMs: number | null;
  maxMs: number | null;
  totalMs: number;
  /** 이 쿼리 totalMs / 전체 totalMs (0~1). 데이터가 없으면 null. */
  share: number | null;
}

export interface DbQueriesResponse {
  from: string;
  to: string;
  /** 운영 DB에서 pg_stat_statements가 켜져 있는지. false면 아직 수집하지 않는다. */
  enabled: boolean;
  totals: {
    queryCount: number;
    calls: number;
    avgMs: number | null;
    maxMs: number | null;
    totalMs: number;
  };
  items: QueryStat[];
}

export interface DbTimeseries {
  interval: Interval;
  items: {
    time: string;
    calls: number;
    avgMs: number | null;
    maxMs: number | null;
    totalMs: number;
  }[];
}
