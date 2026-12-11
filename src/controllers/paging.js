export function getPaging(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Number(query.limit) || 10);
  return { page, limit, skip: (page - 1) * limit };
}

export async function findPage(model, query, options) {
  const { page, limit, skip } = getPaging(query);
  const { where } = options;
  const [data, total] = await Promise.all([
    model.findMany({ ...options, skip, take: limit }),
    model.count({ where }),
  ]);
  const pages = Math.ceil(total / limit);
  return {
    data,
    meta: { page, limit, total, pages },
  };
}