const VERB_LABEL: Record<string, string> = {
  SELECT: '조회',
  INSERT: '추가',
  UPDATE: '수정',
  DELETE: '삭제',
};

/** 정규화된 SQL을 "game_summaries 조회"처럼 짧은 이름으로 바꾼다. 알 수 없으면 앞부분을 자른다. */
export function queryLabel(sql: string): string {
  const text = sql.trim().replace(/\s+/g, ' ');
  const verb = text.split(' ')[0]?.toUpperCase() ?? '';
  const table =
    verb === 'SELECT' || verb === 'DELETE'
      ? /\bFROM\s+"?([\w.]+)"?/i.exec(text)?.[1]
      : verb === 'INSERT'
        ? /\bINTO\s+"?([\w.]+)"?/i.exec(text)?.[1]
        : verb === 'UPDATE'
          ? /^UPDATE\s+"?([\w.]+)"?/i.exec(text)?.[1]
          : undefined;
  if (table && VERB_LABEL[verb]) return `${table} ${VERB_LABEL[verb]}`;
  return text.length > 30 ? `${text.slice(0, 30)}…` : text;
}
