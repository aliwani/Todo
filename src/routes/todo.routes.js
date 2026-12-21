const express = require("express");
const router = express.Router();
const {
  createTodo,
  getTodo,
  updateTodo,
  deleteTodo,
} = require("../controllers/todo.controller");
const validateObjectId = require("../middleware/validateObjectID");
const validate = require("../middleware/validate");

const {
  createTodoSchema,
  updateTodoSchema,
} = require("../validators/todo.validator");
const protect = require("../middleware/protect");

router.use(protect)

router.get("/get-todo", getTodo);
router.post("/create-todo", validate(createTodoSchema), createTodo);


router.patch(
  "/update-todo/:id",
  validate(updateTodoSchema),
  validateObjectId,
  updateTodo,
);

router.delete("/delete-todo/:id", validateObjectId, deleteTodo);

module.exports = router;
