const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fileUrl: String,
    filePublicId: String,
    fileName: String,
    fileMimeType: String,
  },
  { strict: false },
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
