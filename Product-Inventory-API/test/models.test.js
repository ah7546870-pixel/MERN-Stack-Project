import assert from "node:assert/strict";
import test from "node:test";
import Product from "../src/models/Product.js";
import User from "../src/models/User.js";

test("Product requires a name and rejects negative prices", () => {
  const missingName = new Product({ price: 4 });
  assert.equal(missingName.validateSync().errors.name.kind, "required");

  const negativePrice = new Product({ name: "Pen", price: -1 });
  assert.equal(negativePrice.validateSync().errors.price.kind, "min");
});

test("Product restricts availability values and requires numeric stock", () => {
  const invalidAvailability = new Product({
    name: "Pen",
    availability: "Unavailable"
  });
  assert.equal(invalidAvailability.validateSync().errors.availability.kind, "enum");

  const invalidStock = new Product({ name: "Pen", stock: "not-a-number" });
  assert.equal(invalidStock.validateSync().errors.stock.name, "CastError");
});

test("User requires name and email and restricts roles", () => {
  const missingFields = new User({ role: "Admin" });
  const errors = missingFields.validateSync().errors;
  assert.equal(errors.name.kind, "required");
  assert.equal(errors.email.kind, "required");

  const invalidRole = new User({
    name: "Ada",
    email: "ada@example.com",
    role: "Owner"
  });
  assert.equal(invalidRole.validateSync().errors.role.kind, "enum");
});

test("User defaults createdAt and normalizes email", () => {
  const user = new User({ name: "Ada", email: " ADA@EXAMPLE.COM " });
  assert.equal(user.email, "ada@example.com");
  assert.equal(user.role, "Member");
  assert.ok(user.createdAt instanceof Date);
});
