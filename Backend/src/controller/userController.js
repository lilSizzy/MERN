import Nguoi_dung from '../Models/NguoiDung.js';

export async function getAllUser (req,res){
    try {
        const user = await Nguoi_dung.find().sort({createdAt: -1});
        res.status(200).json(user)
    } catch (error) {
        console.error("Error in getAllUser controller", error);
        res.status(500).json({message:"Internal server error"});
    }
}