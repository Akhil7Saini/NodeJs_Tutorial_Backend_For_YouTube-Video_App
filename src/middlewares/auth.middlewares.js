import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

/**
 * Middleware: verifyJWT
 * ----------------------
 * Purpose:
 *   Protect routes by validating the Access Token.
 *
 * What it does:
 *   1. Extracts token from cookies, request body, or Authorization header.
 *   2. Verifies token signature + expiration using ACCESS_TOKEN_SECRET.
 *   3. Fetches the corresponding user from the database.
 *   4. Attaches user info to req.user so controllers can access it.
 *   5. If anything fails → throws 401 Unauthorized.
 */
export const verifyJWT = asyncHandler(async (req, res, next) => {
    
    // STEP 1: Extract access token from multiple possible locations.
    // Priority: Cookie → Body → Authorization header.
    const token =
        req.cookies?.accessToken ||
        req.body?.accessToken ||
        req.header("Authorization")?.replace("Bearer ", "");

    // If no token is provided → block access.
    if (!token) {
        throw new ApiError(401, "Unauthorized request — Token missing");
    }

    try {
        // STEP 2: Verify token validity.
        // - Confirms it's not expired.
        // - Confirms it is signed by our backend.
        // - Returns payload (e.g., { _id: "..." })
        const decodedToken = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET
        );

        // STEP 3: Fetch the user using decoded token's ID.
        // Excluding sensitive fields like password + refreshToken.
        const user = await User.findById(decodedToken?._id).select(
            "-password -refreshToken"
        );

        // If token is valid but user is deleted/not found → deny access.
        if (!user) {
            throw new ApiError(401, "Unauthorized — User not found");
        }

        // STEP 4: Attach user data to request object.
        // This allows controllers to use req.user without decoding again.
        req.user = user;

        // STEP 5: Move to next middleware/controller.
        next();

    } catch (error) {
        // If JWT verification fails (tampered, expired, invalid)
        throw new ApiError(401, error?.message || "Invalid access token");
    }
});
