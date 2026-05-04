import User from '../models/User.js';
import WorkerProfile from '../models/WorkerProfile.js';

/**
 * APPLY AS WORKER
 */
export const applyAsWorker = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Only customers can apply as workers',
      });
    }

    const existing = await WorkerProfile.findOne({ userId: req.user.id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Already applied as worker',
      });
    }

    const { skills, experience, hourlyRate, bio } = req.body;

    if (!skills || !Array.isArray(skills) || skills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Skills are required',
      });
    }

    const workerProfile = await WorkerProfile.create({
      userId: req.user.id,
      skills,
      experience: experience || null,
      hourlyRate: hourlyRate ?? 0,
      bio: bio || null,
    });

    // 🔥 IMPORTANT: UPDATE USER ROLE
    await User.findByIdAndUpdate(req.user.id, { role: 'worker' });

    res.status(201).json({
      success: true,
      data: workerProfile,
      message: 'Successfully applied as worker',
    });
  } catch (error) {
    next(error);
  }
};


/**
 * GET MY WORKER PROFILE
 */
export const getWorkerProfile = async (req, res) => {
  const profile = await WorkerProfile.findOne({
    userId: req.user.id
  }).populate('userId');

  if (!profile) {
    return res.status(404).json({
      success: false,
      message: 'Worker profile not found'
    });
  }

  res.json({
    success: true,
    data: profile
  });
};


/**
 * UPDATE WORKER PROFILE
 */
export const updateWorkerProfile = async (req, res, next) => {
  try {
    const worker = await WorkerProfile.findOne({ userId: req.user.id });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker profile not found',
      });
    }

    const { skills, experience, hourlyRate, bio, availability } = req.body;

    if (skills) worker.skills = skills;
    if (experience !== undefined) worker.experience = experience;
    if (hourlyRate !== undefined) worker.hourlyRate = hourlyRate;
    if (bio !== undefined) worker.bio = bio;
    if (availability !== undefined) worker.availability = availability;

    await worker.save();

    await worker.populate('userId', 'name email phone address avatar');

    res.status(200).json({
      success: true,
      data: worker,
      message: 'Worker profile updated',
    });
  } catch (error) {
    next(error);
  }
};


/**
 * GET WORKER BY ID (FOR PROFILE PAGE)
 */
export const getWorkerById = async (req, res, next) => {
  console.log("triggred with data",req)
  try {
    const { workerId } = req.params;
console.log("id"+workerId);
    const worker = await WorkerProfile.findById(workerId)
      .populate('userId', 'name email phone address avatar');


    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found',
      });
    }

    res.status(200).json({
      success: true,
      data: worker,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * 🔥 MAIN WORKER SEARCH API (USED BY FRONTEND)
 */
export const getWorkers = async (req, res, next) => {
  try {
    const { service, location, minRating } = req.query;

    const query = {};

    // 🔍 SKILL FILTER
    if (service) {
      query.skills = { $regex: service, $options: 'i' };
    }

    // ⭐ RATING FILTER
    if (minRating) {
      query.rating = { $gte: Number(minRating) };
    }

    let workers = await WorkerProfile.find(query)
      .populate('userId', 'name email phone address avatar');

    // 📍 LOCATION FILTER (FROM USER ADDRESS)
    if (location) {
      workers = workers.filter(w =>
        w.userId?.address?.toLowerCase().includes(location.toLowerCase())
      );
    }

    res.status(200).json({
      success: true,
      data: workers,
      count: workers.length,
    });
  } catch (error) {
    next(error);
  }
};