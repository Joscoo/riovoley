// Bound bulk filters by both count and encoded length, leaving room for other filters.
// The callback applies the same projection and filters to each bounded query.
export const queryInBatches = async (values, buildQuery) => {
  const ids = [...new Set((values || []).filter(Boolean).map(String))];
  const data = [];
  for (let offset = 0; offset < ids.length;) {
    const batch = [];
    let encodedLength = 0;
    while (offset < ids.length && batch.length < 100) {
      const size = encodeURIComponent(ids[offset]).length + 3;
      if (batch.length && encodedLength + size > 4000) break;
      batch.push(ids[offset++]);
      encodedLength += size;
    }
    const result = await buildQuery(batch);
    if (result.error) return { data: null, error: result.error };
    data.push(...(result.data || []));
  }
  return { data, error: null };
};
