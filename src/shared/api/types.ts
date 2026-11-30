export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type Interval = 'hour' | 'day';

/** 서버 지표 조회의 공통 기간 쿼리. */
export interface RangeQuery {
  from: string;
  to: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}
