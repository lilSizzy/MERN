import express from 'express'
import { getAllUser, updateProfile } from '../controller/userController.js'
import { protect } from '../middleware/authMiddleware.js';

const user = express.Router();

user.get("/", protect, getAllUser)
user.put("/profile", protect, updateProfile)


export default user;
