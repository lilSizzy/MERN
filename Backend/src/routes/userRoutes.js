import express from 'express'
import { getAllUser, getUserDirectory, updateProfile, updateUserByAdmin } from '../controller/userController.js'
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const user = express.Router();

user.get("/", protect, adminOnly, getAllUser)
user.get("/directory", protect, getUserDirectory)
user.put("/profile", protect, updateProfile)
user.patch("/:id", protect, adminOnly, updateUserByAdmin)


export default user;
