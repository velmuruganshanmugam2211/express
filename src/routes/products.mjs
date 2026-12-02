import { Router } from "express";
import { products } from "../utils/constants.mjs";
import { getparamsID, getProductsIndexByID } from "../utils/middleware.mjs";
import {Product} from "../Mongoose/Schema/product.mjs"
import { checkSchema } from "express-validator";

const router = Router();

// router.get("/api/products", (req, res) => {
//   res.status(200).send(products);
// });

router.get("/api/products", (req, res) => {
  req.session.visited = true ;
  console.log(req.session.id);
  const {
    query: { filter, value },
  } = req;

  if (filter && value) {
    return res.send(
      products.filter((product) =>
        product[filter].toLowerCase().includes(value),
      ),
    );
  } else {
    res.send(products);
  }
});

router.get("/api/products", (req, res) => {
  const { filter, value } = req.query;

  if (filter && value) {
    const filteredProducts = products.filter((product) =>
      product[filter]?.toString().toLowerCase().includes(value.toLowerCase()),
    );

    return res.status(200).send(filteredProducts);
  }

  return res.status(200).send(products);
});

router.get("/api/products/:id", getparamsID, (req, res) => {
  const id = req.id;
  const product = products.find((product) => product.id === id);
  if (product) {
    return res.send(product);
  }
  return res.send({ message: "product Not Found" });
});

// router.post("/api/products",
//   async (req, res) => {
//   // const body = req.body;
//   if (!body) {
//     return res.status(400).send({ msg: "Not Created" });
//   }
//  const body = matchedData(req);
//      const newProduct = new Product(body);
//      try {
//       const SavedProduct = await newProduct.save();
//       return res.status(201).send(SavedProduct);
//      }
//      catch(err){
//       console.log(err);
//       return res.ststud(400).send({msg: "Invalied Products are not saved"})
//      }
//   // const newUser = { id: products[products.length - 1].id + 1, ...body };
//   // products.push(newUser);
//   return res.status(201).send(newUser);
// });

router.post("/api/products", async (req, res) => {
    try {
        const body = req.body;

        // console.log(body);

        const product = await Product.create(body);

        res.status(201).json({
            message: "Product created successfully",
            data: product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

router.put("/api/products/:id", getProductsIndexByID, (req, res) => {
  const productIndex = req.productIndex;
  const { body } = req;
  const { id } = req.params;
  products[productIndex] = { id: Number(id), ...body };
  return res.status(200).send({ msg: "Product Updated" });
});

router.patch("/api/products/:id", getProductsIndexByID, (req, res) => {
  const productIndex = req.productIndex;
  const { body } = req;
  products[productIndex] = { ...products[productIndex], ...body };
  return res.status(200).send({ msg: "OK" });
  // console.log(req)
});

router.delete("/api/products/:id", getProductsIndexByID, (req, res) => {
  const productIndex = req.productIndex;
  products.splice(productIndex, 1);
  return res.status(400).send({ msg: "Delete Sucessfully" });
});

export default router;
