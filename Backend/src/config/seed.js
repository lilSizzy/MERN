import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { connectDB } from "./db.js";
import NguoiDung from "../Models/NguoiDung.js";
import Sach from "../Models/Sach.js";
import YeuCauTraoDoi from "../Models/Yeu_Cau_Trao_Doi.js";
import TinNhan from "../Models/Tin_Nhan.js";

dotenv.config();

const seedData = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log("Cleaning database...");
    await NguoiDung.deleteMany({});
    await Sach.deleteMany({});
    await YeuCauTraoDoi.deleteMany({});
    await TinNhan.deleteMany({});
    console.log("Database cleaned.");

    // Generate hashed passwords
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);

    console.log("Creating users...");
    const users = await NguoiDung.insertMany([
      {
        HoTen: "Nguyễn Văn A",
        Email: "user_a@gmail.com",
        MatKhau: hashedPassword,
        SDT: "0901234567",
        Diachi: "123 Nguyễn Trãi, Quận 1, TP. HCM",
        TrangThai: "Hoạt động"
      },
      {
        HoTen: "Trần Thị B",
        Email: "user_b@gmail.com",
        MatKhau: hashedPassword,
        SDT: "0907654321",
        Diachi: "456 Lê Lợi, Quận 1, TP. HCM",
        TrangThai: "Hoạt động"
      },
      {
        HoTen: "Phạm Minh C",
        Email: "user_c@gmail.com",
        MatKhau: hashedPassword,
        SDT: "0912345678",
        Diachi: "789 Cách Mạng Tháng 8, Quận 3, TP. HCM",
        TrangThai: "Hoạt động"
      }
    ]);

    const userA = users[0];
    const userB = users[1];
    const userC = users[2];

    console.log("Creating books...");
    await Sach.insertMany([
      {
        MaND: userA._id,
        Tensach: "Đắc Nhân Tâm",
        TacGia: "Dale Carnegie",
        NhaXB: "NXB Trẻ",
        NamXB: 2020,
        MoTa: "Cuốn sách kinh điển về nghệ thuật ứng xử và thu phục lòng người.",
        TinhTrang: "Mới 95%",
        TheLoai: "Kỹ năng sống",
        HinhAnh: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400",
        TrangThai: "Sẵn sàng"
      },
      {
        MaND: userA._id,
        Tensach: "Nhà Giả Kim",
        TacGia: "Paulo Coelho",
        NhaXB: "NXB Hội Nhà Văn",
        NamXB: 2018,
        MoTa: "Hành trình theo đuổi vận mệnh của cậu bé chăn cừu Santiago.",
        TinhTrang: "Mới 90%",
        TheLoai: "Văn học",
        HinhAnh: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=400",
        TrangThai: "Sẵn sàng"
      },
      {
        MaND: userB._id,
        Tensach: "Tư Duy Nhanh Và Chậm",
        TacGia: "Daniel Kahneman",
        NhaXB: "NXB Thế Giới",
        NamXB: 2021,
        MoTa: "Cuốn sách phân tích hai hệ thống tư duy chi phối hành vi của con người.",
        TinhTrang: "Mới 99%",
        TheLoai: "Kỹ năng sống",
        HinhAnh: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400",
        TrangThai: "Sẵn sàng"
      },
      {
        MaND: userB._id,
        Tensach: "Dạy Con Làm Giàu (Tập 1)",
        TacGia: "Robert Kiyosaki",
        NhaXB: "NXB Trẻ",
        NamXB: 2017,
        MoTa: "Bí quyết quản lý tài chính cá nhân để đạt được tự do tài chính.",
        TinhTrang: "Hơi cũ",
        TheLoai: "Kinh tế",
        HinhAnh: "https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&q=80&w=400",
        TrangThai: "Sẵn sàng"
      },
      {
        MaND: userC._id,
        Tensach: "Lược Sử Loài Người (Sapiens)",
        TacGia: "Yuval Noah Harari",
        NhaXB: "NXB Tri Thức",
        NamXB: 2019,
        MoTa: "Hành trình tiến hóa đầy kỳ diệu của loài người Homo Sapiens từ cổ đại.",
        TinhTrang: "Mới 95%",
        TheLoai: "Khoa học - Công nghệ",
        HinhAnh: "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&q=80&w=400",
        TrangThai: "Sẵn sàng"
      },
      {
        MaND: userC._id,
        Tensach: "Chiến Tranh Tiền Tệ",
        TacGia: "Tống Hồng Binh",
        NhaXB: "NXB Lao Động",
        NamXB: 2016,
        MoTa: "Cuốn sách lật mở bức màn tài chính toàn cầu và các gia tộc ngân hàng siêu quyền lực.",
        TinhTrang: "Mới 90%",
        TheLoai: "Kinh tế",
        HinhAnh: "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=400",
        TrangThai: "Sẵn sàng"
      }
    ]);

    console.log("Books created successfully.");
    console.log("Seeding process completed!");
    mongoose.connection.close();
  } catch (error) {
    console.error("Error during seeding process:", error);
    process.exit(1);
  }
};

seedData();
