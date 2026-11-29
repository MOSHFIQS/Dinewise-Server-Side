import dotenv from "dotenv";
import status from "http-status";
import AppError from "../errorHelpers/AppError";

dotenv.config();

interface EnvConfig {
     NODE_ENV: string;
     PORT: string;
     DATABASE_URL: string;
     JWT_SECRET: string;
     FRONTEND_URL: string;
     BACKEND_URL: string;
     ADMIN_EMAIL: string;
     ADMIN_PASSWORD: string;
     CLOUDINARY: {
          CLOUDINARY_CLOUD_NAME: string;
          CLOUDINARY_API_KEY: string;
          CLOUDINARY_API_SECRET: string;
     };
     STRIPE: {
          STRIPE_SECRET_KEY: string;
     };
}

const loadEnvVariables = (): EnvConfig => {
     if (!process.env.NODE_ENV) process.env.NODE_ENV = "development";
     if (!process.env.PORT) process.env.PORT = "5000";

     const requireEnvVariable = [
          "DATABASE_URL",
          "JWT_SECRET",
          "FRONTEND_URL",
          "BACKEND_URL",
          "ADMIN_EMAIL",
          "ADMIN_PASSWORD",
          "CLOUDINARY_CLOUD_NAME",
          "CLOUDINARY_API_KEY",
          "CLOUDINARY_API_SECRET",
          "STRIPE_SECRET_KEY",
     ];

     // If running during postinstall or build (like on Vercel), do not throw errors
     const isInstallOrBuild =
          process.env.npm_lifecycle_event === "postinstall" ||
          process.env.npm_lifecycle_event === "build";

     if (!isInstallOrBuild) {
          requireEnvVariable.forEach((variable) => {
               if (!process.env[variable]) {
                    throw new AppError(
                         status.INTERNAL_SERVER_ERROR,
                         `Environment variable ${variable} is required but not set in .env file.`
                    );
               }
          });
     }

     return {
          NODE_ENV: process.env.NODE_ENV || "development",
          PORT: process.env.PORT || "5000",
          DATABASE_URL: process.env.DATABASE_URL || "",
          JWT_SECRET: process.env.JWT_SECRET || "",
          FRONTEND_URL: process.env.FRONTEND_URL || "",
          BACKEND_URL: process.env.BACKEND_URL || "",
          ADMIN_EMAIL: process.env.ADMIN_EMAIL || "",
          ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "",
          CLOUDINARY: {
               CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
               CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
               CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
          },
          STRIPE: {
               STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
          },
     };
};

export const envVars = loadEnvVariables();
