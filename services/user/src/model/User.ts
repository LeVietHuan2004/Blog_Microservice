import mongoose, {Document, Schema } from "mongoose";

export interface IUser extends Document {
    name: string;
    email: string;
    image: string;
    instagram: string;
    facebook: string;
    linkedIn: string;
    bio: string;

}

const schema: Schema<IUser> = new Schema({
    name: {
        type: String,
        
    },
    email: {
        type: String,
        
        unique: true,
    },
    image: {
        type: String,
       
    },
    instagram: {
        type: String,
        
    },
    facebook: {
        type: String,
        
    },
    linkedIn: {
        type: String,
       
    },
    bio: {
        type: String,
        
    }
},
    { timestamps: true }
);

const User = mongoose.model<IUser>("User", schema);

export default User;
