const fs = require('node:fs/promises');
const path = require('node:path');
const cloudinary = require('../../config/cloudinary.js');
const { readJSONFile, saveJSONFile } = require('../../helpers/fileManager.js');

const getAllProducts = async (req, res) => {
    try {
        const productos = await readJSONFile(path.join(__dirname, '../../models/products.models.json'));
        res.json(productos);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ ok: false, message: 'No se pudieron obtener los productos.' });
    }
};

const createProduct = async (req, res) => {
    const { nombre, precio, disponible = true } = req.body;
    const imagen = req.files?.imagen;
    let tempFilePath = null;

    try {
        if (!imagen) {
            return res.status(400).json({ ok: false, message: 'Debes enviar una imagen.' });
        }

        tempFilePath = imagen.tempFilePath;

        const result = await cloudinary.uploader.upload(tempFilePath, {
            folder: 'mi-tiendita/productos',
            resource_type: 'image'
        });

        const productos = await readJSONFile(path.join(__dirname, '../../models/products.models.json'));

        productos.push({
            nombre,
            precio: Number(precio),
            disponible,
            imagen: result.secure_url
        });

        await saveJSONFile(path.join(__dirname, '../../models/products.models.json'), productos);

        res.status(201).json({ ok: true, imageUrl: result.secure_url });
    } catch (error) {
        console.error('Error al crear producto:', error);
        res.status(500).json({ ok: false, message: 'No se pudo crear el producto.' });
    } finally {
        if (tempFilePath) {
            try {
                await fs.unlink(tempFilePath);
            } catch (cleanupError) {
                console.error('No se pudo limpiar el archivo temporal:', cleanupError);
            }
        }
    }
};

module.exports = {
    getAllProducts,
    createProduct
};