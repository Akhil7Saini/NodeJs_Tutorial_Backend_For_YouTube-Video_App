/*
  id string pk 
  watchHistory ObjectId videos 
  username string 
  email string 
  avatar string 
  coverImage string 
  password string 
  refreshToken string
  createdAt Date 
  updatedAt Date
*/

import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema  = new Schema({
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true, 
            index: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowecase: true,
            trim: true, 
        },
        fullName: {
            type: String,
            required: true,
            trim: true, 
            index: true
        },
        avatar: {
            type: String, // cloudinary url
            required: true,
        },
        coverImage: {
            type: String, // cloudinary url
        },
        watchHistory: [
            {
                type: Schema.Types.ObjectId,
                ref: "Video"
            }
        ],
        password: {
            type: String,
            required: [true, 'Password is required']
        },
        refreshToken: {
            type: String
        }

    },
    {
        timestamps: true
    } 
)

// Encrypting the password
userSchema.pre("save", async function(next){ // don't use arrow function
    if(!this.isModified("password")) return next(); // if we nae not modifyinng the password then move to next 

    this.password = bcrypt.hash(this.password, 10);

    next()
}) 

// checking if entered password is correct 
userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password, this.password);
}

// generating access token
userSchema.methods.generateAccessToken = function(){
    // short lived token
    return jwt.sign({
        _id: this._id,
        email: this.email,
        username: this.username
    },
    process.env.ACCESS_TOKEN_SECRET,
    {expiresIn: process.env.ACCESS_TOKEN_EXPIRY}
);   
}

// generating refresh token
userSchema.methods.generateRefershToken = function(){
    // long lived token
    return jwt.sign({
        _id: this._id
    },
    process.env.REFRESH_TOKEN_SECRET,
    {expiresIn: process.env.REFRESH_TOKEN_EXPIRY}
);   
}

export const User = mongoose.model("User", userSchema)