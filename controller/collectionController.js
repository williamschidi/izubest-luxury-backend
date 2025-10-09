const Collection = require("./../model/collectionSchema");
const AppError = require("./../utils/appError");
const { cloudinary } = require("./../cloudinary/config");
const catchAsync = require("../utils/catchAsync");

const fetchCollections = catchAsync(
  async (req, res, next) => {
    const limit = req.query.limit * 1 || 15;
    const page = req.query.page * 1 || 1;
    const skip = (page - 1) * limit;

    const collections = await Collection.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const count = await Collection.countDocuments();

    res.status(200).json({
      status: "Success",
      documents: count,
      currentPage: page,
      numPage: Math.ceil(count / limit),
      collections,
    });
  }
);

const createCollection = catchAsync(
  async (req, res, next) => {
    const { name, category, colors, price, comment } =
      req.body;

    if (!req.file) {
      return next(
        new AppError(
          "Please provide a collection photo",
          400
        )
      );
    }

    req.body.design = {
      url: req.file.path,
      id: req.file.filename,
    };
    const { design } = req.body;

    const createCollection = await Collection.create({
      name,
      category,
      colors,
      price,
      comment,
      design,
    });
    res.status(201).json({
      status: "Success",
      data: {
        createCollection,
        createdAt:
          createCollection.createdAt.toLocaleString(
            "en-US",
            {
              week: "short",
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }
          ),
      },
    });
  }
);

const searchCollection = catchAsync(
  async (req, res, next) => {
    const { q } = req.query;

    let filter = {};

    if (q) {
      filter.$or = [
        {
          name: {
            $regex: q,
            $options: "i",
          },
        },
        {
          category: {
            $regex: q,
            $options: "i",
          },
        },
      ];
    }

    const collections = await Collection.find(filter);
    if (collections.length === 0) {
      return next(
        new AppError(
          "No collection with given value found. Kindly provide a correct  value!",
          400
        )
      );
    }

    res.status(200).json({
      count: collections.length,
      collections,
    });
  }
);

const fetchCollection = catchAsync(
  async (req, res, next) => {
    const id = req.params.id;
    const getCollection = await Collection.findById(id);
    if (!getCollection) {
      return next(
        new AppError(
          "User not found. Please try again",
          400
        )
      );
    }

    res.status(200).json({
      status: "Success",
      getCollection,
    });
  }
);

const updateCollection = catchAsync(
  async (req, res, next) => {
    let updatedData = req.body;

    const { id } = req.params;
    const itemToEdit = await Collection.findById(id);

    if (!itemToEdit) {
      return next(
        new AppError(
          `Unknown id ${id}. Please provide a valid value!`
        )
      );
    }
    if (req.file) {
      if (itemToEdit.design?.id) {
        await cloudinary.uploader.destroy(
          itemToEdit.design.id
        );
      }

      // const updatedImage = await cloudinary.uploader.upload(
      //   req.file.path
      // );
      updatedData.design = {
        url: req.file.path,
        id: req.file.filename,
      };
    }

    const editedCollection =
      await Collection.findByIdAndUpdate(id, updatedData, {
        runValidators: true,
        new: true,
      });

    res.status(200).json({
      status: "success",
      data: {
        editedCollection,
      },
    });
  }
);
const deleteCollection = catchAsync(
  async (req, res, next) => {
    const { id } = req.params;

    const getCollection = await Collection.findById(id);

    if (!getCollection) {
      return next(
        new AppError(
          `Unknown ID (${id}). Please provide a valid ID`
        )
      );
    }
    await cloudinary.uploader.destroy(
      getCollection.design.id
    );
    await Collection.findByIdAndDelete(id);
    res.status(204).send();
  }
);

module.exports = {
  fetchCollections,
  createCollection,
  searchCollection,
  fetchCollection,
  updateCollection,
  deleteCollection,
};
