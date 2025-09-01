const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
    fullname : {
        firstname : {
            type : String,
            required : true,
        },
        lastname : {
            type : String,
            required : true,
        }
    },
    email : {
        type : String,
        required : true,
        unique : true
    },
    phone : {
        type : String,
        required : true,
        unique : true
    },
    password : {
        type : String,
        required : true
    },
    refreshToken : {
        type : String
    }
}, {
    timestamps : true
});

userSchema.methods.generateAccessToken = function(){
    return jwt.sign({_id : this._id},process.env.ACCESS_TOKEN,{expiresIn : process.env.ACCESS_TOKEN_EXPIRE_IN});
}

userSchema.methods.generateRefreshToken = function() {
    return jwt.sign({_id : this._id} , process.env.REFRESH_TOKEN , {expiresIn : process.env.REFRESH_TOKEN_EXPIRE_IN});
}

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password, this.password);
}

userSchema.statics.hashPassword = async function(password){
    return await bcrypt.hash(password, 10);
}

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;