const express = require("express");
const mongoose = require("mongoose");
const Member = require("../models/Member");
const FundRecord = require("../models/FundRecord");
const { ApiError } = require("../errors");
const { validateMember } = require("../validation");
const { createAuthMiddleware } = require("../middleware/auth");

function createMembersRouter(config) {
  const router = express.Router();
  router.use(createAuthMiddleware(config.jwtSecret));

  router.get("/", async (request, response, next) => {
    try {
      const data = await Member.find({ ownerEmail: request.user.email }).sort({ createdAt: -1 });
      response.json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.get("/:id", async (request, response, next) => {
    try {
      if (!mongoose.isValidObjectId(request.params.id)) throw new ApiError(400, "Invalid member id.");
      const data = await Member.findOne({
        _id: request.params.id,
        ownerEmail: request.user.email,
      });
      if (!data) throw new ApiError(404, "Member not found.");
      response.json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (request, response, next) => {
    try {
      const member = await Member.create({
        ...validateMember(request.body),
        ownerEmail: request.user.email,
      });
      response.status(201).json({ data: member });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id", updateMember);
  router.put("/:id", updateMember);

  async function updateMember(request, response, next) {
    try {
      if (!mongoose.isValidObjectId(request.params.id)) throw new ApiError(400, "Invalid member id.");
      const data = await Member.findOneAndUpdate(
        { _id: request.params.id, ownerEmail: request.user.email },
        { $set: validateMember(request.body, { partial: true }) },
        { new: true, runValidators: true },
      );
      if (!data) throw new ApiError(404, "Member not found.");
      response.json({ data });
    } catch (error) {
      next(error);
    }
  }

  router.delete("/:id", async (request, response, next) => {
    try {
      if (!mongoose.isValidObjectId(request.params.id)) throw new ApiError(400, "Invalid member id.");
      const member = await Member.findOneAndDelete({
        _id: request.params.id,
        ownerEmail: request.user.email,
      });
      if (!member) throw new ApiError(404, "Member not found.");
      await FundRecord.deleteMany({ memberId: member._id, ownerEmail: request.user.email });
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = { createMembersRouter };
