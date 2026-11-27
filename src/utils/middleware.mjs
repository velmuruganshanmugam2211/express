import { users } from "../utils/constants.mjs";
import { products } from "../utils/constants.mjs";

export const getUserIndexByID = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).send({ mse: "Bad Request,Invalied ID" });
  }
  const userIndex = users.findIndex((user) => user.id === id);
  if (userIndex === -1) {
    return res.status(404).send({ msg: "user not found" });
  }
  req.userIndex = userIndex;
  next();
};

export const getProductsIndexByID = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).send({ mse: "Bad Request,Invalied ID" });
  }
  const productIndex = products.findIndex((user) => user.id === id);
  if (productIndex === -1) {
    return res.status(404).send({ msg: "Products not found" });
  }
  req.productIndex = productIndex;
  next();
};

export const getparamsID = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).send({ msg: "Bad Request,Invalied ID" });
  }
  req.id = id;
  next();
};
