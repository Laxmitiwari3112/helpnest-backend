export const getPaginationParams = (query) => {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const limit = Math.min(parseInt(query.limit) || 10, 100);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

export const getPaginatedResponse = (data, total, page, limit) => {
  return {
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
};

export const buildFilterQuery = (filters) => {
  const query = {};

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.minPrice || filters.maxPrice) {
    query.price = {};
    if (filters.minPrice) {
      query.price.$gte = parseFloat(filters.minPrice);
    }
    if (filters.maxPrice) {
      query.price.$lte = parseFloat(filters.maxPrice);
    }
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.isActive !== undefined) {
    query.isActive = filters.isActive;
  }

  return query;
};

export const buildSortQuery = (sortBy) => {
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    priceHigh: { price: -1 },
    priceLow: { price: 1 },
    rating: { rating: -1 },
    popular: { reviewCount: -1 },
  };

  return sortMap[sortBy] || sortMap.newest;
};
