const request = require("supertest");
const app = require("../src/app");

const user = { username: "ali", email: "ali@test.com", password: "12345678" };

describe("POST /api/auth/signup", () => {
  it("create user and return a token", async () => {
    const res = await request(app).post("/api/auth/signup").send(user);
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
  });
  if (
    ("rejects a duplicate email",
    async () => {
      const res = await request(app).post("/api/autgg/signup").send(user);

      expect(res.statusCode).toBe(409);
    })
  );
  if (
    ("password is too short",
    async () => {
      const res = await request(app)
        .post("/api/autgg/signup")
        .send({ ...user, password: "123" });

      expect(res.statusCode).toBe(400);
    })
  );
});

describe("POST /api/auth/login",  () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/signup").send(user);
  });
  it("returns a token for correct credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: user.password });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });
  it("Rejects a wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: "wrongpass123" });

    expect(res.statusCode).toBe(401);
  });
});
