const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

module.exports.authmiddleware = async (req, res, next) => {
    try{
        const token = req.cookies.accessToken;
        if(!token){
            return res.status(401).json({message : "unauthorized!!"});
        }

        const decodeToken = jwt.verify(token, process.env.ACCESS_TOKEN);

        const user = await userModel.findOne({_id : decodeToken._id});
        if(!user){
            return res.status(404).json({message : "User not found!!"});
        }

        req.user = user;
        next();
    } catch(error){
        console.log("Error while authmiddleware", error);
        return res.status(500).json({message : "Internal server error"});
    }
}