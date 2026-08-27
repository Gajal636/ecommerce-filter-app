const Product = require('../models/Product');

// @desc    Get all products with multi-filter, search, sort, and server-side pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      categories,
      category,
      minPrice,
      maxPrice,
      minRating,
      rating,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    // Build dynamic query object
    const query = {};

    // 1. Text Search (Search by name or description)
    if (search && typeof search === 'string' && search.trim() !== '') {
      const sanitizedSearch = search.trim();
      query.$or = [
        { name: { $regex: sanitizedSearch, $options: 'i' } },
        { description: { $regex: sanitizedSearch, $options: 'i' } },
        { brand: { $regex: sanitizedSearch, $options: 'i' } },
      ];
    }

    // 2. Category Filter (Supports multi-select comma-separated or array)
    const rawCategories = categories || category;
    if (rawCategories) {
      let categoryList = [];
      if (Array.isArray(rawCategories)) {
        categoryList = rawCategories;
      } else if (typeof rawCategories === 'string') {
        categoryList = rawCategories.split(',').map((c) => c.trim()).filter(Boolean);
      }

      if (categoryList.length > 0) {
        query.category = { $in: categoryList };
      }
    }

    // 3. Dual-Point Price Range Filter
    const parsedMinPrice = parseFloat(minPrice);
    const parsedMaxPrice = parseFloat(maxPrice);

    if (!isNaN(parsedMinPrice) || !isNaN(parsedMaxPrice)) {
      query.price = {};
      if (!isNaN(parsedMinPrice) && parsedMinPrice >= 0) {
        query.price.$gte = parsedMinPrice;
      }
      if (!isNaN(parsedMaxPrice) && parsedMaxPrice >= 0) {
        query.price.$lte = parsedMaxPrice;
      }
    }

    // 4. Minimum Star Rating Filter
    const activeRating = minRating !== undefined ? minRating : rating;
    const parsedMinRating = parseFloat(activeRating);
    if (!isNaN(parsedMinRating) && parsedMinRating >= 1 && parsedMinRating <= 5) {
      query.rating = { $gte: parsedMinRating };
    }

    // 5. Sorting
    let sortOption = { createdAt: -1 }; // default sorting
    switch (sort) {
      case 'price_asc':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
        sortOption = { price: -1 };
        break;
      case 'rating_desc':
        sortOption = { rating: -1, reviewCount: -1 };
        break;
      case 'name_asc':
        sortOption = { name: 1 };
        break;
      case 'name_desc':
        sortOption = { name: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'default':
      default:
        sortOption = { createdAt: -1, rating: -1 };
        break;
    }

    // 6. Pagination
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNumber - 1) * limitNumber;

    // Execute queries in parallel
    const [totalProducts, products] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNumber)
        .lean(),
    ]);

    const totalPages = Math.ceil(totalProducts / limitNumber) || 1;

    res.status(200).json({
      success: true,
      data: {
        products,
        pagination: {
          page: pageNumber,
          limit: limitNumber,
          totalProducts,
          totalPages,
          hasNextPage: pageNumber < totalPages,
          hasPrevPage: pageNumber > 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error(`Product not found with id: ${req.params.id}`);
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all distinct categories with product count
// @route   GET /api/products/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    const formattedCategories = categories.map((item) => ({
      name: item._id,
      count: item.count,
    }));

    res.status(200).json({
      success: true,
      data: formattedCategories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get global min and max prices across products
// @route   GET /api/products/price-bounds
// @access  Public
const getPriceBounds = async (req, res, next) => {
  try {
    const bounds = await Product.aggregate([
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
        },
      },
    ]);

    const minPrice = bounds.length > 0 ? bounds[0].minPrice : 0;
    const maxPrice = bounds.length > 0 ? bounds[0].maxPrice : 100000;

    res.status(200).json({
      success: true,
      data: {
        minPrice,
        maxPrice,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  getCategories,
  getPriceBounds,
};
