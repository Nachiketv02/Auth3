const postModel = require("../models/post.model");
const {v2 : cloudinary} = require("cloudinary");
const fs = require("fs");
const uploadOnCloud = require("../utils/coludinary");

module.exports.createPost = async (req , res) => {
    try{
        const {title , description, postType} = req.body;
        if(!title || !description || !postType){
            return res.status(404).json({message : "All fields are required"});
        }

        if(!req.file){
            return res.status(404).json({message : "Image is required"});
        }

        const imageUpload = await uploadOnCloud(req.file.path, "Nachiket");
        if(!imageUpload){
            return res.status(400).json("image upload failed!!");
        }

        fs.unlinkSync(req.file.path);

        let types = postType;
        if (typeof postType === "string") {
            types = postType.split(",").map(t => t.trim());
        }

        const newPost = await postModel.create({
            title,
            description,
            postType : types,
            image : imageUpload.secure_url,
            imageId : imageUpload.public_id,
            user : req.user._id
        });

        return res.status(201).json({message : "Post created successfully!!", newPost});

    } catch(error) {
        console.log("Error while createPost", error);
        if(imageUpload && imageUpload.public_id){
            await cloudinary.uploader.destroy(imageUpload.public_id);
        }
        return res.status(500).json({message : "Internal server error"});
    }
}

module.exports.updatePost = async (req, res) => {
    try{
        const {id} = req.params;
        const {title, description, postType} = req.body;

        const post = await postModel.findById(id);
        if(!post){
            return res.status(404).json({message : "Post not found!!"});
        }

        if(post.user?.toString() !== req.user._id.toString()){
            return res.status(401).json({message : "Unauthorized!!"});
        }

        if(req.file){
            const imageUpload = await uploadOnCloud(req.file.path, "Nachiket");
            if(!imageUpload){
                return res.status(400).json("image upload failed!!");
            }
            fs.unlinkSync(req.file.path);

            if(post.imageId){
                await cloudinary.uploader.destroy(post.imageId);
            }

            post.image = imageUpload.secure_url;
            post.imageId = imageUpload.public_id;
        }

        let types = postType;
        if(typeof postType === "string"){
            types = postType.split(",").map(t => t.trim());
        }

        if(title) post.title = title;
        if(description) post.description = description;
        if(types) post.postType = types;

        await post.save();

        return res.status(200).json({message : "Post updated successfully!!", post});

    } catch(error){
        console.log("Error while updatePost", error);
        if(imageUpload && imageUpload.public_id){
            await cloudinary.uploader.destroy(imageUpload.public_id);
        }
        return res.status(500).json({message : "Internal server error"});
    }
} 

module.exports.deletePost = async (req, res) => {
    try{
        const {id} = req.params;
        const post = await postModel.findById(id);
        if(!post){
            return res.status(404).json({message : "Post not found!!"});
        }
        
        if(post.user.toString() !== req.user._id.toString()){
            return res.status(401).json({message : "Unauthorized!!"});
        }

        if(post.imageId){
            await cloudinary.uploader.destroy(post.imageId);
        }

        await post.deleteOne();

        return res.status(200).json({message : "Post deleted successfully!!"});
    } catch(error){
        console.log("Error while deletePost", error);
        return res.status(500).json({message : "Internal server error"});
    }
}

module.exports.allPost = async(req, res) => {
    try{
        const id = req.user._id;
        const post = await postModel.find({user : id}).populate("user");
        if(!post){
            return res.status(404).json({message : "Post not found!!"});
        }
        return res.status(200).json({post});
    } catch(error){
        console.log("Error while allPost", error);
        return res.status(500).json({message : "Internal server error"});
    }
}