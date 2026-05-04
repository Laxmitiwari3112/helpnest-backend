import Service from '../models/Service.js';
import User from '../models/User.js';
import { getPaginationParams, getPaginatedResponse, buildFilterQuery, buildSortQuery } from '../utils/paginationUtils.js';

export const createService = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { title, description, category, price, duration, images } = req.body;

    if (!title || !description || !category || price === undefined) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Missing required fields',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: 'Title, description, category, and price are required',
        error: 'MISSING_FIELDS',
      });
    }

    const service = await Service.create({
      title,
      description,
      category,
      price,
      duration: duration || 60,
      images: images || [],
      professionalId: req.user.id,
    });

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 201,
      message: 'Service created successfully',
    });

    res.status(201).json({
      success: true,
      data: service,
      message: 'Service created successfully',
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const getServices = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { page, limit, skip } = getPaginationParams(req.query);
    const { sortBy } = req.query;

    const filter = buildFilterQuery({
      category: req.query.category,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice,
      isActive: true,
    });

    const sort = buildSortQuery(sortBy);

    const services = await Service.find(filter)
      .populate('professionalId', 'name email phone avatar bio rating')
      .skip(skip)
      .limit(limit)
      .sort(sort);

    const total = await Service.countDocuments(filter);

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Found ${services.length} services`,
    });

    res.status(200).json({
      success: true,
      data: services,
      ...getPaginatedResponse(services, total, page, limit),
      message: `Found ${services.length} services`,
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const getServiceById = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { id } = req.params;

    const service = await Service.findById(id).populate(
      'professionalId',
      'name email phone avatar bio rating'
    );

    if (!service) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Service not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Service not found',
        error: 'SERVICE_NOT_FOUND',
      });
    }

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Service retrieved successfully',
    });

    res.status(200).json({
      success: true,
      data: service,
      message: 'Service retrieved successfully',
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const updateService = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { id } = req.params;
    const { title, description, category, price, duration, images, isActive } = req.body;

    let service = await Service.findById(id);
    if (!service) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Service not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Service not found',
        error: 'SERVICE_NOT_FOUND',
      });
    }

    if (service.professionalId.toString() !== req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to update this service',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this service',
        error: 'UNAUTHORIZED',
      });
    }

    if (title) service.title = title;
    if (description) service.description = description;
    if (category) service.category = category;
    if (price !== undefined) service.price = price;
    if (duration) service.duration = duration;
    if (images) service.images = images;
    if (isActive !== undefined) service.isActive = isActive;

    service = await service.save();

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Service updated successfully',
    });

    res.status(200).json({
      success: true,
      data: service,
      message: 'Service updated successfully',
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Service not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Service not found',
        error: 'SERVICE_NOT_FOUND',
      });
    }

    if (service.professionalId.toString() !== req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to delete this service',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this service',
        error: 'UNAUTHORIZED',
      });
    }

    await Service.findByIdAndDelete(id);

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Service deleted successfully',
    });

    res.status(200).json({
      success: true,
      data: { id },
      message: 'Service deleted successfully',
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const getWorkerServices = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const services = await Service.find({ professionalId: req.user.id }).populate('professionalId', 'name avatar email');

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Found ${services.length} services`,
    });

    res.status(200).json({
      success: true,
      data: services,
      count: services.length,
      message: `Found ${services.length} services`,
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};
