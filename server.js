
const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB")
.then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
})
.catch((err) => {
    console.log("MongoDB Connection Error:", err.message);
});

// Product Schema
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    }
});

// Product Model
const Product = mongoose.model("Product", productSchema);


// 1. CREATE - POST
app.post("/products", async (req, res) => {
    try {
        const product = new Product(req.body);
        const savedProduct = await product.save();

        res.status(201).json({
            message: "Product added successfully",
            data: savedProduct
        });
    }
    catch (err) {
        res.status(400).json({
            message: "Error adding product",
            error: err.message
        });
    }
});


// 2. READ - GET ALL PRODUCTS
app.get("/products", async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            message: "Products fetched successfully",
            data: products
        });
    }
    catch (err) {
        res.status(500).json({
            message: "Error fetching products",
            error: err.message
        });
    }
});


// 3. UPDATE - PUT
app.put("/products/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated successfully",
            data: updatedProduct
        });
    }
    catch (err) {
        res.status(400).json({
            message: "Error updating product",
            error: err.message
        });
    }
});


// 4. DELETE
app.delete("/products/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const deletedProduct = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully",
            data: deletedProduct
        });
    }
    catch (err) {
        res.status(500).json({
            message: "Error deleting product",
            error: err.message
        });
    }
});
