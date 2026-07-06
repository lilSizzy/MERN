import express from 'express'
import { getAllUser } from '../controller/userController.js'

const user = express.Router();

user.get("/",getAllUser)


export default user;