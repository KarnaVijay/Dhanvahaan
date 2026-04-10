const mongoose = require('mongoose');

// Local MongoDB connection
const LOCAL_URI = 'mongodb://localhost:27017/dhanvahan';

// Atlas MongoDB connection
const ATLAS_URI = 'mongodb+srv://karnavijay124_db_user:Vijay%409133@cluster0.y87jyyw.mongodb.net/dhanvahan?retryWrites=true&w=majority';

// Define schemas (must match your existing schemas)
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  phone: String,
  role: { type: String, default: 'user' },
  isVerified: { type: Boolean, default: false },
  certificates: [{
    type: String,
    filename: String,
    verified: { type: Boolean, default: false }
  }],
  createdAt: { type: Date, default: Date.now }
});

const SlotSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vehicleType: String,
  date: Date,
  timeSlot: String,
  amount: Number,
  status: { type: String, default: 'booked' },
  createdAt: { type: Date, default: Date.now }
});

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  message: String,
  type: String,
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

async function migrate() {
  try {
    console.log('🚀 Starting migration...\n');

    // Connect to Local MongoDB
    console.log('📦 Connecting to Local MongoDB...');
    const localConn = await mongoose.createConnection(LOCAL_URI);
    console.log('✅ Connected to Local MongoDB\n');

    // Create models for local DB
    const LocalUser = localConn.model('User', UserSchema);
    const LocalSlot = localConn.model('Slot', SlotSchema);
    const LocalNotification = localConn.model('Notification', NotificationSchema);

    // Fetch all data from Local
    console.log('📥 Fetching data from Local MongoDB...');
    const users = await LocalUser.find({});
    const slots = await LocalSlot.find({});
    const notifications = await LocalNotification.find({});

    console.log(`   Found ${users.length} users`);
    console.log(`   Found ${slots.length} slots`);
    console.log(`   Found ${notifications.length} notifications\n`);

    // Connect to Atlas MongoDB
    console.log('☁️  Connecting to MongoDB Atlas...');
    const atlasConn = await mongoose.createConnection(ATLAS_URI);
    console.log('✅ Connected to MongoDB Atlas\n');

    // Create models for Atlas
    const AtlasUser = atlasConn.model('User', UserSchema);
    const AtlasSlot = atlasConn.model('Slot', SlotSchema);
    const AtlasNotification = atlasConn.model('Notification', NotificationSchema);

    // Clear existing data in Atlas (optional - comment out if you want to keep existing)
    console.log('🧹 Clearing existing data in Atlas...');
    await AtlasUser.deleteMany({});
    await AtlasSlot.deleteMany({});
    await AtlasNotification.deleteMany({});
    console.log('✅ Cleared existing data\n');

    // Insert data into Atlas
    console.log('📤 Migrating data to Atlas...');

    if (users.length > 0) {
      await AtlasUser.insertMany(users);
      console.log(`   ✅ Migrated ${users.length} users`);
    }

    if (slots.length > 0) {
      await AtlasSlot.insertMany(slots);
      console.log(`   ✅ Migrated ${slots.length} slots`);
    }

    if (notifications.length > 0) {
      await AtlasNotification.insertMany(notifications);
      console.log(`   ✅ Migrated ${notifications.length} notifications`);
    }

    console.log('\n🎉 Migration completed successfully!');

    // Close connections
    await localConn.close();
    await atlasConn.close();
    console.log('\n🔌 Connections closed');

    process.exit(0);

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrate();
