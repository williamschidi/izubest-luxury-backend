const { cloudinary } = require("../cloudinary/config");
const Latest = require("../model/latestSchema");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");

const getLatest = catchAsync(async (req, res, next) => {
  const latestCollection = await Latest.findOne().sort({
    createdAt: -1,
  });
  if (!latestCollection) {
    return next(new AppError("No video found", 400));
  }
  res.status(200).json({
    status: "Success",
    data: { latestCollection },
  });
});

const createLatest = catchAsync(async (req, res, next) => {
  const latestData = req.body;

  if (!req.file) {
    return next(new AppError("Please upload a video", 400));
  }

  latestData.video = {
    url: req.file.path,
    id: req.file.filename,
  };

  const latestCollection = await Latest.create(latestData);

  res.status(201).json({
    status: "success",
    data: {
      latestCollection,
      createdAt: latestCollection.createdAt.toLocaleString(
        "en-GB",
        {
          year: "numeric",
          month: "numeric",
          day: "numeric",
        }
      ),
    },
  });
});

const updateLatest = catchAsync(async (req, res, next) => {
  const updateData = req.body;
  const { id } = req.params;

  const updateDoc = await Latest.findById(id);
  if (!updateDoc) {
    return next(new AppError("No Data found", 400));
  }

  if (req.file) {
    if (updateDoc.video?.id) {
      await cloudinary.uploader.destroy(
        updateDoc.video.id,
        {
          resource_type: "video",
        }
      );
    }

    updateData.video = {
      url: req.file.path,
      id: req.file.filename,
    };
  }
  Object.assign(updateDoc, updateData);

  await updateDoc.save();

  res.status(200).json({
    status: "Success",
    data: {
      updateDoc,
    },
  });
});

module.exports = { getLatest, createLatest, updateLatest };
