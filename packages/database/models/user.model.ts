import { InferSchemaType, Schema ,Model, model} from "mongoose";
import { Types } from "mongoose";

const userSchema = new Schema({
  fullName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
    select: false, // Exclude password from query results by default
  },
});

export type User=InferSchemaType<typeof userSchema>;


const userModel: Model<User> = model<User>("User", userSchema);
export default userModel;