const request = require("supertest");
const app = require("../src/app");

async function getToken(username, email) {
  const res = await request(app)
    .post("/api/auth/signup")
    .send({ username, email, password: "12345678" });
  return res.body.token;
}

describe("Todo API",  () => {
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
});
