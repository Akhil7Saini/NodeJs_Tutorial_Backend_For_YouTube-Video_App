import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
    try {
        const connectionIntegration = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);

        console.log(`\nMongoDB connected! DB host: ${connectionIntegration.connection.host}`)
    }
    catch(error){
        console.log("MongoDM Connection Error ", error); // if error, show the error
        process.exit(1) // exit the process, so no furtuhr process happen
    }
}

export default connectDB;