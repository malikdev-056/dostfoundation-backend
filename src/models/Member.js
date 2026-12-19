const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    ownerEmail: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    fatherName: { type: String, default: "", trim: true, maxlength: 120 },
    cnic: { type: String, default: "", trim: true, match: [/^(?:\d{13})?$/, "Invalid CNIC"] },
    phone: { type: String, default: "", trim: true, maxlength: 30 },
    role: { type: String, enum: ["president", "vice-president", "member"], default: "member" },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: { transform: serialize } },
);

function serialize(_document, result) {
  result.id = result._id.toString();
  delete result._id;
  delete result.__v;
  delete result.ownerEmail;
  return result;
}

module.exports = mongoose.model("Member", memberSchema);
