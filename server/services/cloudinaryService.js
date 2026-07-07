const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Uploads an audio file to Cloudinary
 * @param {string} filePath - Local path to the file
 * @returns {Promise<object>} Cloudinary upload result
 */
const uploadAudio = async (filePath) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      filePath,
      {
        resource_type: 'video', // Audio files are uploaded as 'video' resource_type in Cloudinary
        folder: 'meeting_summarizer/audio',
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      }
    );
  });
};

/**
 * Uploads a profile image to Cloudinary
 * @param {string} filePath - Local path to the file
 * @returns {Promise<object>} Cloudinary upload result
 */
const uploadImage = async (filePath) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      filePath,
      {
        resource_type: 'image',
        folder: 'meeting_summarizer/profiles',
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      }
    );
  });
};

module.exports = {
  uploadAudio,
  uploadImage
};
