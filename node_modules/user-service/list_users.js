import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: String
}, { strict: false });

const User = mongoose.model('User', userSchema);

async function listUsers() {
  try {
    await mongoose.connect('mongodb://localhost:27017/user_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    const users = await User.find({}, 'name email role');
    console.log(JSON.stringify(users, null, 2));

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error listing users:', error);
  }
}

listUsers();
