import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { IUser } from "../model/User.js";

export interface AuthenticatedRequest extends Request {
  user?: IUser | null;
}

export const isAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.warn("⚠️ Missing or invalid Authorization header");
      res.status(401).json({
        message: "Please Login - No auth header",
      });
      return;
    }

    const token = authHeader.split(" ")[1];

    if (!token || token === "undefined") {
      console.warn("⚠️ Token is undefined or malformed");
      res.status(401).json({
        message: "Please Login - Invalid token format",
      });
      return;
    }

    const decodeValue = jwt.verify(
      token,
      process.env.JWT_SEC as string
    ) as JwtPayload;

    if (!decodeValue || !decodeValue.user) {
      console.warn("⚠️ JWT payload missing user data");
      res.status(401).json({
        message: "Invalid token - missing user data",
      });
      return;
    }

    req.user = decodeValue.user as IUser;
    next();
  } catch (error: any) {
    console.error("❌ JWT verification error:", error.message);
    res.status(401).json({
      message: "Please Login - JWT error",
      error: error.message,
    });
  }
};
