import mongoose from "mongoose";

function connectMongoDB() {
  return mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
}

export default connectMongoDB;
