import fs from "fs/promises"; // Use Promises API for better async handling
import AWS from "aws-sdk";
import { deleteLocalFile } from "../middleware/multer";
import path from "path";

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

// Define an interface for the file
interface UploadedFile {
  originalname?: string;
  fieldname?: string;
  buffer: Buffer;
  mimetype: string;
  modifiedName?: string;
  filename?: string; 
  path?: any;
}

const fileNames:any = ['logo','promoPicture', 'thumbNail', 'icon', 'bankCertificate', 'crCertificate', 'delegationLetter', 'vatCertificate' ]
export const uploadToS3 = async (file: UploadedFile): Promise<any> => {
  console.log("Uploading", file);
  try {
    if (!file || !file.originalname) {
      throw new Error("File is undefined or has no originalname property.");
    }

    console.log("Uploading file:", file.originalname);
    let keyName: string | undefined;

    if (fileNames?.includes(file.fieldname)) {
      keyName = `uploads/merchant/${file.filename}`;
    } else if (file.fieldname === "profilePhoto") {
      keyName = `uploads/profile/${file.filename}`;
    } else if (file.fieldname === "demoVideo") {
      keyName = `uploads/video/${file.filename}`;
    }

    if (!keyName) {
      throw new Error("Invalid fieldname or keyName could not be generated.");
    }

    // Read the file from disk
    const fileContent = await fs.readFile(file.path);

    const params: AWS.S3.PutObjectRequest = {
      Bucket: process.env.S3_BUCKET_NAME!,
      Key: keyName,
      Body: fileContent, // Pass the file content here
      ContentType: file.mimetype,
    };

    // Upload to S3
    const s3 = new AWS.S3();
    const data = await s3.upload(params).promise();
    file?.path && deleteLocalFile(file?.path)
    console.log("File uploaded successfully. Location:", data);
    return data;
  } catch (error: any) {
    console.error("Error uploading file:", JSON.stringify(error, null, 2));
    throw error;
  }
};

export const uploadBufferToS3 = async (buffer: Buffer, fileName: string, mimeType: string = "image/png"): Promise<any> => {
  try {
    if (!buffer || !fileName) {
      throw new Error("Invalid file input. Expected a buffer and a file name.");
    }

    // Generate a unique file name
    const keyName = `uploads/merchant/${Date.now()}-${fileName}`;

    console.log("Uploading file:", keyName);

    // Upload to S3
    const params: AWS.S3.PutObjectRequest = {
      Bucket: process.env.S3_BUCKET_NAME as string,
      Key: keyName,
      Body: buffer, // Directly use the provided buffer
      ContentType: mimeType,
    };

    const uploadResult = await s3.upload(params).promise();

    console.log("File uploaded successfully:", uploadResult.Location);

    return uploadResult; // Return the S3 file URL
  } catch (error) {
    console.error("Error uploading file to S3:", error);
    throw error;
  }
};

export const uploadSVG = async (file:any) => {
  try {
    const filePath = path.join(__dirname, file?.filename);
    console.log("lets upload ::::::", filePath, file)
    const fileContent = await fs.readFile(file.path);
    const keyName = `uploads/merchant/${file.filename}`;
    const params: AWS.S3.PutObjectRequest = {
      Bucket: process.env.S3_BUCKET_NAME!,
      Key: keyName,
      Body: fileContent,
      ContentType: "image/svg+xml",
      // ACL: "public-read",
    };

    const data:any = await s3.upload(params).promise();
    const signedKey:any  = await getSignedUrl(data?.key)
    console.log("SVG uploaded successfully:", signedKey, data);
    return data;
  } catch (error) {
    console.error("Error uploading SVG:", error);
    throw error;
  }
};
export const deleteFromS3 = async (key: string) => {
  try {
      console.log(key, "......delete from key.....")
    if (!key) throw new Error("S3 object key is required.");

    const params = {
      Bucket: process.env.S3_BUCKET_NAME as string,
      Key: key,
    };

    await s3.deleteObject(params).promise();
    console.log(`Successfully deleted ${key} from S3.`);
    return true;
  } catch (error) {
    console.error("Error deleting file from S3:", error);
    return false;
  }
};

export const getSignedUrl = async (key: string): Promise<string> => {
  try {
    const params: AWS.S3.GetObjectRequest & { Expires: number } = {
      Bucket: process.env.S3_BUCKET_NAME!,
      Key: key,
      Expires: 60 * 5, // URL expires in 5 minutes
    };

    const signedUrl = s3.getSignedUrl("getObject", params);
    return signedUrl;
  } catch (error: any) {
    console.error("Error generating signed URL:", error);
    throw error;
  }
};
