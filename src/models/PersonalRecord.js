const mongoose = require("mongoose");

function serialize(_document, result) {
  result.id = result._id.toString();
  delete result._id;
  delete result.__v;
  delete result.ownerEmail;
  return result;
}

const personalRecordSchema = new mongoose.Schema(
  {
    ownerEmail: { type: String, required: true, index: true },
    recordName: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 2000 },
    amount: { type: Number, required: true, min: 0, default: 0 },
    date: { type: Date, required: true, default: Date.now },
    status: { type: String, enum: ["pending", "done"], default: "pending" },
    imageUri: { type: String, maxlength: 2048 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: { transform: serialize } },
);

module.exports = mongoose.model("PersonalRecord", personalRecordSchema);
