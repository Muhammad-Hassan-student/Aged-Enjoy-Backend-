import express from "express"
import CartController from "../controller/CartController.js";
import { verifyUser } from "../middleware/verifyUser.middleware.js";

const router = express.Router();

// router.post("/addToCart",verifyUser,CartController.addToCart)
// router.post("/decToCartWithBid",verifyUser,CartController.decToCartWithBid)
// router.post("/remove-from-cart",verifyUser,CartController.removeFromCart)
// router.get("/get-cart/:userId",verifyUser, CartController.getCart);



// export default router; 



// 1. ADD: Add a new item to the cart or increment an existing item's quantity (POST for creation/initial addition)
// Note: This route will handle both standard products and potentially the initial 'addToCartWithBid'.
router.post("/add-to-cart", verifyUser, CartController.addToCart);
// If you want a dedicated route for the auction logic:
// router.post("/add-bid-to-cart", verifyUser, CartController.addToCartWithBid);


// 2. UPDATE: Update the quantity (increment or decrement).
// Using PUT is more RESTful for modifying an existing cart resource.
// This route should map to the refined 'updateCartQuantity' function.
router.put("/update-quantity", verifyUser, CartController.updateCartQuantity);


// 3. REMOVE: Remove a specific product entirely.
// Using DELETE is the standard RESTful method for resource removal.
// Using a path parameter for the productId is cleaner than a body payload for DELETE.
router.delete("/remove-from-cart/:productId", verifyUser, CartController.removeFromCart);


// 4. GET: Retrieve the entire cart content for a user.
// The userId should be inferred from the `verifyUser` middleware token payload,
// but keeping the param is okay if your middleware doesn't extract it.
router.get("/get-cart/:userId", verifyUser, CartController.getCart);


export default router;



