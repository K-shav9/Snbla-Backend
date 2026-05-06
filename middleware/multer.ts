import multer, { StorageEngine, FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";

// Ensure uploads directory exists
const ensureUploadsDirectory = (dir: string): void => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Set storage for uploaded files
const storage: StorageEngine = multer.diskStorage({
  destination: (req: any, file: Express.Multer.File, cb: (error: any, destination: string) => void): void => {
    const fileType = file.mimetype.split("/")[0];
    const uploadPath = path.join("uploads", `${fileType}s/`);
    ensureUploadsDirectory(uploadPath); // Ensure the directory exists
    cb(null, uploadPath);
  },
  filename: (req: any, file: Express.Multer.File, cb: (error: any, filename: string) => void): void => {
    const uniqueName = `${Date.now()}-${file.fieldname}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// Multer configuration
const upload = multer({
  storage,
  limits: {
    fileSize: 45 * 1024 * 1024, // 45MB
  },
  fileFilter: (req: any, file: Express.Multer.File, cb: FileFilterCallback): void => {
    const allowedExtensions = /\.(jpg|jpeg|png|pdf|mp3|mp4|mov|mkv|flv|csv|svg)$/i;

    if (!file.originalname.match(allowedExtensions)) {
      return cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Invalid file type."));
    }

    cb(null, true);
  },
});

// Utility to delete files
const deleteLocalFile = (filePath: string): void => {
  console.log("filePath :::::::::", filePath)
  if (fs.existsSync(filePath)) {
    fs.unlink(filePath, (err) => {
      if (err) console.error(`Failed to delete file: ${filePath}`, err);
    });
  }
};

export { upload, deleteLocalFile };
