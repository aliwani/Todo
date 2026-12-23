const request = require("supertest");
const app = require("../src/app");
const Todo = require("../src/models/todo.model");
async function getToken(username, email) {
  const res = await request(app)
    .post("/api/auth/signup")
    .send({ username, email, password: "12345678" });
  return res.body.token;
}

describe("Todo API", () => {
  let tokenA;
  let tokenB;
  beforeEach(async () => {
    tokenA = await getToken("ali", "aliwani@gmail.com");
    tokenB = await getToken("wani", "aliwani123@gmail.com");
  });

  it("return 401 without a token", async () => {
    const res = await request(app).get("/api/todo");
    expect(res.statusCode).toBe(401);
  });

  it("create Todo", async () => {
    const res = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Test Todo" });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.title).toBe("Test Todo");
  });

  it("reject an empty title", async () => {
    const res = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: " " });
    expect(res.statusCode).toBe(400);
  });

  if (
    ("paginated Todos",
    async () => {
      for (let i = 1; i <= 4; i++) {
        await request(app)
          .post("/api/todo/create-todo")
          .set("Authorization", `Bearer ${tokenA}`)
          .send({ title: `Todo ${i}` });
      }
      const res = request(app)
        .get("/api/todo/get-todo?page=1&limit=2")
        .set("Authorization", `Bearer ${tokenA}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.todo).toHaveLength(2);
      expect(res.body.pagination.total).toBe(4);
      expect(res.body.pagination.limit).toBe(2);
    })
  )
    it("filter todo by priority value", async () => {
      await request(app)
        .post("/api/todo/create-todo")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({ title: "Urgent work", priority: "low" });

      await request(app)
        .post("/api/todo/create-todo")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({ title: "learn Jest" });

      const res = await request(app)
        .get("/api/todo/get-todo?priority=low")
        .set("Authorization", `Bearer ${tokenA}`);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe("Urgent work");
    });

  it("searches todos by title", async () => {
    await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Learn Jest" });
    await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Buy milk" });

    const res = await request(app)
      .get("/api/todo/get-todo?search=jest")
      .set("Authorization", `Bearer ${tokenA}`);

    expect(res.body.data).toHaveLength(1);
  });

  it("rejects a limit that is too large", async () => {
    const res = await request(app)
      .get("/api/todo/get-todo?limit=1000")
      .set("Authorization", `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(400);
  });

  if (
    ("shows user only their own todo",
    async () => {
      await request(app)
        .post("/api/todo/create-todo")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({ title: "Learn Jest" });

      const resA = await request(app)
        .get("/api/todo/get-todo")
        .set("Authorization", `Bearer ${tokenA}`);
      const resB = await request(app)
        .get("/api/todo/get-todo")
        .set("Authorization", `Bearer ${tokenB}`);

      expect(resA.body.data).toHaveLength(1);
      expect(resB.body.data).toHaveLength(0);
    })
  );

  it("create todo with default priority", async () => {
    const res = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "learn jest" });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.priority).toBe("medium");
    expect(res.body.data.tags).toEqual([]);
  });

  it("invalid priority value ", async () => {
    const res = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "learn jest", priority: "urgent" });
    expect(res.statusCode).toBe(400);
  });

  it("sets completedAt when a todo is marked as completed", async () => {
    const res = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "learn jest" });

    const id = res.body.data._id;
    const updateRes = await request(app)
      .patch(`/api/todo/update-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ completed: true });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.completedAt).not.toBe(null);
  });

  it("update a todo", async () => {
    const created = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Learn Jest" });

    const id = created.body.data._id;
    const res = await request(app)
      .patch(`/api/todo/update-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ completed: true });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.completed).toBe(true);
  });

  it("does not update a soft-deleted todo", async () => {
    const created = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Learn Jest" });

    const id = created.body.data._id;

    const deleteRes = await request(app)
      .delete(`/api/todo/delete-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(deleteRes.statusCode).toBe(200);

    const res = await request(app)
      .patch(`/api/todo/update-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ completed: true });

    expect(res.statusCode).toBe(404);
  });

  if (
    ("does not let anyone delete my todo",
    async () => {
      const created = await request(app)
        .post("/api/todo/create-todo")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({ title: "Learn Jest" });

      const id = created.body.data._id;
      const res = await request(app)
        .delete(`/api/todo/delete-todo/${id}`)
        .set("Authorization", `Bearer ${tokenB}`);

      expect(res.statusCode).toBe(404);
    })
  );
  it("deletes my own todo", async () => {
    const created = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Learn Jest" });

    const id = created.body.data._id;
    const res = await request(app)
      .delete(`/api/todo/delete-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
  });

  it("deletes my own todo", async () => {
    const res = await request(app)
      .delete(`/api/todo/delete-todo/aec`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(400);
  });

  it("hides a soft deleted todo", async () => {
    const created = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Learn Jest" });

    const id = created.body.data._id;

    const deleteRes = await request(app)
      .delete(`/api/todo/delete-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(deleteRes.statusCode).toBe(200);

    const getres = await request(app)
      .get(`/api/todo/get-todo`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(getres.body.data).toHaveLength(0);

    const res = await request(app)
      .delete(`/api/todo/delete-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(404);
  });

  it("shows soft deleted todos", async () => {
    const res = await request(app)
      .get("/api/todo/get-deleted-todo")
      .set("Authorization", `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
  });

  it("restores soft deleted todos", async () => {
    const created = await request(app)
      .post("/api/todo/create-todo")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Learn Jest" });

    const id = created.body.data._id;

    const deleteRes = await request(app)
      .delete(`/api/todo/delete-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(deleteRes.statusCode).toBe(200);

    const getres = await request(app)
      .get(`/api/todo/get-deleted-todo`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(getres.body.data).toHaveLength(1);

    const res = await request(app)
      .patch(`/api/todo/restore-todo/${id}`)
      .set("Authorization", `Bearer ${tokenA}`);

    console.log(res.body);
    expect(res.statusCode).toBe(200);

    const getDeletedRes = await request(app)
      .get(`/api/todo/get-deleted-todo`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(getDeletedRes.body.data).toHaveLength(0);
  });
});
