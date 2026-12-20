const express = require("express");
const mongoose = require("mongoose");
const PersonalRecord = require("../models/PersonalRecord");
const { ApiError } = require("../errors");
const { validatePersonalRecord } = require("../validation");
const { createAuthMiddleware } = require("../middleware/auth");

function createPersonalRecordsRouter(config) {
  const router = express.Router();
  router.use(createAuthMiddleware(config.jwtSecret));

  router.get("/", async (request, response, next) => {
    try {
      const data = await PersonalRecord.find({ ownerEmail: request.user.email }).sort({ createdAt: -1 });
      response.json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.get("/:id", async (request, response, next) => {
    try {
      if (!mongoose.isValidObjectId(request.params.id)) {
        throw new ApiError(400, "Invalid personal record id.");
      }
      const data = await PersonalRecord.findOne({
        _id: request.params.id,
        ownerEmail: request.user.email,
      });
      if (!data) throw new ApiError(404, "Personal record not found.");
      response.json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (request, response, next) => {
    try {
      const data = await PersonalRecord.create({
        ...validatePersonalRecord(request.body),
        ownerEmail: request.user.email,
      });
      response.status(201).json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id/status", (request, response, next) => updatePersonalRecord(request, response, next, true));
  router.patch("/:id", updatePersonalRecord);
  router.put("/:id", updatePersonalRecord);

  async function updatePersonalRecord(request, response, next, statusOnly = false) {
    try {
      if (!mongoose.isValidObjectId(request.params.id)) throw new ApiError(400, "Invalid personal record id.");
      if (statusOnly && (
        !request.body
        || typeof request.body !== "object"
        || Array.isArray(request.body)
        || Object.keys(request.body).length !== 1
        || !Object.hasOwn(request.body, "status")
      )) {
        throw new ApiError(400, "Provide only a status field.");
      }
      const changes = validatePersonalRecord(request.body, { partial: true });
      if (statusOnly && Object.keys(changes).some((field) => field !== "status")) {
        throw new ApiError(400, "Only status may be changed on this route.");
      }
      const data = await PersonalRecord.findOneAndUpdate(
        { _id: request.params.id, ownerEmail: request.user.email },
        { $set: changes },
        { new: true, runValidators: true },
      );
      if (!data) throw new ApiError(404, "Personal record not found.");
      response.json({ data });
    } catch (error) {
      next(error);
    }
  }

  router.delete("/:id", async (request, response, next) => {
    try {
      if (!mongoose.isValidObjectId(request.params.id)) throw new ApiError(400, "Invalid personal record id.");
      const result = await PersonalRecord.findOneAndDelete({
        _id: request.params.id,
        ownerEmail: request.user.email,
      });
      if (!result) throw new ApiError(404, "Personal record not found.");
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = { createPersonalRecordsRouter };
