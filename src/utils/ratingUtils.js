import Service from '../models/Service.js';
import Review from '../models/Review.js';

export const updateServiceRating = async (serviceId) => {
  try {
    const reviews = await Review.find({ serviceId });

    if (reviews.length === 0) {
      await Service.findByIdAndUpdate(serviceId, {
        rating: 0,
        reviewCount: 0,
      });
      return { rating: 0, reviewCount: 0 };
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const avgRating = parseFloat((totalRating / reviews.length).toFixed(2));

    const updated = await Service.findByIdAndUpdate(
      serviceId,
      {
        rating: avgRating,
        reviewCount: reviews.length,
      },
      { new: true }
    );

    return { rating: avgRating, reviewCount: reviews.length };
  } catch (error) {
    throw new Error(`Failed to update service rating: ${error.message}`);
  }
};

export const incrementServiceRating = async (serviceId, newRating) => {
  try {
    const service = await Service.findById(serviceId);

    if (!service) {
      throw new Error('Service not found');
    }

    const currentTotal = service.rating * service.reviewCount;
    const newTotal = currentTotal + newRating;
    const newCount = service.reviewCount + 1;
    const newAvgRating = parseFloat((newTotal / newCount).toFixed(2));

    await Service.findByIdAndUpdate(serviceId, {
      rating: newAvgRating,
      reviewCount: newCount,
    });

    return { rating: newAvgRating, reviewCount: newCount };
  } catch (error) {
    throw new Error(`Failed to increment service rating: ${error.message}`);
  }
};

export const decrementServiceRating = async (serviceId, removedRating) => {
  try {
    const service = await Service.findById(serviceId);

    if (!service) {
      throw new Error('Service not found');
    }

    if (service.reviewCount <= 1) {
      await Service.findByIdAndUpdate(serviceId, {
        rating: 0,
        reviewCount: 0,
      });
      return { rating: 0, reviewCount: 0 };
    }

    const currentTotal = service.rating * service.reviewCount;
    const newTotal = currentTotal - removedRating;
    const newCount = service.reviewCount - 1;
    const newAvgRating = parseFloat((newTotal / newCount).toFixed(2));

    await Service.findByIdAndUpdate(serviceId, {
      rating: newAvgRating,
      reviewCount: newCount,
    });

    return { rating: newAvgRating, reviewCount: newCount };
  } catch (error) {
    throw new Error(`Failed to decrement service rating: ${error.message}`);
  }
};
