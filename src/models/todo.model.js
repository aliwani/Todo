const mongoose = require("mongoose");
const { string, maxLength, trim, boolean } = require("zod");

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: string,
      maxLength: 100,
      trim: true,
      required: true,
    },
    description: {
      type: string,
      trim: true,
    },
    completed: {
      type: boolean,
      default: false,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true },
);
todoSchema.index({ owner: 1, createdAt: -1 });

const todoModel = mongoose.model("todo", todoSchema);

module.exports = todoModel;
