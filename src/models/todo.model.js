const mongoose = require("mongoose");
const { string, maxLength, trim, boolean } = require("zod");

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      maxLength: 100,
      trim: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    dueDate: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    completedAt: {
      type: Date,
      default: null,
    },
    deletedAt: {
      type: Date,
      default: null,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true },
);
todoSchema.index({ owner: 1, completed: 1, createdAt: -1 });

const todoModel = mongoose.model("todo", todoSchema);

module.exports = todoModel;
