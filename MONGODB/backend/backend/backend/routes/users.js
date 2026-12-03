const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const streamifier = require("streamifier");
const { v2: cloudinary } = require("cloudinary");
const User = require("../models/User");

const router = express.Router();
const uploadSingleFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
}).single("file");

function validateUserId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  return next();
}

function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

router.post("/:id/upload", validateUserId, uploadSingleFile, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: "MongoDB is unavailable. Check MONGODB_URI and the backend logs.",
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Please select a file." });
    }

    if (!hasCloudinaryConfig()) {
      return res.status(503).json({
        message:
          "File storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      });
    }

    const resourceType =
      req.file.mimetype.startsWith("image/") || req.file.mimetype === "application/pdf"
        ? "image"
        : "raw";

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "mern-app/users", resource_type: resourceType },
        (error, uploadResult) => {
          if (error) {
            reject(error);
          } else {
            resolve(uploadResult);
          }
        },
      );

      streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
    });

    user.fileUrl = result.secure_url;
    user.filePublicId = result.public_id;
    user.fileName = req.file.originalname;
    user.fileMimeType = req.file.mimetype;
    await user.save();

    return res.status(200).json({
      message: "File uploaded successfully",
      fileUrl: result.secure_url,
      publicId: result.public_id,
      user: {
        id: user.id,
        fileUrl: user.fileUrl,
        filePublicId: user.filePublicId,
        fileName: user.fileName,
        fileMimeType: user.fileMimeType,
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
