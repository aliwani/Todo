require("dotenv").config({ path: require("path").resolve(__dirname, "../.env"),quiet: true  });
const mongoose = require("mongoose");

beforeAll(async () => {
  if (!process.env.MONGO_URI_TEST) {
    throw new Error("MONGO_URI_TEST is not set in .env");
  }

  await mongoose.connect(process.env.MONGO_URI_TEST);
  if (!mongoose.connection.name.includes("test")) {
    throw new Error("MONGO_URI_TEST does not contains test database");
  }
});

afterEach(async () => {
  const collection = mongoose.connection.collection;
  for (const name in collection) {
    await collection[name].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});
