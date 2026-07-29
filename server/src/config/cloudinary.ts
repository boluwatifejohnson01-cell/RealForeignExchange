import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUDNAME,
  api_key: process.env.CLOUDINARY_APIKEY,
  api_secret: process.env.CLOUDINARY_APISECRET,
});

export const uploadImage = async (
  imagePath: string,
  folder: string = "ForeignExchange",
) => {
  try {
    const result = await cloudinary.uploader.upload(imagePath, {
      folder,
      resource_type: "image",
    });
    return result;
  } catch (error) {
    console.error("Cloudinary Upload Error", error);
    throw error;
  }
};

export const deleteImage = async (publicId: string) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error("Cloudinary delete failed", error);
    throw error;
  }
};

export default cloudinary;
