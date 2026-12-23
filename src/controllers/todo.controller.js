const { success } = require("zod");
const Todo = require("../models/todo.model");
const ApiError = require("../utils/ApiError");
const { getTodoQuerySchema } = require("../validators/todo.validator");
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Api for creating a new todo
// create a todo

async function createTodo(req, res) {
  const { title, description, priority, dueDate, tags } = req.body;
  const newTodo = await Todo.create({
    title,
    description,
    priority,
    dueDate,
    tags,
    owner: req.user._id,
  });
  res.status(201).json({
    success: true,
    message: "Todo is created successfully",
    data: newTodo,
  });
}

// Api for fetching todos
// fetching todos

async function getTodo(req, res) {
  const parsed = getTodoQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    const message = parsed.error.issues[0].message;
    throw new ApiError(400, message);
  }

  const { page, limit, search, completed, priority, sort } = parsed.data;
  const filter = { owner: req.user._id, deletedAt: null };

  if (completed) filter.completed = completed === "true";
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };

  const [todos, total] = await Promise.all([
    Todo.find(filter)
      .sort(sort.startsWith("-") ? { [sort.slice(1)]: -1 } : { [sort]: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Todo.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message: "Todos Fetched successfully!",
    data: todos,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
}

// Api for updating a todo
// updates a todo

async function updateTodo(req, res) {
  const update = { ...req.body };
  if (update.completed === true) {
    update.completedAt = new Date();
  }
  if (update.completed === false) {
    update.completedAt = null;
  }
  const updatedTodo = await Todo.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, deletedAt: null },
    update,

    {
      returnDocument: "after",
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

// Api for soft-deleting a todo
// soft-deletes a todo

async function deleteTodo(req, res) {
  const todo = await Todo.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, deletedAt: null },
    { deletedAt: new Date() },
    {
      returnDocument: "after",
    },
  );
  if (!todo) throw new ApiError(404, "todo not found");
  res.status(200).json({
    success: true,
    message: "Todos deleted successfully!",
  });
}

// Api for showing a  soft-deletedtodo
// showing a todo

async function showDeletedTodo(req, res) {
  const todo = await Todo.find({
    owner: req.user._id,
    deletedAt: { $ne: null },
  });
  if (!todo) throw new ApiError(404, "Todo not found or not deleted");
  res.status(200).json({
    success: true,
    message: "Todos fetched successfully!",
    data: todo,
  });
}

// Api for restoring a  soft-deletedtodo
// restoring a todo

async function restoreTodo(req, res) {

    
  const todo = await Todo.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, deletedAt: { $ne: null } },
    { deletedAt: null },
    { returnDocument: "after" },
  );

  if (!todo) throw new ApiError(404, "Todo not found or not deleted");
  res.status(200).json({
    success: true,
    message: "Todos restored successfully!",
    data: todo,
  });
}

module.exports = { createTodo, getTodo, updateTodo, deleteTodo, restoreTodo, showDeletedTodo };
