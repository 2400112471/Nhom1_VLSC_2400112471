const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const auth = require('../middleware/auth');
const Document = require('../models/Document');

/* =========================
   API AUTH (for Postman)
========================= */
function apiAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  req.user = req.session.user;
  next();
}

/* =========================
   WEB ROUTES
========================= */

// Upload page
router.get('/documents/upload', auth, (req, res) => {
  res.render('documents-upload', { user: req.user });
});

// Handle upload (WEB)
router.post(
  '/documents/upload',
  auth,
  upload.single('document'),
  async (req, res) => {
    await Document.create({
      userId: req.user.id,
      username: req.user.username,
      originalName: req.file.originalname,
      url: req.file.secure_url,
      publicId: req.file.public_id
    });

    res.redirect('/documents/my');
  }
);

// My documents
router.get('/documents/my', auth, async (req, res) => {
  const docs = await Document.find({ userId: req.user.id });
  res.render('documents-my', { user: req.user, docs });
});

// All documents (public)
router.get('/documents/all', async (req, res) => {
  const docs = await Document.find().sort({ createdAt: -1 });
  res.render('documents-all', {
    user: req.session?.user || null,
    docs
  });
});

// Delete document (WEB)
router.post('/documents/:id/delete', auth, async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) return res.status(404).send('Document not found');

  // ADMIN: delete any document
  if (req.user.username === 'admin') {
    await Document.deleteOne({ _id: doc._id });
    return res.redirect('/documents/all');
  }

  // USER: only delete own document
  if (doc.userId.toString() !== req.user.id) {
    return res.status(403).send('Forbidden');
  }

  await Document.deleteOne({ _id: doc._id });
  res.redirect('/documents/my');
});

/* =========================
   API ROUTES (POSTMAN)
========================= */

// API upload document
router.post(
  '/api/documents/upload',
  apiAuth,
  upload.single('document'),
  async (req, res) => {
    try {
      const doc = await Document.create({
        userId: req.user.id,
        username: req.user.username,
        originalName: req.file.originalname,
        url: req.file.secure_url,
        publicId: req.file.public_id
      });

      return res.status(201).json({
        message: 'Upload successful',
        document: {
          id: doc._id,
          filename: doc.originalName,
          uploadedBy: doc.username,
          url: doc.url,
          createdAt: doc.createdAt
        }
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Upload failed' });
    }
  }
);

// API delete document
router.delete('/api/documents/:id', apiAuth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // ADMIN: delete all
    if (req.user.username === 'admin') {
      await Document.deleteOne({ _id: doc._id });
      return res.json({
        message: 'Document deleted by admin',
        documentId: doc._id
      });
    }

    // USER: only own document
    if (doc.userId.toString() !== req.user.id) {
      return res.status(403).json({
        message: 'Forbidden: cannot delete document of another user'
      });
    }

    await Document.deleteOne({ _id: doc._id });
    res.json({
      message: 'Document deleted',
      documentId: doc._id
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Delete failed' });
  }
});

// API update (replace) document
router.put(
  '/api/documents/:id',
  apiAuth,
  upload.single('document'),
  async (req, res) => {
    try {
      const doc = await Document.findById(req.params.id);
      if (!doc) {
        return res.status(404).json({ message: 'Document not found' });
      }

      // ADMIN: update all
      if (
        req.user.username !== 'admin' &&
        doc.userId.toString() !== req.user.id
      ) {
        return res.status(403).json({
          message: 'Forbidden: cannot update document of another user'
        });
      }

      // (OPTIONAL – BONUS) xóa file cũ trên Cloudinary
      // await cloudinary.uploader.destroy(doc.publicId);

      // Update document info
      doc.originalName = req.file.originalname;
      doc.url = req.file.secure_url;
      doc.publicId = req.file.public_id;
      await doc.save();

      res.json({
        message: 'Document updated successfully',
        document: {
          id: doc._id,
          filename: doc.originalName,
          url: doc.url,
          updatedAt: doc.updatedAt
        }
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Update failed' });
    }
  }
);


module.exports = router;
