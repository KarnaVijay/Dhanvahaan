const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dhanvahan', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => {
    console.log('Connected to MongoDB successfully');
})
.catch((error) => {
    console.error('MongoDB connection error:', error);
});

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    certificates: [{
        type: { type: String, required: true },
        filename: { type: String, required: true },
        verified: { type: Boolean, default: false }
    }],
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Slot Schema
const slotSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicleType: { type: String, required: true, enum: ['taxi', 'truck', 'bike', 'car'] },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, default: 'booked', enum: ['booked', 'completed', 'cancelled'] },
    createdAt: { type: Date, default: Date.now }
});

const Slot = mongoose.model('Slot', slotSchema);

// Notification Schema
const notificationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['verification', 'rejection', 'info'], default: 'info' },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

const Notification = mongoose.model('Notification', notificationSchema);

// File Upload Configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// JWT Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// Routes
// Register
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const user = new User({
            name,
            email,
            password: hashedPassword,
            phone
        });

        await user.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Admin Login
app.post('/api/admin/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find admin user
        const user = await User.findOne({ email, role: 'admin' });
        if (!user) {
            return res.status(400).json({ message: 'Invalid admin credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid admin credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id, email: user.email, role: 'admin' },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// User Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user (only regular users)
        const user = await User.findOne({ email, role: 'user' });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id, email: user.email, role: 'user' },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isVerified: user.isVerified,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Upload Certificates
app.post('/api/upload-certificates', authenticateToken, upload.array('certificates'), async (req, res) => {
    try {
        console.log('Upload request received');
        console.log('User ID:', req.user.userId);
        console.log('Files:', req.files);
        
        const userId = req.user.userId;
        const user = await User.findById(userId);

        if (!user) {
            console.log('User not found:', userId);
            return res.status(404).json({ message: 'User not found' });
        }

        console.log('User found:', user.email);
        console.log('Current certificates:', user.certificates);

        // Add certificates to user profile
        req.files.forEach(file => {
            console.log('Adding certificate:', file.fieldname, file.filename);
            user.certificates.push({
                type: file.fieldname,
                filename: file.filename,
                verified: false
            });
        });

        await user.save();
        console.log('User saved successfully with certificates');

        res.json({ message: 'Certificates uploaded successfully' });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get User Profile
app.get('/api/profile', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Book Slot
app.post('/api/book-slot', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId);

        if (!user || !user.isVerified) {
            return res.status(403).json({ message: 'Certificate verification required to book slots' });
        }

        const { vehicleType, date, timeSlot } = req.body;

        // Calculate amount based on vehicle type
        let amount = 0;
        switch (vehicleType) {
            case 'taxi':
                amount = 50000;
                break;
            case 'truck':
                amount = 200000;
                break;
            case 'bike':
                amount = 80000;
                break;
            case 'car':
                amount = 150000;
                break;
            default:
                return res.status(400).json({ message: 'Invalid vehicle type' });
        }

        const slot = new Slot({
            userId,
            vehicleType,
            date,
            timeSlot,
            amount
        });

        await slot.save();

        res.json({ message: 'Slot booked successfully', slot });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get User Slots
app.get('/api/my-slots', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const slots = await Slot.find({ userId }).populate('userId', 'name email');
        
        res.json(slots);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Admin Middleware - Check for admin role
const adminAuth = (req, res, next) => {
    console.log('Admin middleware called for:', req.method, req.path);
    authenticateToken(req, res, (err) => {
        if (err) return next(err);
        
        console.log('User role:', req.user.role);
        if (req.user.role !== 'admin') {
            console.log('Access denied - not admin');
            return res.status(403).json({ message: 'Admin access required' });
        }
        
        console.log('Admin access granted');
        next();
    });
};

// Admin Routes
// Get all users
app.get('/api/admin/users', adminAuth, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get all slots
app.get('/api/admin/slots', adminAuth, async (req, res) => {
    try {
        const slots = await Slot.find().populate('userId', 'name email');
        // Transform the data to include userName and userEmail directly
        const transformedSlots = slots.map(slot => {
            const slotObj = slot.toObject();
            // Handle populated userId which could be an object or just an ID
            const userData = slot.userId && typeof slot.userId === 'object' ? slot.userId : null;
            return {
                ...slotObj,
                userName: userData?.name || 'Unknown',
                userEmail: userData?.email || 'No email'
            };
        });
        res.json(transformedSlots);
    } catch (error) {
        console.error('Error fetching slots:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Update slot status
app.put('/api/admin/slots/:slotId/status', adminAuth, async (req, res) => {
    try {
        const { slotId } = req.params;
        const { status } = req.body;
        
        const slot = await Slot.findByIdAndUpdate(
            slotId,
            { status },
            { new: true }
        );
        
        if (!slot) {
            return res.status(404).json({ message: 'Slot not found' });
        }
        
        console.log(`Slot ${slotId} status updated to: ${status}`);
        res.json({ message: 'Slot status updated successfully', slot });
    } catch (error) {
        console.error('Error updating slot status:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Verify certificate
app.put('/api/admin/verify-certificate/:userId/:certificateIndex', adminAuth, async (req, res) => {
    try {
        const { userId, certificateIndex } = req.params;
        const user = await User.findById(userId);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (certificateIndex >= user.certificates.length) {
            return res.status(400).json({ message: 'Invalid certificate index' });
        }

        user.certificates[certificateIndex].verified = true;
        
        // Check if all certificates are verified
        const allVerified = user.certificates.every(cert => cert.verified);
        if (allVerified) {
            user.isVerified = true;
            
            // Send notification for full verification
            await new Notification({
                userId: user._id,
                message: 'Congratulations! All your certificates have been verified. You can now book slots.',
                type: 'verification'
            }).save();
        } else {
            // Send notification for individual certificate verification
            await new Notification({
                userId: user._id,
                message: `Your certificate "${user.certificates[certificateIndex].type}" has been verified.`,
                type: 'verification'
            }).save();
        }

        await user.save();
        console.log(`Certificate ${certificateIndex} verified for user ${userId}`);

        res.json({ message: 'Certificate verified successfully' });
    } catch (error) {
        console.error('Error verifying certificate:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Delete user
app.delete('/api/admin/delete-user/:userId', adminAuth, async (req, res) => {
    console.log('Delete user request received for userId:', req.params.userId);
    try {
        const { userId } = req.params;
        const user = await User.findById(userId);
        
        if (!user) {
            console.log('User not found:', userId);
            return res.status(404).json({ message: 'User not found' });
        }

        console.log('Found user to delete:', user.email);

        // Delete user's slots as well
        await Slot.deleteMany({ userId });

        // Delete the user
        await User.findByIdAndDelete(userId);

        console.log(`User ${userId} deleted by admin`);

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Reject certificate
app.put('/api/admin/reject-certificate/:userId/:certificateIndex', adminAuth, async (req, res) => {
    console.log('Reject certificate request received for userId:', req.params.userId, 'certificateIndex:', req.params.certificateIndex);
    try {
        const { userId, certificateIndex } = req.params;
        const user = await User.findById(userId);
        
        if (!user) {
            console.log('User not found:', userId);
            return res.status(404).json({ message: 'User not found' });
        }

        if (certificateIndex >= user.certificates.length) {
            console.log('Invalid certificate index:', certificateIndex, 'Total certificates:', user.certificates.length);
            return res.status(400).json({ message: 'Invalid certificate index' });
        }

        const rejectedCertificate = user.certificates[certificateIndex];
        console.log('Rejecting certificate:', rejectedCertificate);

        // Remove the rejected certificate
        user.certificates.splice(certificateIndex, 1);

        // Check if user has any certificates left
        if (user.certificates.length === 0) {
            user.isVerified = false;
        } else {
            // Check if all remaining certificates are verified
            const allVerified = user.certificates.every(cert => cert.verified);
            user.isVerified = allVerified;
        }

        // Send rejection notification with actual filename
        await new Notification({
            userId: user._id,
            message: `Your certificate file "${rejectedCertificate.filename}" has been rejected. Please upload a valid certificate.`,
            type: 'rejection'
        }).save();

        await user.save();
        console.log(`Certificate ${certificateIndex} rejected for user ${userId}`);

        res.json({ message: 'Certificate rejected successfully' });
    } catch (error) {
        console.error('Error rejecting certificate:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Verify user (mark all certificates as verified)
app.put('/api/admin/verify-user/:userId', adminAuth, async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findById(userId);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Mark all certificates as verified
        user.certificates.forEach(cert => {
            cert.verified = true;
        });
        user.isVerified = true;

        await user.save();
        console.log(`User ${userId} fully verified`);

        res.json({ message: 'User verified successfully' });
    } catch (error) {
        console.error('Error verifying user:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Upload Certificates
app.post('/api/upload-certificates', authenticateToken, upload.array('certificates'), async (req, res) => {
    try {
        const userId = req.user.userId;
        const certificateTypes = req.body.certificateTypes; // Array of types matching the files
        
        console.log('Upload request received for user:', userId);
        console.log('Certificate types:', certificateTypes);
        console.log('Files:', req.files.map(f => ({ originalname: f.originalname, size: f.size })));

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Process each certificate file with its type
        const certificates = req.files.map((file, index) => {
            const certificateType = certificateTypes[index] || 'other';
            return {
                type: certificateType,
                filename: file.filename,
                verified: false
            };
        });

        // Add new certificates to existing ones
        user.certificates.push(...certificates);
        
        await user.save();
        console.log(`User ${userId} uploaded ${certificates.length} certificates`);

        res.json({ 
            message: 'Certificates uploaded successfully',
            certificates: user.certificates 
        });
    } catch (error) {
        console.error('Error uploading certificates:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get user notifications
app.get('/api/notifications', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const notifications = await Notification.find({ userId }).sort({ createdAt: -1 });
        
        res.json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Mark notification as read
app.put('/api/notifications/:notificationId/read', authenticateToken, async (req, res) => {
    try {
        const { notificationId } = req.params;
        const userId = req.user.userId;
        
        const notification = await Notification.findOne({ _id: notificationId, userId });
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        
        notification.read = true;
        await notification.save();
        
        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Start server
app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
    
    // Create or update default admin user
    try {
        const existingAdmin = await User.findOne({ email: 'admin@dhanvahan.com' });
        if (!existingAdmin) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            const admin = new User({
                name: 'Admin User',
                email: 'admin@dhanvahan.com',
                password: hashedPassword,
                phone: '9999999999',
                role: 'admin',
                isVerified: true
            });
            await admin.save();
            console.log('Default admin user created: admin@dhanvahan.com / admin123');
        } else if (existingAdmin.role !== 'admin') {
            // Update existing user to admin
            existingAdmin.role = 'admin';
            existingAdmin.isVerified = true;
            await existingAdmin.save();
            console.log('User updated to admin role: admin@dhanvahan.com');
        }
    } catch (error) {
        console.error('Error creating/updating admin user:', error);
    }
});
