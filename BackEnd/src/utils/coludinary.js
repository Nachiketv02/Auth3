const {v2 : cloudinary} = require("cloudinary");
const fs = require("fs");

cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadOnCloud = async (localPath) => {
    try{
        if(!localPath) return null;
        const result = await cloudinary.uploader.upload(localPath,{
            resource_type : "auto",
            folder : "Nachiket"
        });
        console.log("image Uploaded!!")
        return result;
    } catch(error){
        console.log(error);
        fs.unlinkSync(localPath);
        return null;
    }
}

module.exports = uploadOnCloud;