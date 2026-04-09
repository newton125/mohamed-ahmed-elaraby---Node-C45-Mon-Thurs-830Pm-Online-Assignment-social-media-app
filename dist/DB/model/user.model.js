import { GenderEnum, ProviderEnum, RoleEnum } from '../../common/enums/index.js';
import mongoose from "mongoose";
const { Schema, model, models } = mongoose;
const userSchema = new Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    password: { type: String, required: function () {
            return this.provider === ProviderEnum.SYSTEM;
        } },
    profilepicture: { type: String },
    profilecoverpicture: { type: [String] },
    gender: { type: Number, enum: GenderEnum, default: GenderEnum.MALE },
    role: { type: String, enum: RoleEnum, default: RoleEnum.USER },
    provider: { type: Number, enum: ProviderEnum, default: ProviderEnum.SYSTEM },
    changeCredentialsTime: { type: Date },
    DOB: { type: Date },
    confirmEmail: { type: Date },
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    collection: "SOCAIL_APP_USERS"
});
userSchema.virtual('username').set(function (value) {
    const [firstName, lastName] = value.split(' ') || [];
    this.firstName = firstName;
    this.lastName = lastName;
}).get(function () {
    return `${this.firstName} ${this.lastName}`;
});
export const UserModel = models.User ||
    model('User', userSchema);
