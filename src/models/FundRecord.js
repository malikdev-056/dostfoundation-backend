const mongoose = require("mongoose");

function serialize(_document, result) {
  result.id = result._id.toString();
  delete result._id;
  delete result.__v;
  delete result.ownerEmail;
  return result;
}

const fundRecordSchema = new mongoose.Schema(
  {
    ownerEmail: { type: String, required: true, index: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true, index: true },
    year: { type: Number, required: true, min: 1900, max: 2200 },
    month: { type: Number, required: true, min: 1, max: 12 },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, default: "", maxlength: 500 },
    date: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: { transform: serialize } },
);

module.exports = mongoose.model("FundRecord", fundRecordSchema);
