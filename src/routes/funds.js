const express = require("express");
const mongoose = require("mongoose");
const Member = require("../models/Member");
const FundRecord = require("../models/FundRecord");
const { ApiError } = require("../errors");
const { validateFund } = require("../validation");
const { createAuthMiddleware } = require("../middleware/auth");

function createFundsRouter(config) {
  const router = express.Router();
  router.use(createAuthMiddleware(config.jwtSecret));

  router.get("/", async (request, response, next) => {
    try {
      const filter = { ownerEmail: request.user.email };
      if (request.query.memberId !== undefined) {
        if (!mongoose.isValidObjectId(request.query.memberId)) throw new ApiError(400, "Invalid memberId.");
        filter.memberId = request.query.memberId;
      }
      const data = await FundRecord.find(filter).sort({ createdAt: -1 });
      response.json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (request, response, next) => {
    try {
      const fields = validateFund(request.body);
      const member = await Member.findOne({ _id: fields.memberId, ownerEmail: request.user.email });
      if (!member) throw new ApiError(400, "memberId must belong to the authenticated user.");
      const data = await FundRecord.create({ ...fields, ownerEmail: request.user.email });
      response.status(201).json({ data });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", async (request, response, next) => {
    try {
      if (!mongoose.isValidObjectId(request.params.id)) throw new ApiError(400, "Invalid fund record id.");
      const result = await FundRecord.findOneAndDelete({
        _id: request.params.id,
        ownerEmail: request.user.email,
      });
      if (!result) throw new ApiError(404, "Fund record not found.");
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = { createFundsRouter };
