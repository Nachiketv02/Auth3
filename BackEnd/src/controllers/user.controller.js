const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

const generateTokens = async (userId) => {
    try{
        const user = await userModel.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;

        await user.save({validateBeforeSave : false});

        return {accessToken, refreshToken}; 
    } catch(error){
        console.log("error while generating token", error);
    }
}

module.exports.createUser = async (req, res) => {
    try{
        const {fullname, email, phone, password} = req.body;    
        if(!fullname?.firstname || !fullname?.lastname || !email || !phone || !password){
            return res.status(404).json({message : "All fields are required"});
        }

        const existingUser = await userModel.findOne({$or : [{email}, {phone}]});
        if(existingUser){
            return res.status(409).json({message: "User alredy exists with email or phone"});
        }

        const hashPassword = await userModel.hashPassword(password);

        const newUser = await userModel.create({
            fullname : {
                firstname : fullname.firstname,
                lastname : fullname.lastname,
            },
            email,
            phone,
            password : hashPassword
        });

        const {accessToken, refreshToken} = await generateTokens(newUser._id);

        const options = {
            httpOnly : true,
            secure : true
        }

        return res
        .status(201)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json({message : "User create successfully!!", newUser});

    } catch(error){
        console.log("Error while createUser", error);
        return res.status(500).json({message : "Internal server error"});
    }
}

module.exports.login = async (req, res) => {
    try{
        const {email, phone, password} = req.body;
        if((!email && !phone) || !password){
            return res.status(404).json({message : "All fields are required"});
        }

        const user = await userModel.findOne({$or : [{email},{phone}]});
        if(!user){
            return res.status(404).json({message : "User not found!!"});
        } 

        const comparePassword = await user.comparePassword(password);

        if(!comparePassword){
            return res.status(401).json({message : "Invalid credentials!!"});
        }

        const {accessToken, refreshToken} = await generateTokens(user._id);

        const options = {
            httpOnly : true,
            secure : true
        }

        return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json({message : "User login successfully!!", user});

    } catch(error){
        console.log("Error while login", error);
        return res.status(500).json({message : "Internal server error"});
    }
}

module.exports.profile = async (req, res) => {
    try{
        const user = await userModel.findById(req.user._id).select("-password -refreshToken").lean();

        return res.status(200).json({user});
    } catch(error){
        console.log("Error while profile", error);
        return res.status(500).json({message : "Internal server error"});
    }
}

module.exports.logout = async(req, res) => {
    try{
        const user = req.user;
        user. refreshToken = null;
        await user.save({validateBeforeSave: false});

        const options = {
            httpOnly : true,
            secure : true
        }

        return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json({message : "User logout successfully!!"});
    } catch(error){
        console.log("Error while logout", error);
        return res.status(500).json({message : "Internal server error"});
    }
}

module.exports.refreshToken = async (req, res) => {
    try{

        const refreshTokenn = req.cookies?.refreshToken;
        if(!refreshTokenn){
            return res.status(401).json({message : "unauthorized!!"});
        }

        const decode = jwt.verify(refreshTokenn, process.env.REFRESH_TOKEN);

        const user = await userModel.findById(decode._id);
        if(!user){
            return res.status(404).json({message : "User not found!!"});
        }

        if(user.refreshToken !== refreshTokenn){
            return res.status(401).json({message : "unauthorized!!"});
        }

        const {accessToken, refreshToken} = await generateTokens(user._id);
        const options = {
            httpOnly : true,
            secure : true
        }

        return res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json({message : "User refresh token successfully!!"});

    } catch(error){
        console.log("Error while refreshToken", error);
        return res.status(500).json({message : "Internal server error"});
    }
}