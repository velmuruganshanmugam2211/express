import { Router } from "express";
import { getparamsID, getUserIndexByID } from "../utils/middleware.mjs";
import { users } from "../utils/constants.mjs";
import { createUserValidationSchema } from "../utils/validationSchemas.mjs";
import { validationResult, matchedData, checkSchema } from "express-validator";
import { User } from "../Mongoose/Schema/user.mjs";
import { hashPassword } from "../utils/helper.mjs";

const router = Router();

router.get("/api/users", (req, res) => {
  console.log(req.signedCookies);
  if (req.signedCookies.User && req.signedCookies.User === "Admin") {
    const {
      query: { filter, value },
    } = req;

    if (filter && value) {
      res.send(
        users.filter((user) => user[filter].toLowerCase().includes(value)),
      );
    } else {
      return res.send(users);
    }
  } else {
    return res.send(
      "you are not a valied Person / Not a valied Cookies please check it",
    );
  }

  console.log(filter, value);
});

router.get("/api/users/:id", getparamsID, (req, res) => {
  const id = req.id;
  const user = users.find((user) => user.id === id);
  if (user) {
    return res.send(user);
  }
  return res.status(404).send({ message: "User Not Found" });
});

router.post(
  "/api/users",
  checkSchema(createUserValidationSchema),
  async (req, res) => {
    // console.log(req["express-validator#contexts"]);
    const result = validationResult(req);
    // console.log (result)

    if (!result.isEmpty()) {
      return res.status(400).send({ error: result.array() });
    }

    const body = matchedData(req);
    body.password = hashPassword(body.password);
    const newUser = new User(body);

    try {
      const SavedUser = await newUser.save();
      // const newUser = { id: users[users.length - 1].id + 1, ...body };
      // users.push(newUser);
      return res.status(201).send(SavedUser);
    } catch (err) {
      console.log(err);
      return res.status(400).send({ msg: "Invalied user not Saved" });
    }
  },
);

router.put("/api/users/:id", getUserIndexByID, (req, res) => {
  const userIndex = req.userIndex;
  const { body } = req;
  const { id } = req.params;
  users[userIndex] = { id: Number(id), ...body };
  return res.status(200).send({ msg: "user Updated" });
});

router.patch("/api/users/:id", getUserIndexByID, (req, res) => {
  const userIndex = req.userIndex;
  const { body } = req;
  users[userIndex] = { ...users[userIndex], ...body };
  return res.status(200).send({ msg: "OK" });
  // console.log(req)
});

router.delete("/api/users/:id", getUserIndexByID, (req, res) => {
  const userIndex = req.userIndex;
  users.splice(userIndex, 1);
  return res.status(400).send({ msg: "Delete Sucessfully" });
});

export default router;
