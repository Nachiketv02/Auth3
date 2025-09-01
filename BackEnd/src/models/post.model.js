const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
    title : {
        type : String,
        required : true
    },
    description : {
        type : String,
        required : true
    },
    postType : {
        type : [String],
        required : true,
        enum : ["image", "video", "text", "audio"],
    },
    image : {
        type : String,
        required : true
    },
    imageId : {
        type : String,
        required : true
    },
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "user"
    }
}, {
    timestamps : true
});

const postModel = mongoose.model("post", postSchema);

module.exports = postModel;