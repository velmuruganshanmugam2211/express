import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
    product_name:{
        type : String,
        require: true,
    },
    price:{
        type : Number,
        require: true,
    }
});

export const Product = mongoose.model("Product",ProductSchema);