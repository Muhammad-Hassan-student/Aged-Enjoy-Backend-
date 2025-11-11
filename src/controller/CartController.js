// import User from "../model/user.model.js"
// import Product from "../model/product.model.js";
// import { errorHandler } from "../utils/errorHandler.js";
// import Bid from "../model/bid.model.js";


// const addToCart = async (req, res, next) => {
//   try {
//     const { userId, productId } = req.body;

//     if (!userId || !productId) {
//       return next(errorHandler(400, "Missing required fields"));
//     }

//     const user = await User.findById(userId);
//     if (!user) return next(errorHandler(404, "User not found"));

//     const product = await Product.findById(productId);
//     if (!product) return next(errorHandler(404, "Product not found"));

//     if (!user.cartData) user.cartData = {};

//     if (user.cartData[productId]) {
//       user.cartData[productId].quantity += 1;
//     } else {
//       user.cartData[productId] = {
//         title: product.title,
//         image: product.image[0],
//         amount: product.price || 0, // fallback if needed
//         quantity: 1,
//       };
//     }

//     user.markModified("cartData");
//     await user.save();

//     res.status(200).json({
//       success: true,
//       message: "Product added to cart",
//       cart: user.cartData,
//     });
//   } catch (error) {
//     console.error("Error in addToCartWithBid:", error);
//     next(errorHandler(500, "Internal Server Error"));
//   }
// };



// //!SECTION - DECREMENT ONLICK  WITHout TOP BID
// const decToCartWithBid = async (req, res, next) => {
//   try {
//     const { userId, productId } = req.body;

//     if (!userId || !productId) {
//       return next(errorHandler(400, "Missing required fields"));
//     }

//     const user = await User.findById(userId);
//     if (!user) return next(errorHandler(404, "User not found"));

//     const product = await Product.findById(productId);
//     if (!product) return next(errorHandler(404, "Product not found"));


//     if (!user.cartData) user.cartData = {};

//     if (user.cartData[productId]) {
//       user.cartData[productId].quantity = (user.cartData[productId].quantity || 1) - 1;
//     } else {
//       user.cartData[productId] = {
//         amount: product.amount,
//         quantity: 1
//       };
//     }

//     // ✅ Force Mongoose to track cartData changes
//     user.markModified("cartData");

//     await user.save();

//     res.status(200).json({
//       success: true,
//       message: "Product added to cart",
//       cart: user.cartData,
//     });

//   } catch (error) {
//     console.error("Error in addToCartWithBid:", error);
//     next(errorHandler(500, "Internal Server Error"));
//   }
// };

// const removeFromCart = async (req, res, next) => {
//   try {
//     const { userId, productId } = req.body;

//     if (!userId || !productId) {
//       return next(errorHandler(400, "Missing required fields"));
//     }

//     const user = await User.findById(userId);
//     if (!user) return next(errorHandler(404, "User not found"));

//     // Check if product is in cart
//     if (!user.cartData || !user.cartData[productId]) {
//       return next(errorHandler(400, "Product not found in cart"));
//     }

//     // Delete from cart
//     delete user.cartData[productId];

//     // Let mongoose know that nested field has changed
//     user.markModified("cartData");

//     await user.save();

//     res.status(200).json({
//       success: true,
//       message: "Product removed from cart",
//       cart: user.cartData,
//     });

//   } catch (error) {
//     console.error("Error in removeFromCart:", error);
//     next(errorHandler(500, "Internal Server Error"));
//   }
// };



// const getCart = async (req, res, next) => {
//   try {
//     const { userId } = req.params;

//     if (!userId) {
//       return next(errorHandler(400, "User ID is required"));
//     }

//     const user = await User.findById(userId);
//     if (!user) return next(errorHandler(404, "User not found"));

//     res.status(200).json({
//       success: true,
//       cart: user.cartData || {},
//     });

//   } catch (error) {
//     console.error("Error in getCart:", error);
//     next(errorHandler(500, "Internal Server Error"));
//   }
// };



// export default {
//     addToCart,
//     removeFromCart,
//     getCart,
//     decToCartWithBid
// }
import User from "../model/user.model.js"
import Product from "../model/product.model.js";
import { errorHandler } from "../utils/errorHandler.js";
import Bid from "../model/bid.model.js";

// Helper function to update/add an item to the cart
const updateCartItem = (cartData, productId, productDetails, quantity = 1) => {
    if (!cartData[productId]) {
        // Add new item
        cartData[productId] = {
            ...productDetails,
            quantity: quantity,
        };
    } else {
        // Increment quantity for existing item
        cartData[productId].quantity += quantity;
    }
};

/**
 * @desc Adds a standard product (non-bid) to the user's cart.
 * If the product is already in the cart, it increments the quantity by 1.
 * @route POST /api/cart/add
 * @access Private
 */
const addToCart = async (req, res, next) => {
  try {
    const { userId, productId } = req.body;
    const quantity = 1;

    if (!userId || !productId) {
      return next(errorHandler(400, "Missing required fields: userId and productId"));
    }

    const [user, product] = await Promise.all([
      User.findById(userId),
      Product.findById(productId)
    ]);

    if (!user) return next(errorHandler(404, "User not found"));
    if (!product) return next(errorHandler(404, "Product not found"));

    if (!user.cartData) user.cartData = {};

    const currentQuantityInCart = user.cartData[productId]?.quantity || 0;
    if (product.stockQuantity < (currentQuantityInCart + quantity)) {
      return next(errorHandler(400, "Insufficient stock. Cannot add more units."));
    }

    const productDetails = {
      title: product.title,
      image: product.image?.[0] || 'default-image.jpg',
      price: product.price || 0,
    };

    if (user.cartData[productId]) {
      user.cartData[productId].quantity += quantity;
    } else {
      user.cartData[productId] = { ...productDetails, quantity };
    }

    user.markModified("cartData");
    await user.save();

    // ✅ Add this section
    const formattedCart = Object.keys(user.cartData).map(pid => ({
      _id: pid,
      ...user.cartData[pid],
    }));

    res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart: formattedCart, // Return array instead of object
    });

  } catch (error) {
    console.error("Error in addToCart:", error);
    next(errorHandler(500, "Internal Server Error during cart update"));
  }
};


/**
 * @desc Adds a Bidding product to the user's cart (only for the highest bidder).
 * The price used is the winning bid amount.
 * @route POST /api/cart/add-bid
 * @access Private (Restricted to highest bidder)
 */
const addToCartWithBid = async (req, res, next) => {
    try {
        const { userId, productId } = req.body;
        const quantity = 1; // Auction products are usually bought one at a time

        if (!userId || !productId) {
            return next(errorHandler(400, "Missing required fields: userId and productId"));
        }

        const [user, product] = await Promise.all([
            User.findById(userId),
            Product.findById(productId),
        ]);

        if (!user) return next(errorHandler(404, "User not found"));
        if (!product) return next(errorHandler(404, "Product not found"));
        
        // 1. Find the highest bid
        const topBid = await Bid.findOne({ product: productId }).sort({ amount: -1 });

        // 2. Crucial check: Ensure the user is the highest bidder and a bid exists
        if (!topBid || String(topBid.bidder) !== userId) {
            return next(errorHandler(403, "Only the highest bidder can add this auction product to cart."));
        }

        // Initialize cartData if it doesn't exist
        if (!user.cartData) user.cartData = {};
        
        // 3. Prevent adding duplicate or incrementing quantity (typically, an auction product is a 1-time purchase)
        if (user.cartData[productId]) {
            return next(errorHandler(400, "This winning bid product is already in your cart."));
        }

        // 4. Check product stock (even auction items might have limited stock)
        if (product.stockQuantity < quantity) {
             return next(errorHandler(400, "The auction product is out of stock."));
        }

        // 5. Add product with the winning bid amount to cart
        user.cartData[productId] = {
            title: product.title,
            image: product.image?.[0] || 'default-image.jpg',
            price: topBid.amount, // Use the winning bid amount as the price
            quantity: quantity,
            type: 'bid', // Useful flag for checkout/order logic
        };

        // Force Mongoose to track changes
        user.markModified("cartData");
        await user.save();

        res.status(200).json({
            success: true,
            message: "Winning bid product added to cart",
            cart: user.cartData,
        });

    } catch (error) {
        console.error("Error in addToCartWithBid:", error);
        next(errorHandler(500, "Internal Server Error during bid cart update"));
    }
};


// The rest of your functions (decToCartWithBid, removeFromCart, getCart) are mostly fine, 
// but I've renamed decToCartWithBid to a more generic updateCartQuantity.

/**
 * @desc Decrements a product's quantity in the cart. If quantity hits 0, the item is removed.
 * NOTE: For bid products, this logic might need refinement if they are strictly 1-quantity only.
 * @route POST /api/cart/decrement
 * @access Private
 */
const updateCartQuantity = async (req, res, next) => {
    try {
        const { userId, productId, type } = req.body;
        const change = -1; // For decrement

        if (!userId || !productId) {
            return next(errorHandler(400, "Missing required fields: userId and productId"));
        }

        const user = await User.findById(userId);
        if (!user) return next(errorHandler(404, "User not found"));

        if (!user.cartData || !user.cartData[productId]) {
            return next(errorHandler(400, "Product not found in cart"));
        }

        // Handle bid product constraint (if applicable)
        if (user.cartData[productId].type === 'bid' && user.cartData[productId].quantity === 1) {
            return next(errorHandler(400, "Cannot decrement auction item quantity below 1. Please use removeFromCart to remove it."));
        }

        const newQuantity = (user.cartData[productId].quantity || 0) + change;

        if (newQuantity <= 0) {
            // Remove the item entirely if quantity drops to 0 or below
            delete user.cartData[productId];
            
            // Set success message for removal
            res.locals.message = "Product removed from cart";
        } else {
            // Update the quantity
            user.cartData[productId].quantity = newQuantity;
            
            // Set success message for update
            res.locals.message = "Product quantity updated in cart";
        }

        user.markModified("cartData");
        await user.save();

        res.status(200).json({
            success: true,
            message: res.locals.message,
            cart: user.cartData,
        });

    } catch (error) {
        console.error("Error in updateCartQuantity:", error);
        next(errorHandler(500, "Internal Server Error"));
    }
};


const removeFromCart = async (req, res, next) => {
    try {
        const { userId, productId } = req.body;

        if (!userId || !productId) {
            return next(errorHandler(400, "Missing required fields"));
        }

        const user = await User.findById(userId);
        if (!user) return next(errorHandler(404, "User not found"));

        // Check if cart exists and product is in cart
        if (!user.cartData || !user.cartData[productId]) {
            return next(errorHandler(400, "Product not found in cart"));
        }

        // Delete from cart
        delete user.cartData[productId];

        // Let mongoose know that nested field has changed
        user.markModified("cartData");

        await user.save();

        res.status(200).json({
            success: true,
            message: "Product removed from cart",
            cart: user.cartData,
        });

    } catch (error) {
        console.error("Error in removeFromCart:", error);
        next(errorHandler(500, "Internal Server Error"));
    }
};



const getCart = async (req, res, next) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return next(errorHandler(400, "User ID is required"));
        }

        const user = await User.findById(userId);
        if (!user) return next(errorHandler(404, "User not found"));

        res.status(200).json({
            success: true,
            cart: user.cartData || {},
        });

    } catch (error) {
        console.error("Error in getCart:", error);
        next(errorHandler(500, "Internal Server Error"));
    }
};

// Export the functions
export default {
    addToCart,
    addToCartWithBid, // New function for auction products
    updateCartQuantity, // Renamed and consolidated decToCartWithBid
    removeFromCart,
    getCart,
}
