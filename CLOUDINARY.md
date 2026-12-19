# 📸 Setting Up Cloudinary for Persistent Image/Video Storage

By default, files uploaded on Render are lost when the server restarts.
Cloudinary gives you free persistent cloud storage (25GB free).

## Step 1 — Get Cloudinary credentials

1. Go to https://cloudinary.com → Sign up free
2. In your dashboard, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

## Step 2 — Install Cloudinary in backend

```bash
cd backend
npm install cloudinary multer-storage-cloudinary
```

## Step 3 — Add env vars to Render

Add these to your Render environment variables:
```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Step 4 — Update chat.js upload handler

Replace the multer storage section in `backend/src/routes/chat.js` with:

```javascript
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "romantic-chat",
    resource_type: file.mimetype.startsWith("video") ? "video" : "image",
    allowed_formats: ["jpg","jpeg","png","gif","webp","mp4","mov"],
  }),
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });
```

And update the upload route response:
```javascript
router.post("/upload", authenticate, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  const mediaUrl = req.file.path; // Cloudinary returns full URL
  const mediaType = req.file.mimetype.startsWith("image") ? "image"
    : req.file.mimetype.startsWith("video") ? "video" : "audio";
  res.json({ mediaUrl, mediaType });
});
```

## Step 5 — Push changes

```bash
git add .
git commit -m "add cloudinary storage"
git push
```

Render will auto-redeploy. All uploads now go to Cloudinary permanently! ✅
