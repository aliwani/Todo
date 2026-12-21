const { success } = require("zod");
const Todo = require("../models/todo.model");
const ApiError = require("../utils/ApiError");

async function createTodo(req, res) {
  const { title, description } = req.body;
  const newTodo = await Todo.create({
    title,
    description,
    owner: req.user._id,
  });
  res.status(201).json({
    success: true,
    message: "Todo is created successfully",
    data: newTodo,
  });
}

async function getTodo(req, res) {
  const filter = { owner: req.user._id };
  if (req.query.completed !== undefined) {
    filter.completed = req.query.completed === "true";
  }
  const allTodo = await Todo.find(filter);

  res.status(200).json({
    success: true,
    message: "Todos Fetched successfully!",
    data: allTodo,
  });
}
async function updateTodo(req, res) {
  const updatedTodo = await Todo.findByIdAndUpdate(
    { _id: req.params.id, owner: req.user_id },
    req.body,

    {
      returnDocument: "after" ,
      runValidators: true,
    },
  );
  if (!updatedTodo) throw new ApiError(404, "Todo not found!");
  res.status(200).json({
    success: true,
    message: "Todos updated successfully!",
    data: updatedTodo,
  });
}
async function deleteTodo(req, res) {
  const deleteTodo = await Todo.findByIdAndDelete({
    _id: req.params.id,
    owner: req.user._id,
  });
  if (!deleteTodo) throw new ApiError(404, "todo not found");
  res.status(200).json({
    success: true,
    message: "Todos deleted successfully!",
  });
}
module.exports = { createTodo, getTodo, updateTodo, deleteTodo };
