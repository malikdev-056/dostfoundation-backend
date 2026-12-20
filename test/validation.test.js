const test = require("node:test");
const assert = require("node:assert/strict");
const { validateMember, validateFund, validatePersonalRecord } = require("../src/validation");

test("member validation defaults optional fields and checks supplied CNIC and phone", () => {
  assert.deepEqual(validateMember({ name: "  Sana  " }), {
    name: "Sana",
    fatherName: "",
    cnic: "",
    phone: "",
    role: "member",
  });
  assert.throws(() => validateMember({ name: "Sana", cnic: "123" }), /13 digits/);
  assert.throws(() => validateMember({ name: "Sana", phone: "12abc" }), /7 to 15 digits/);
});

test("fund validation requires valid calendar fields and non-negative amount", () => {
  const record = validateFund({
    memberId: "507f1f77bcf86cd799439011",
    year: 2026,
    month: 12,
    amount: 25.5,
    date: "2026-12-01",
  });
  assert.equal(record.amount, 25.5);
  assert.equal(record.note, "");
  assert.throws(() => validateFund({
    memberId: "507f1f77bcf86cd799439011",
    year: 2026,
    month: 13,
    amount: 1,
    date: "2026-12-01",
  }), /month must be a number/);
});

test("personal record status patch permits status only and validates enum", () => {
  assert.deepEqual(validatePersonalRecord({ status: "done" }, { partial: true }), { status: "done" });
  assert.throws(() => validatePersonalRecord({ status: "closed" }, { partial: true }), /pending or done/);
});

test("personal record requires only its name, defaults other fields, and ignores removed images", () => {
  const record = validatePersonalRecord({
    recordName: "  Annual meeting  ",
    imageUri: "file:///local/photo.jpg",
  });
  assert.equal(record.recordName, "Annual meeting");
  assert.equal(record.description, "");
  assert.equal(record.amount, 0);
  assert.ok(record.date instanceof Date);
  assert.equal(record.status, "pending");
  assert.equal("imageUri" in record, false);
});
