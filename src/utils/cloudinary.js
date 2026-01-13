import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

//configure cloudnary 
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUNDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_SECRET
});


const uploadOnCloudinary = async(localFilePath) => {
    try{
        if(!localFilePath) return null;
        const response = await cloudinary.uploader.upload(
            localFilePath,{
                resource_type: "auto"
            }
        )
        console.log("File uploaded on Cloudinary. File src: " + response.url);

        // once the file is uploaded, we would like to delete it from our server/local disk
        fs.unlinkSync(localFilePath);
        return response;
    }
    catch(err){
        fs.unlinkSync(localFilePath);
        return null;
    }
}

const deleteFromCloudinary = async(publicId) => {
    try {
       const result = await cloudinary.uploader.destroy(publicId);
       console.log("Deleted from cloudinary. Public ID", publicId);
    } catch (error) {
        console.log("Error deleting from cloudinary ", error);
    }
}

export {uploadOnCloudinary, deleteFromCloudinary};