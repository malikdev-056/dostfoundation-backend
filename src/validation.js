const { ApiError } = require("./errors");

const memberFields = ["name", "fatherName", "cnic", "phone", "role"];
const fundFields = ["memberId", "year", "month", "amount", "note", "date"];
const personalFields = ["recordName", "description", "amount", "date", "status", "imageUri"];

function assertBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "Request body must be a JSON object.");
  }
}

function pickFields(body, allowed) {
  assertBody(body);
  return Object.fromEntries(
    Object.entries(body).filter(([key]) => allowed.includes(key)),
  );
}

function text(value, field, { required = false, max = 500 } = {}) {
  if (value === undefined) {
    if (required) throw new ApiError(400, `${field} is required.`);
    return undefined;
  }
  if (typeof value !== "string") throw new ApiError(400, `${field} must be a string.`);
  const trimmed = value.trim();
  if (required && !trimmed) throw new ApiError(400, `${field} is required.`);
  if (trimmed.length > max) throw new ApiError(400, `${field} must be ${max} characters or fewer.`);
  return trimmed;
}

function number(value, field, { required = false, min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (value === undefined) {
    if (required) throw new ApiError(400, `${field} is required.`);
    return undefined;
  }
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
    throw new ApiError(400, `${field} must be a number between ${min} and ${max}.`);
  }
  return value;
}

function date(value, field, { required = false } = {}) {
  if (value === undefined) {
    if (required) throw new ApiError(400, `${field} is required.`);
    return undefined;
  }
  if (typeof value !== "string" || !value.trim() || Number.isNaN(Date.parse(value))) {
    throw new ApiError(400, `${field} must be a valid date string.`);
  }
  return new Date(value);
}

function validateMember(body, { partial = false } = {}) {
  const input = pickFields(body, memberFields);
  const result = {};
  if (!partial || "name" in input) {
    result.name = text(input.name, "name", { required: true, max: 120 });
  }

  for (const field of ["fatherName", "cnic", "phone"]) {
    if (!partial || field in input) {
      result[field] = text(input[field] === undefined && !partial ? "" : input[field], field, { max: 120 }) || "";
    }
  }
  if (!partial || "role" in input) {
    result.role = text(input.role === undefined && !partial ? "member" : input.role, "role", { max: 30 });
    if (!["president", "vice-president", "member"].includes(result.role)) {
      throw new ApiError(400, "role must be president, vice-president, or member.");
    }
  }

  if (result.cnic && !/^\d{13}$/.test(result.cnic)) {
    throw new ApiError(400, "cnic must contain exactly 13 digits.");
  }
  if (result.phone) {
    const digits = result.phone.replace(/\D/g, "").length;
    if (!/^\+?[\d\s()-]+$/.test(result.phone) || digits < 7 || digits > 15) {
      throw new ApiError(400, "phone must contain 7 to 15 digits and may include +, spaces, parentheses, or hyphens.");
    }
  }
  if (partial && Object.keys(result).length === 0) throw new ApiError(400, "Provide at least one member field to update.");
  return result;
}

function validateFund(body, { partial = false } = {}) {
  const input = pickFields(body, fundFields);
  const result = {};
  for (const field of ["memberId", "year", "month", "amount", "date"]) {
    if (!partial || field in input) {
      if (field === "memberId") result[field] = text(input[field], field, { required: true, max: 24 });
      if (field === "year") result[field] = number(input[field], field, { required: true, min: 1900, max: 2200 });
      if (field === "month") result[field] = number(input[field], field, { required: true, min: 1, max: 12 });
      if (field === "amount") result[field] = number(input[field], field, { required: true, min: 0 });
      if (field === "date") result[field] = date(input[field], field, { required: true });
    }
  }
  if (!partial || "note" in input) result.note = text(input.note === undefined && !partial ? "" : input.note, "note", { max: 500 }) || "";
  if (partial && Object.keys(result).length === 0) throw new ApiError(400, "Provide at least one fund field to update.");
  return result;
}

function validatePersonalRecord(body, { partial = false } = {}) {
  const input = pickFields(body, personalFields);
  const result = {};
  for (const field of ["recordName", "description", "amount", "date", "status", "imageUri"]) {
    if (!partial || field in input) {
      if (field === "recordName") result[field] = text(input[field], field, { required: true, max: 120 });
      if (field === "description") result[field] = text(input[field] === undefined && !partial ? "" : input[field], field, { max: 2000 }) || "";
      if (field === "amount") {
        result[field] = input[field] === undefined && !partial
          ? 0
          : number(input[field], field, { required: true, min: 0 });
      }
      if (field === "date") {
        result[field] = input[field] === undefined && !partial
          ? new Date()
          : date(input[field], field, { required: true });
      }
      if (field === "status") {
        result[field] = text(input[field] === undefined && !partial ? "pending" : input[field], field, { max: 20 });
        if (!["pending", "done"].includes(result[field])) throw new ApiError(400, "status must be pending or done.");
      }
      if (field === "imageUri") result[field] = text(input[field], field, { max: 2048 });
    }
  }
  if (partial && Object.keys(result).length === 0) throw new ApiError(400, "Provide at least one personal-record field to update.");
  return result;
}

module.exports = {
  validateMember,
  validateFund,
  validatePersonalRecord,
  date,
};
