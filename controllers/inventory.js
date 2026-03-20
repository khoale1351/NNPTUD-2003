const Inventory = require('../models/Inventory');
const Product = require('../models/Product');

// 1. Mỗi khi tạo product thì tạo 1 inventory tương ứng
exports.createProductAndInventory = async (req, res) => {
    try {
        const { name, price, initialStock = 0 } = req.body;
        
        // Tạo Product
        const newProduct = await Product.create({ name, price });
        
        // Tạo Inventory tương ứng
        const newInventory = await Inventory.create({
            product: newProduct._id,
            stock: initialStock
        });

        res.status(201).json({ product: newProduct, inventory: newInventory });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. Get all inventory (có join với product)
exports.getAllInventories = async (req, res) => {
    try {
        const inventories = await Inventory.find().populate('product');
        res.status(200).json(inventories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Get inventory by ID (có join với product)
exports.getInventoryById = async (req, res) => {
    try {
        const inventory = await Inventory.findById(req.params.id).populate('product');
        if (!inventory) return res.status(404).json({ message: 'Không tìm thấy Inventory' });
        res.status(200).json(inventory);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. Add stock: Tăng stock
exports.addStock = async (req, res) => {
    try {
        const { product, quantity } = req.body;
        const inventory = await Inventory.findOneAndUpdate(
            { product },
            { $inc: { stock: quantity } }, // Tăng stock
            { new: true, runValidators: true }
        );
        res.status(200).json(inventory);
    } catch (error) {
        res.status(400).json({ error: 'Không thể tăng stock (Kiểm tra lại product ID)' });
    }
};

// 5. Remove stock: Giảm stock
exports.removeStock = async (req, res) => {
    try {
        const { product, quantity } = req.body;
        const inventory = await Inventory.findOneAndUpdate(
            { product },
            { $inc: { stock: -quantity } }, // Giảm stock
            { new: true, runValidators: true } // runValidators đảm bảo stock không rớt xuống dưới 0
        );
        res.status(200).json(inventory);
    } catch (error) {
        res.status(400).json({ error: 'Số lượng stock không đủ để trừ hoặc lỗi hệ thống' });
    }
};

// 6. Reservation: Giảm stock, tăng reserved
exports.reservation = async (req, res) => {
    try {
        const { product, quantity } = req.body;
        const inventory = await Inventory.findOneAndUpdate(
            { product },
            { $inc: { stock: -quantity, reserved: quantity } },
            { new: true, runValidators: true }
        );
        res.status(200).json(inventory);
    } catch (error) {
        res.status(400).json({ error: 'Stock không đủ để đặt trước' });
    }
};

// 7. Sold: Giảm reserved, tăng soldCount
exports.sold = async (req, res) => {
    try {
        const { product, quantity } = req.body;
        const inventory = await Inventory.findOneAndUpdate(
            { product },
            { $inc: { reserved: -quantity, soldCount: quantity } },
            { new: true, runValidators: true }
        );
        res.status(200).json(inventory);
    } catch (error) {
        res.status(400).json({ error: 'Hàng đặt trước không đủ để xuất bán' });
    }
};